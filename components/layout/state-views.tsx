"use client";

import Link from "next/link";
import { useQais } from "@/lib/store/qais-store";

export function QaisLoadingScreen({ label }: { label?: string }) {
  const { lang } = useQais();
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <div className="animate-pulse font-poetry text-5xl font-bold text-primary">
        قیس
      </div>
      <p className="text-base text-muted-foreground">
        {label ?? (lang === "ur" ? "صفحہ کھل رہا ہے..." : "Loading Qais...")}
      </p>
    </div>
  );
}

export function QaisEmptyState({
  title,
  description,
  actionLabel,
  actionHref,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-[24px] border border-border bg-card p-8 text-center">
      <span aria-hidden="true" className="text-2xl text-primary">
        ◇
      </span>
      <h2 className="font-poetry text-2xl text-foreground">{title}</h2>
      <p className="text-base text-muted-foreground">{description}</p>
      {actionLabel && actionHref ? (
        <Link
          href={actionHref}
          className="mt-2 inline-flex min-h-11 items-center justify-center rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground hover:opacity-90"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function QaisErrorState({
  title,
  description,
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  const { lang } = useQais();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-[24px] border border-destructive/30 bg-card p-8 text-center">
      <h2 className="font-poetry text-2xl text-destructive">
        {title ?? (lang === "ur" ? "کچھ غلط ہو گیا" : "Something went wrong")}
      </h2>
      <p className="text-base text-muted-foreground">
        {description ??
          (lang === "ur"
            ? "براہ کرم تھوڑی دیر بعد دوبارہ کوشش کریں۔"
            : "Please try again in a moment.")}
      </p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 inline-flex min-h-11 items-center justify-center rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground hover:opacity-90"
        >
          {lang === "ur" ? "دوبارہ کوشش کریں" : "Try again"}
        </button>
      ) : null}
    </div>
  );
}
