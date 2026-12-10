import "./customer.css";
import { generateReviewDraftLocally, type ReviewLanguage, type ReviewQuestion } from "./lib/review-generator";

type Language = ReviewLanguage;
type Question = ReviewQuestion;
type PublicPage = { business: { id: string; name: string; category: string; welcome_message: string; brand_color: string; google_review_url: string; logo_url: string | null }; questions: Question[] };

const translations: Record<Language, Record<string, string>> = {
  English: { title: "How was your visit?", intro: "Share what reflects your own experience. Answer only what you like.", required: "Required", optional: "Optional", shortAnswer: "Write a brief answer…", submit: "Generate, copy & open Google", working: "Preparing your draft…", draftTitle: "Your review draft", draftHint: "Read it over and edit anything that does not sound like you.", edit: "Edit my answers", copied: "Copied. Paste your review on Google and post it when ready.", copyError: "The draft is ready, but copying was blocked. Select the review text and copy it manually.", googleHelp: "On Google, choose your stars, paste your review, and post when ready.", inactive: "This QR code is not active", privacy: "Your answers and review draft are not stored.", honesty: "Only share what reflects your own experience.", security: "Complete the quick security check to create your draft.", loadError: "Please ask the business for an updated QR code." },
  Hindi: { title: "आपका अनुभव कैसा रहा?", intro: "अपने अनुभव के अनुसार बताएं। जिन सवालों का जवाब देना चाहें, दें।", required: "ज़रूरी", optional: "ज़रूरी नहीं", shortAnswer: "संक्षेप में लिखें…", submit: "समीक्षा बनाएं, कॉपी करें और Google खोलें", working: "आपकी समीक्षा तैयार हो रही है…", draftTitle: "आपकी समीक्षा का ड्राफ्ट", draftHint: "पढ़ें और जो हिस्सा आपके जैसा न लगे, उसे बदलें।", edit: "जवाब बदलें", copied: "कॉपी हो गया। Google पर पेस्ट करें और तैयार होने पर पोस्ट करें।", copyError: "ड्राफ्ट तैयार है, लेकिन कॉपी नहीं हुआ। समीक्षा चुनकर मैन्युअल रूप से कॉपी करें।", googleHelp: "Google पर स्टार चुनें, समीक्षा पेस्ट करें और तैयार होने पर पोस्ट करें।", inactive: "यह QR कोड चालू नहीं है", privacy: "आपके जवाब और समीक्षा का ड्राफ्ट सेव नहीं किया जाता।", honesty: "सिर्फ वही साझा करें जो आपके अनुभव को दर्शाता है।", security: "ड्राफ्ट बनाने के लिए सुरक्षा जांच पूरी करें।", loadError: "कृपया व्यवसाय से नया QR कोड मांगें।" },
  Hinglish: { title: "Aapka experience kaisa raha?", intro: "Apne real experience ke baare mein batayein. Sirf wahi questions answer karein jo aap chahein.", required: "Required", optional: "Optional", shortAnswer: "Short answer likhein…", submit: "Generate, copy & open Google", working: "Draft prepare ho raha hai…", draftTitle: "Aapka review draft", draftHint: "Padh kar edit karein, agar koi line aapke jaisi na lage.", edit: "Answers edit karein", copied: "Copied. Google par paste karke ready hone par post karein.", copyError: "Draft ready hai, par copy nahi hua. Review select karke manually copy karein.", googleHelp: "Google par stars choose karein, review paste karein, aur ready hone par post karein.", inactive: "Yeh QR code active nahi hai", privacy: "Aapke answers aur review draft save nahi hote.", honesty: "Sirf wahi share karein jo aapke experience ko reflect karta hai.", security: "Draft ke liye quick security check complete karein.", loadError: "Business se updated QR code maangein." },
};

const root = document.querySelector<HTMLDivElement>("#customer-root");
const routeMatch = window.location.pathname.match(/^\/r\/([^/]+)(?:\/draft)?\/?$/i);
let token = "";
try { token = routeMatch ? decodeURIComponent(routeMatch[1]) : new URLSearchParams(window.location.search).get("token") || ""; } catch { token = ""; }
let page: PublicPage | null = null;
let language: Language = "English";
let answers: Record<string, string> = {};
let draft = "";
let screen: "questions" | "draft" = window.location.pathname.endsWith("/draft") || new URLSearchParams(window.location.search).get("screen") === "draft" ? "draft" : "questions";
let busy = false;
let notice = "";
let errorMessage = "";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = ""): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function labels() { return translations[language]; }
function setPageColor(color: string) {
  const safeColor = /^#[0-9a-f]{6}$/i.test(color) ? color : "#1f7a5c";
  document.documentElement.style.setProperty("--shop-color", safeColor);
}
function buildShell() {
  if (!root || !page) return;
  setPageColor(page.business.brand_color);
  document.documentElement.lang = language === "Hindi" ? "hi" : language === "Hinglish" ? "hi-Latn" : "en";
  document.title = `${page.business.name} · Share your experience`;
  const shell = el("main", "page-shell");
  const header = el("header", "shop-header");
  const brand = el("div", "shop-brand-mark");
  if (page.business.logo_url) {
    const logo = el("img", "shop-logo");
    logo.src = page.business.logo_url;
    logo.alt = `${page.business.name} logo`;
    logo.addEventListener("error", () => {
      brand.style.backgroundColor = /^#[0-9a-f]{6}$/i.test(page?.business.brand_color ?? "") ? page!.business.brand_color : "#1f7a5c";
      brand.setAttribute("role", "img");
      brand.setAttribute("aria-label", `${page?.business.name ?? "Business"} brand mark`);
      brand.textContent = page?.business.name.trim().charAt(0).toUpperCase() || "•";
    }, { once: true });
    brand.append(logo);
  } else {
    brand.style.backgroundColor = /^#[0-9a-f]{6}$/i.test(page.business.brand_color) ? page.business.brand_color : "#1f7a5c";
    brand.setAttribute("role", "img");
    brand.setAttribute("aria-label", `${page.business.name} brand colour`);
    brand.textContent = page.business.name.trim().charAt(0).toUpperCase();
  }
  const shopName = el("div", "shop-business-name", page.business.name);
  const languageLabel = el("label", "language-picker");
  languageLabel.append(el("span", "sr-only", "Language"));
  const languageSelect = el("select");
  languageSelect.setAttribute("aria-label", "Language");
  for (const option of ["English", "Hindi", "Hinglish"] as Language[]) {
    const node = el("option", "", option);
    node.value = option;
    node.selected = option === language;
    languageSelect.append(node);
  }
  languageSelect.addEventListener("change", () => { language = languageSelect.value as Language; render(); });
  languageLabel.append(languageSelect);
  header.append(brand, shopName, languageLabel);
  shell.append(header);
  if (screen === "draft") shell.append(renderDraft());
  else shell.append(renderQuestions());
  const footer = el("footer", "privacy-footer");
  footer.append(document.createTextNode(`${labels().honesty} · ${labels().privacy} · `));
  const privacy = el("a", "", "Privacy");
  privacy.href = "/privacy.html";
  footer.append(privacy);
  shell.append(footer);
  root.replaceChildren(shell);
}
function renderQuestions() {
  const card = el("section", "card customer-form-card");
  const icon = el("div", "welcome-icon");
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5v8a2.5 2.5 0 0 1-2.5 2.5h-4l-4.5 4v-4h-.5A2.5 2.5 0 0 1 5 13.5z" /></svg>';
  const category = el("p", "eyebrow", page?.business.category || "");
  const title = el("h1", "", labels().title);
  const intro = el("p", "intro-copy", page?.business.welcome_message || labels().intro);
  const form = el("form");
  form.noValidate = false;
  const questionList = el("div", "customer-question-list");
  for (const [index, question] of (page?.questions ?? []).entries()) {
    const fieldset = el("fieldset", "customer-question");
    const legend = el("legend");
    legend.append(el("span", "question-number", String(index + 1).padStart(2, "0")), document.createTextNode(question.text));
    const tag = el("span", `question-tag${question.required ? " required" : ""}`, question.required ? labels().required : labels().optional);
    legend.append(tag);
    fieldset.append(legend);
    if (question.answer_type === "text") {
      const input = el("textarea", "answer-text");
      input.name = question.id;
      input.maxLength = 160;
      input.rows = 3;
      input.placeholder = labels().shortAnswer;
      input.value = answers[question.id] ?? "";
      input.required = question.required;
      input.addEventListener("input", () => { answers[question.id] = input.value; });
      fieldset.append(input);
    } else {
      const options = el("div", "answer-options");
      options.setAttribute("role", "radiogroup");
      options.setAttribute("aria-label", question.text);
      const values = question.answer_type === "rating" ? ["Excellent","Good", "Poor", "Average"] : question.options;
      for (const value of values) {
        const label = el("label", `answer-option${answers[question.id] === value ? " selected" : ""}`);
        const radio = el("input");
        radio.type = "radio";
        radio.name = question.id;
        radio.value = value;
        radio.checked = answers[question.id] === value;
        radio.required = question.required;
        radio.addEventListener("change", () => {
          answers[question.id] = value;
          for (const sibling of options.querySelectorAll(".answer-option")) sibling.classList.remove("selected");
          label.classList.add("selected");
        });
        label.append(radio, el("span", "answer-radio"), document.createTextNode(value));
        options.append(label);
      }
      fieldset.append(options);
    }
    questionList.append(fieldset);
  }
  form.append(questionList);
  if (errorMessage) { const error = el("p", "message message-error", errorMessage); error.setAttribute("role", "alert"); form.append(error); }
  const submit = el("button", "button button-primary customer-submit", busy ? labels().working : labels().submit);
  submit.type = "submit";
  submit.disabled = busy;
  if (busy) { const spinner = el("span", "spinner"); spinner.setAttribute("aria-hidden", "true"); submit.prepend(spinner); }
  else { const sparkle = el("span", "", "✦"); sparkle.setAttribute("aria-hidden", "true"); submit.prepend(sparkle); }
  const arrow = el("span", "", "→"); arrow.setAttribute("aria-hidden", "true"); submit.append(arrow);
  submit.addEventListener("click", () => { if (!form.reportValidity()) return; });
  form.append(submit);
  form.addEventListener("submit", (event) => { event.preventDefault(); void submitAnswers(form); });
  const privacy = el("p", "privacy-inline");
  privacy.append(el("span", "", "✓"), document.createTextNode(labels().privacy));
  card.append(icon, category, title, intro, form, privacy);
  return card;
}
function renderDraft() {
  const card = el("section", "card result-card");
  const back = el("button", "back-button", labels().edit);
  back.type = "button";
  back.addEventListener("click", () => {
    screen = "questions";
    notice = "";
    window.history.replaceState(null, "", `/customer/?token=${encodeURIComponent(token)}`);
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  const mark = el("div", "success-symbol");
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = "✓";
  const eyebrow = el("p", "eyebrow", language === "Hindi" ? "आपके शब्द" : language === "Hinglish" ? "YOUR WORDS" : "YOUR WORDS, SHAPED");
  const heading = el("h2", "", labels().draftTitle);
  const hint = el("p", "intro-copy", labels().draftHint);
  const fieldLabel = el("label", "field-label", labels().draftTitle);
  fieldLabel.htmlFor = "draft-text";
  const textarea = el("textarea", "draft-input");
  textarea.id = "draft-text";
  textarea.maxLength = 6000;
  textarea.rows = 7;
  textarea.value = draft;
  textarea.addEventListener("input", () => { draft = textarea.value; });
  const help = el("p", "helper-note", labels().googleHelp);
  card.append(back, mark, eyebrow, heading, hint, fieldLabel, textarea, help);
  if (notice) { const status = el("p", "message message-success", notice); status.setAttribute("role", "status"); card.append(status); }
  return card;
}
function render() { buildShell(); }
async function submitAnswers(form: HTMLFormElement) {
  if (!page || busy || !form.reportValidity()) return;
  busy = true;
  errorMessage = "";
  notice = "";
  const submit = form.querySelector<HTMLButtonElement>(".customer-submit");
  if (submit) {
    submit.disabled = true;
    submit.replaceChildren(el("span", "spinner"), document.createTextNode(labels().working));
  }
  try {
    const cleanedAnswers = Object.entries(answers).filter(([, value]) => value.trim()).map(([questionId, value]) => ({ questionId, value: value.trim() }));
    // Drafting is local and synchronous. Start the copy while this form submission
    // still has browser user activation, otherwise clipboard permission may be lost.
    draft = generateReviewDraftLocally(page.business.name, page.business.category, page.questions, cleanedAnswers, language);
    if (!draft) throw new Error("Please add an answer before creating a review draft.");
    const copyPromise = copyTextToClipboard(draft);
    const reviewUrl = page.business.google_review_url;
    screen = "draft";
    busy = false;
    window.history.pushState({ customerDraft: true }, "", `/customer/?token=${encodeURIComponent(token)}&screen=draft`);
    render();
    const copied = await Promise.race([copyPromise, new Promise<boolean>((resolve) => window.setTimeout(() => resolve(false), 1500))]);
    notice = copied ? labels().copied : labels().copyError;
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
    // Same-tab navigation avoids mobile popup blockers and delayed about:blank redirects.
    window.location.assign(reviewUrl);
  } catch (cause) {
    errorMessage = cause instanceof Error ? cause.message : "We couldn’t create a review draft. Please try again.";
    busy = false;
    const error = el("p", "message message-error", errorMessage);
    error.setAttribute("role", "alert");
    submit?.before(error);
    if (submit) {
      submit.disabled = false;
      submit.replaceChildren(document.createTextNode(labels().submit));
    }
  } finally {
    busy = false;
  }
}
async function copyTextToClipboard(text: string): Promise<boolean> {
  const fallback = document.createElement("textarea");
  fallback.value = text;
  fallback.setAttribute("readonly", "");
  fallback.setAttribute("aria-hidden", "true");
  fallback.style.position = "fixed";
  fallback.style.top = "0";
  fallback.style.left = "-10000px";
  fallback.style.width = "1px";
  fallback.style.height = "1px";
  fallback.style.opacity = "0";
  document.body.append(fallback);
  fallback.focus({ preventScroll: true });
  fallback.select();
  fallback.setSelectionRange(0, text.length);
  let copied = false;
  try { copied = document.execCommand("copy"); } catch { copied = false; }
  fallback.remove();
  if (copied) return true;
  try {
    if (!navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch { return false; }
}
async function loadCustomerPage() {
  if (!root || !token) { renderError(labels().inactive, labels().loadError); return; }
  const loading = el("main", "page-shell loading-card");
  loading.setAttribute("role", "status");
  loading.textContent = "Loading…";
  root.replaceChildren(loading);
  try {
    const response = await fetch(`/api/shop?token=${encodeURIComponent(token)}`, { cache: "no-store" });
    const data = await response.json() as PublicPage & { error?: string };
    if (!response.ok || !data.business || !Array.isArray(data.questions) || !data.questions.length) throw new Error(data.error || labels().inactive);
    page = data;
    if (screen === "draft") {
      screen = "questions";
      window.history.replaceState(null, "", `/r/${encodeURIComponent(token)}`);
    }
    render();
  } catch (cause) { renderError(cause instanceof Error ? cause.message : labels().inactive, labels().loadError); }
}
function renderError(title: string, detail: string) {
  if (!root) return;
  const shell = el("main", "page-shell inactive-page");
  const brand = el("div", "brand-small", "Review QR");
  const card = el("section", "card inactive-card");
  const mark = el("span", "icon-mark", "!");
  mark.setAttribute("aria-hidden", "true");
  card.append(mark, el("h1", "", title), el("p", "", detail));
  shell.append(brand, card);
  root.replaceChildren(shell);
}
window.addEventListener("popstate", () => {
  if ((window.location.pathname.endsWith("/draft") || new URLSearchParams(window.location.search).get("screen") === "draft") && draft) screen = "draft";
  else screen = "questions";
  render();
});
void loadCustomerPage();
