import { lazy, Suspense } from "react";

const OwnerApp = lazy(() => import("./OwnerApp"));

export default function App() {
  return (
    <Suspense fallback={<main className="page-shell"><section className="card inactive-card" role="status">Loading dashboard…</section></main>}>
      <OwnerApp />
    </Suspense>
  );
}
