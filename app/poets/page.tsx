"use client";

import Link from "next/link";
import { toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { QaisEmptyState } from "@/components/layout/state-views";

export default function PoetsDirectoryPage() {
  const { lang, profiles, loadingData } = useQais();
  const poets = profiles.filter((p) => p.role !== "reader");

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-10">
      <header className="mb-8">
        <h1 className="font-poetry text-4xl text-foreground sm:text-5xl">
          {lang === "ur" ? "اہلِ سخن" : "Poets of Qais"}
        </h1>
        <p className="font-poetry mt-2 text-lg text-muted-foreground">
          {lang === "ur"
            ? "قیس کے تمام شعرا اور ان کا منتخب کلام۔"
            : "Discover all poets publishing on Qais."}
        </p>
      </header>

      {loadingData ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-[24px] border border-border bg-card p-6"
            />
          ))}
        </div>
      ) : poets.length === 0 ? (
        <QaisEmptyState
          title={lang === "ur" ? "ابھی کوئی شاعر موجود نہیں" : "No poets found"}
          description={
            lang === "ur"
              ? "جلد ہی نئے شعرا کا کلام شامل کیا جائے گا۔"
              : "Poets will appear here soon."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {poets.map((poet) => (
            <div
              key={poet.id}
              className="flex flex-col gap-3 rounded-[24px] border border-border bg-card p-6 transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="flex items-center gap-3">
                <div className="font-poetry flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
                  {(lang === "ur" ? poet.full_name : poet.full_name_en).slice(
                    0,
                    1
                  )}
                </div>
                <div>
                  <h2 className="font-poetry text-2xl text-foreground">
                    {lang === "ur" ? poet.full_name : poet.full_name_en}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {lang === "ur" ? poet.city : poet.city_en}
                  </p>
                </div>
              </div>
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {lang === "ur" ? poet.bio : poet.bio_en}
              </p>
              <div className="mt-auto flex items-center justify-between pt-2 text-sm">
                <span className="text-muted-foreground">
                  {lang === "ur"
                    ? `${toUrduDigits(poet.poems_count)} تخلیقات`
                    : `${poet.poems_count} poems`}
                </span>
                <Link
                  href={`/poet/${poet.username}`}
                  className="font-poetry text-primary hover:underline"
                >
                  {lang === "ur" ? "کلام دیکھیے ←" : "View profile →"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
