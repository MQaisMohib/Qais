"use client";

import { QaisErrorState } from "@/components/layout/state-views";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="px-5 py-16">
      <QaisErrorState onRetry={reset} />
    </main>
  );
}
