"use client";

import * as React from "react";
import Link from "next/link";
import { formatPKR, toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { BookCover } from "@/components/market/book-cover";
import { BookCard } from "@/components/market/book-card";
import { PoetryCard } from "@/components/poetry/poetry-card";
import { DiamondDivider } from "@/components/poetry/diamond-divider";

export default function HomePage() {
  const { lang, poems, books, categories, profiles, loadingData, showToast } = useQais();
  const [activeSlide, setActiveSlide] = React.useState(0);
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [newsletterEmail, setNewsletterEmail] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);

  const ownerBooks = React.useMemo(
    () => books.filter((b) => b.is_owner_book && b.status === "approved"),
    [books]
  );

  const communityBooks = React.useMemo(
    () => books.filter((b) => !b.is_owner_book && b.status === "approved"),
    [books]
  );

  const publishedPoems = React.useMemo(
    () => poems.filter((p) => p.status === "published"),
    [poems]
  );

  const dailyPoem =
    publishedPoems.find((p) => p.is_daily) ?? publishedPoems[0];

  const filteredPoems = React.useMemo(() => {
    if (selectedCategory === "all") return publishedPoems.slice(0, 4);
    return publishedPoems
      .filter((p) => p.category_id === selectedCategory)
      .slice(0, 4);
  }, [publishedPoems, selectedCategory]);

  const featuredPoets = profiles.filter((p) => p.role !== "reader").slice(0, 3);

  const activeBook = ownerBooks[activeSlide] ?? ownerBooks[0];
  const prevBook =
    ownerBooks[(activeSlide - 1 + ownerBooks.length) % ownerBooks.length];
  const nextBook = ownerBooks[(activeSlide + 1) % ownerBooks.length];

  async function handleNewsletter(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes("@")) {
      showToast(
        lang === "ur"
          ? "براہ کرم درست ای میل درج کریں"
          : "Please enter a valid email address",
        "error"
      );
      return;
    }
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: newsletterEmail.trim() }),
    });
    if (!res.ok) {
      showToast(
        lang === "ur" ? "ای میل محفوظ نہ ہو سکا" : "Unable to subscribe",
        "error"
      );
      return;
    }
    setSubscribed(true);
    setNewsletterEmail("");
    showToast(
      lang === "ur"
        ? "آپ قیس کے ادبی خط میں شامل ہو گئے ہیں!"
        : "Subscribed to the Qais letter!",
      "success"
    );
  }

  return (
    <main className="w-full">
      {/* 1. Featured Owner Books Hero */}
      <section className="mx-auto max-w-[1440px] px-5 py-10 lg:px-20 lg:py-12">
        <div className="flex flex-col-reverse items-center gap-10 lg:flex-row lg:gap-16">
          {/* Intro Copy */}
          <div className="flex flex-1 flex-col items-start gap-4 text-start">
            <span className="font-poetry text-sm text-primary">
              {lang === "ur" ? "قیس کی کتابوں سے" : "FROM THE FOUNDER'S BOOKS"}
            </span>
            <h1 className="font-poetry text-4xl leading-[2.0] text-foreground sm:text-[44px]">
              {lang === "ur" ? (
                <>
                  کچھ لفظ،
                  <br />
                  ہمیشہ ساتھ رہتے ہیں۔
                </>
              ) : (
                <>
                  Some words
                  <br />
                  stay with us.
                </>
              )}
            </h1>
            <p className="font-poetry text-lg text-muted-foreground">
              {lang === "ur"
                ? "محمد قیس کا منتخب کلام — کاغذ پر اترے احساس، آپ کے نام۔"
                : "Selected verse by Muhammad Qais. Feelings made tangible, on pages to keep."}
            </p>
            {activeBook ? (
              <p className="text-base font-medium text-primary">
                {formatPKR(activeBook.price_pkr)} ·{" "}
                {lang === "ur" ? activeBook.edition : "First edition"}
              </p>
            ) : null}
            {activeBook ? (
              <Link
                href={`/market/${activeBook.slug}`}
                className="font-poetry mt-2 inline-flex min-h-12 items-center rounded-[16px] bg-primary px-6 py-2.5 text-lg text-primary-foreground transition-opacity hover:opacity-90"
              >
                {lang === "ur" ? "کتاب خریدیں ←" : "Explore the book →"}
              </Link>
            ) : null}
          </div>

          {/* 3-Book Carousel */}
          <div className="flex w-full max-w-[650px] items-center justify-center gap-4 sm:gap-6">
            {prevBook ? (
              <button
                type="button"
                onClick={() =>
                  setActiveSlide(
                    (activeSlide - 1 + ownerBooks.length) % ownerBooks.length
                  )
                }
                aria-label={prevBook.title}
                className="hidden opacity-85 transition-transform hover:scale-105 sm:block"
              >
                <BookCover book={prevBook} authorName="محمد قیس" size="md" />
              </button>
            ) : null}

            {activeBook ? (
              <Link
                href={`/market/${activeBook.slug}`}
                className="transition-transform duration-200 hover:scale-[1.02]"
              >
                <BookCover book={activeBook} authorName="محمد قیس" size="lg" />
              </Link>
            ) : null}

            {nextBook ? (
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((activeSlide + 1) % ownerBooks.length)
                }
                aria-label={nextBook.title}
                className="hidden opacity-85 transition-transform hover:scale-105 sm:block"
              >
                <BookCover book={nextBook} authorName="محمد قیس" size="md" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Carousel Controls */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() =>
                setActiveSlide(
                  (activeSlide - 1 + ownerBooks.length) % ownerBooks.length
                )
              }
              aria-label="Previous book"
              className="min-h-11 min-w-11 rounded-full text-lg text-primary hover:bg-card"
            >
              {lang === "ur" ? "→" : "←"}
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveSlide((activeSlide + 1) % ownerBooks.length)
              }
              aria-label="Next book"
              className="min-h-11 min-w-11 rounded-full text-lg text-primary hover:bg-card"
            >
              {lang === "ur" ? "←" : "→"}
            </button>
          </div>

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              {ownerBooks.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={b.title}
                  className={`size-2.5 rounded-full transition-colors ${
                    idx === activeSlide ? "bg-foreground" : "bg-border"
                  }`}
                />
              ))}
            </div>
            <span>/</span>
            <span className="font-poetry">{activeBook?.title}</span>
          </div>
        </div>
      </section>

      {/* 2. Daily Poetry Band */}
      {dailyPoem ? (
        <section className="w-full bg-[#EFE8DC] py-12 dark:bg-card">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 text-center">
            <p className="font-poetry text-sm text-primary">
              {lang === "ur"
                ? "انتخابِ امروز  /  ۰۳ دسمبر"
                : "VERSE OF THE DAY / 03 DECEMBER"}
            </p>
            <h2 className="font-poetry text-3xl text-foreground sm:text-[40px]">
              {dailyPoem.title}
            </h2>
            <p className="font-poetry whitespace-pre-line text-2xl text-foreground sm:text-[32px]">
              {dailyPoem.excerpt}
            </p>
            <DiamondDivider />
            <div className="w-full text-start">
              <Link
                href={`/read/${dailyPoem.slug}`}
                className="font-poetry inline-flex min-h-11 items-center text-base text-primary hover:underline"
              >
                {lang === "ur"
                  ? "محمد قیس  ·  مکمل غزل پڑھیے ←"
                  : "Muhammad Qais · Read the ghazal →"}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {/* 3. Latest Poetry */}
      <section
        id="poetry"
        className="mx-auto max-w-[1440px] px-5 py-12 lg:px-20"
      >
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-poetry text-3xl text-foreground">
              {lang === "ur" ? "تازہ کلام" : "Fresh from the heart"}
            </h2>
            <p className="font-poetry text-base text-muted-foreground">
              {lang === "ur"
                ? "نئے لفظ، نئے احساس، نئے ہم سفر"
                : "New verse. New voices. A shared love of Urdu."}
            </p>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`min-h-11 rounded-[16px] border px-4 py-1.5 text-sm transition-colors ${
                selectedCategory === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              {lang === "ur" ? "سب" : "All"}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`font-poetry min-h-11 rounded-[16px] border px-4 py-1.5 text-sm transition-colors ${
                  selectedCategory === cat.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-secondary"
                }`}
              >
                {lang === "ur" ? cat.name_ur : cat.name_en}
              </button>
            ))}
          </div>
        </div>

        {loadingData ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-[24px] border border-border bg-card p-6"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredPoems.map((poem) => (
              <PoetryCard key={poem.id} poem={poem} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Featured Poets */}
      <section className="mx-auto max-w-[1440px] px-5 pb-12 lg:px-20">
        <h2 className="font-poetry mb-6 text-3xl text-foreground">
          {lang === "ur" ? "اہلِ سخن" : "The voices behind the verse"}
        </h2>
        {loadingData ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-[24px] border border-border bg-card p-6"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredPoets.map((poet) => (
              <div
                key={poet.id}
                className="flex flex-col gap-2 rounded-[24px] border border-border bg-card p-6 transition-transform duration-200 hover:-translate-y-1"
              >
                <h3 className="font-poetry text-2xl text-foreground">
                  {lang === "ur" ? poet.full_name : poet.full_name_en}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {lang === "ur"
                    ? `${poet.is_founder ? "بانیِ قیس" : "شاعر"} · ${toUrduDigits(
                        poet.poems_count
                      )} تخلیقات`
                    : `${poet.is_founder ? "Founder" : "Poet"} · ${
                        poet.poems_count
                      } poems`}
                </p>
                <Link
                  href={`/poet/${poet.username}`}
                  className="font-poetry mt-2 min-h-11 inline-flex items-center text-base text-primary hover:underline"
                >
                  {lang === "ur" ? "کلام دیکھیے ←" : "Meet the poet →"}
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. Community Books */}
      <section className="mx-auto max-w-[1440px] px-5 pb-12 lg:px-20">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-poetry text-3xl text-foreground">
            {lang === "ur"
              ? "کتابیں، ہمارے شعرا کی"
              : "Books by our community"}
          </h2>
          <Link
            href="/market"
            className="font-poetry text-base text-primary hover:underline"
          >
            {lang === "ur" ? "تمام کتابیں ←" : "All books →"}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {communityBooks.slice(0, 3).map((book) => (
            <BookCard key={book.id} book={book} variant="horizontal" />
          ))}
        </div>
      </section>

      {/* 6. Newsletter Band */}
      <section className="w-full bg-primary py-12 text-primary-foreground">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-5 text-center">
          <h2 className="font-poetry text-3xl">
            {lang === "ur"
              ? "ایک خط، لفظوں کے نام"
              : "A letter worth opening"}
          </h2>
          <p className="font-poetry text-base text-primary-foreground/90">
            {lang === "ur"
              ? "منتخب شاعری اور نئی کتابوں کی خبر، آپ کے ای میل پر۔"
              : "Selected poetry and new books, delivered thoughtfully to your inbox."}
          </p>

          {subscribed ? (
            <p className="rounded-[16px] border border-primary-foreground/30 bg-white/10 px-6 py-3 text-base">
              {lang === "ur"
                ? "شکریہ! آپ ہماری فہرست میں شامل ہو چکے ہیں۔"
                : "Thank you! You are subscribed."}
            </p>
          ) : (
            <form
              onSubmit={handleNewsletter}
              className="mt-2 flex w-full flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={
                  lang === "ur" ? "آپ کا ای میل" : "Your email address"
                }
                aria-label="Email address"
                className="min-h-12 flex-1 rounded-[16px] bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground outline-none"
              />
              <button
                type="submit"
                className="font-poetry min-h-12 rounded-[16px] border border-primary-foreground px-7 py-3 text-base text-primary-foreground transition-colors hover:bg-white/10"
              >
                {lang === "ur" ? "شامل ہوں" : "Subscribe"}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
