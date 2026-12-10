alter table public.businesses
  add column if not exists payment_period_months smallint not null default 12
    check (payment_period_months between 1 and 12),
  add column if not exists payment_due_date date not null default ((current_date + interval '12 months')::date);

create or replace function public.set_business_payment_period(p_business_id uuid, p_months integer)
returns date language plpgsql security definer set search_path = ''
as $body$
declare next_due_date date;
begin
  if auth.uid() is null or not public.is_verified_user() or not public.is_platform_admin()
    or not public.is_business_owner(p_business_id) then
    raise exception 'This account cannot update this business payment period.';
  end if;
  if p_months is null or p_months not between 1 and 12 then
    raise exception 'Choose a payment period between 1 and 12 months.';
  end if;

  next_due_date := (current_date + make_interval(months => p_months))::date;
  update public.businesses
  set payment_period_months = p_months, payment_due_date = next_due_date, updated_at = now()
  where id = p_business_id;
  if not found then raise exception 'Business not found.'; end if;
  return next_due_date;
end;
$body$;
revoke all on function public.set_business_payment_period(uuid,integer) from public,anon;
grant execute on function public.set_business_payment_period(uuid,integer) to authenticated;

create or replace function public.set_business_status(p_business_id uuid, p_active boolean)
returns void language plpgsql security definer set search_path = ''
as $body$
declare current_status public.business_status;
begin
  if auth.uid() is null or not public.is_verified_user() or not public.is_platform_admin()
    or not public.is_business_owner(p_business_id) then
    raise exception 'This account cannot update this business status.';
  end if;

  select status into current_status from public.businesses where id = p_business_id for update;
  if current_status is null then raise exception 'Business not found.'; end if;
  if p_active then
    if current_status = 'suspended' then
      update public.businesses set status = 'active', updated_at = now() where id = p_business_id;
    elsif current_status <> 'active' then
      raise exception 'Finish business setup before activating it.';
    end if;
  elsif current_status = 'active' then
    update public.businesses set status = 'suspended', updated_at = now() where id = p_business_id;
  elsif current_status <> 'suspended' then
    raise exception 'Finish business setup before deactivating it.';
  end if;
end;
$body$;
revoke all on function public.set_business_status(uuid,boolean) from public,anon;
grant execute on function public.set_business_status(uuid,boolean) to authenticated;

create or replace function public.set_business_logo(p_business_id uuid, p_logo_path text)
returns void language plpgsql security definer set search_path = ''
as $body$
begin
  if auth.uid() is null or not public.is_verified_user() or not public.is_platform_admin()
    or not public.is_business_owner(p_business_id) then
    raise exception 'This account cannot update this business logo.';
  end if;
  if p_logo_path is not null and p_logo_path !~ ('^' || p_business_id::text || '/[A-Za-z0-9-]+[.](png|jpg|webp)$') then
    raise exception 'Choose a valid business logo file.';
  end if;

  update public.businesses set logo_path = p_logo_path, updated_at = now() where id = p_business_id;
  if not found then raise exception 'Business not found.'; end if;
end;
$body$;
revoke all on function public.set_business_logo(uuid,text) from public,anon;
grant execute on function public.set_business_logo(uuid,text) to authenticated;
