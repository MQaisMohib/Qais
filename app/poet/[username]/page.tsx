"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatPKR, toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { PoetryCard } from "@/components/poetry/poetry-card";
import { BookCover } from "@/components/market/book-cover";
import { QaisEmptyState, QaisLoadingScreen } from "@/components/layout/state-views";

export default function PoetProfilePage() {
  const params = useParams<{ username: string }>();
  const { lang, poems, books, profiles, loadingData, followedPoetIds, toggleFollowPoet } = useQais();
  const [tab, setTab] = React.useState<"poems" | "books" | "bio">("poems");

  if (loadingData) return <QaisLoadingScreen />;

  const poet =
    profiles.find((p) => p.username === params.username) ??
    profiles.find((p) => p.role !== "reader");

  if (!poet) {
    return (
      <main className="mx-auto max-w-[1120px] px-5 py-16">
        <QaisEmptyState
          title={lang === "ur" ? "شاعر نہیں ملا" : "Poet not found"}
          description={
            lang === "ur"
              ? "مطلوبہ شاعر کا صفحہ دستیاب نہیں ہے۔"
              : "This poet profile could not be found."
          }
          actionLabel={lang === "ur" ? "تمام شعرا دیکھیں" : "All poets"}
          actionHref="/poets"
        />
      </main>
    );
  }
  const isFollowing = followedPoetIds.includes(poet.id);

  const poetPoems = poems.filter(
    (p) => p.author_id === poet.id && p.status === "published"
  );
  const poetBooks = books.filter(
    (b) => b.seller_id === poet.id && b.status === "approved"
  );

  return (
    <main className="mx-auto max-w-[1120px] px-5 py-10">
      {/* Poet Header Card */}
      <section className="mb-8 rounded-[24px] border border-border bg-card p-6 sm:p-8">
        <p className="font-poetry text-sm text-primary">
          {lang === "ur"
            ? `${poet.is_founder ? "بانیِ قیس" : "شاعر"} / ${poet.city}`
            : `${poet.is_founder ? "Founder" : "Poet"} / ${poet.city_en}`}
        </p>
        <h1 className="font-poetry mt-2 text-4xl text-foreground sm:text-5xl">
          {lang === "ur" ? poet.full_name : poet.full_name_en}
        </h1>
        <p className="font-poetry mt-3 max-w-2xl text-lg text-muted-foreground">
          {lang === "ur" ? poet.bio : poet.bio_en}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            <span>
              {lang === "ur"
                ? `${toUrduDigits(poet.poems_count)} تخلیقات`
                : `${poet.poems_count} poems`}
            </span>
            <span>
              {lang === "ur"
                ? `${toUrduDigits(poet.books_count)} کتابیں`
                : `${poet.books_count} books`}
            </span>
            <span>
              {lang === "ur"
                ? `${toUrduDigits(
                    poet.followers_count + (isFollowing ? 1 : 0)
                  )} قارئین`
                : `${poet.followers_count + (isFollowing ? 1 : 0)} followers`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleFollowPoet(poet.id)}
            className={`font-poetry min-h-11 rounded-[16px] px-6 py-2 text-base transition-colors ${
              isFollowing
                ? "border border-primary bg-transparent text-primary"
                : "bg-primary text-primary-foreground hover:opacity-90"
            }`}
          >
            {isFollowing
              ? lang === "ur"
                ? "ساتھ شامل ہیں ✓"
                : "Following ✓"
              : lang === "ur"
              ? "ساتھ رہیے"
              : "Follow"}
          </button>
        </div>
      </section>

      {/* Tabs */}
      <div className="mb-8 flex gap-6 border-b border-border">
        {(
          [
            { id: "poems", ur: "کلام", en: "Poetry" },
            { id: "books", ur: "کتابیں", en: "Books" },
            { id: "bio", ur: "تعارف", en: "About" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`font-poetry min-h-11 border-b-2 pb-3 text-lg transition-colors ${
              tab === item.id
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {lang === "ur" ? item.ur : item.en}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "poems" ? (
        <section className="space-y-6">
          <h2 className="font-poetry text-2xl text-foreground">
            {lang === "ur" ? "منتخب کلام" : "Selected poetry"}
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {poetPoems.map((poem) => (
              <PoetryCard key={poem.id} poem={poem} />
            ))}
          </div>
        </section>
      ) : null}

      {tab === "books" ? (
        <section className="space-y-6">
          <h2 className="font-poetry text-2xl text-foreground">
            {lang === "ur" ? "شاعر کی کتابیں" : "Poet's books"}
          </h2>
          <div className="space-y-4">
            {poetBooks.map((book) => (
              <div
                key={book.id}
                className="flex flex-col items-start justify-between gap-6 rounded-[24px] border border-border bg-card p-6 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-6">
                  <BookCover
                    book={book}
                    authorName={poet.full_name}
                    size="sm"
                  />
                  <div>
                    <h3 className="font-poetry text-2xl text-foreground">
                      {book.title}
                    </h3>
                    <p className="mt-1 text-base font-medium text-primary">
                      {formatPKR(book.price_pkr)}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/market/${book.slug}`}
                  className="font-poetry inline-flex min-h-11 items-center rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground hover:opacity-90"
                >
                  {lang === "ur" ? "کتاب دیکھیے" : "View book"}
                </Link>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "bio" ? (
        <section className="rounded-[24px] border border-border bg-card p-6">
          <h2 className="font-poetry mb-3 text-2xl text-foreground">
            {lang === "ur" ? "تعارف" : "Biography"}
          </h2>
          <p className="font-poetry text-lg text-muted-foreground">
            {lang === "ur" ? poet.bio : poet.bio_en}
          </p>
        </section>
      ) : null}
    </main>
  );
}
