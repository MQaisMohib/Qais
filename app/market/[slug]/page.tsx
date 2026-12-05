"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Star } from "lucide-react";
import { formatPKR, toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { BookCover } from "@/components/market/book-cover";

export default function BookDetailPage() {
  const params = useParams<{ slug: string }>();
  const { lang, books, profiles, addToCart } = useQais();

  const book = books.find((b) => b.slug === params.slug) ?? books[0];
  const seller = profiles.find((p) => p.id === book?.seller_id);

  if (!book) return null;

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-10">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/market" className="hover:text-foreground">
          {lang === "ur" ? "کتاب گھر" : "Market"}
        </Link>
        <span>/</span>
        <span className="text-foreground">{book.title}</span>
      </nav>

      {/* Main Detail Grid */}
      <div className="mb-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
        {/* Book Cover Showcase */}
        <div className="flex items-center justify-center rounded-[24px] bg-[#EFE8DC] p-12 dark:bg-card">
          <BookCover
            book={book}
            authorName={seller?.full_name ?? "محمد قیس"}
            size="lg"
          />
        </div>

        {/* Book Info */}
        <div className="flex flex-col items-start gap-4">
          <p className="font-poetry text-sm text-primary">
            {lang === "ur"
              ? `منتخب کتاب · ${book.edition}`
              : `Featured book · ${book.edition}`}
          </p>
          <h1 className="font-poetry text-4xl text-foreground sm:text-5xl">
            {book.title}
          </h1>
          <Link
            href={`/poet/${seller?.username ?? "muhammad-qais"}`}
            className="font-poetry text-base text-primary hover:underline"
          >
            {lang === "ur"
              ? `${seller?.full_name ?? "محمد قیس"} · شاعر کا تعارف ←`
              : `${seller?.full_name_en ?? "Muhammad Qais"} · Poet profile →`}
          </Link>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="flex items-center text-primary">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-4 fill-primary" />
              ))}
            </div>
            <span>
              {book.rating} ({toUrduDigits(book.reviews_count)}{" "}
              {lang === "ur" ? "آرا" : "reviews"})
            </span>
          </div>

          <p className="font-poetry text-lg leading-[2.1] text-muted-foreground">
            {book.description}
          </p>

          <div className="pt-2">
            <p className="text-3xl font-bold text-primary">
              {formatPKR(book.price_pkr)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {lang === "ur"
                ? `دستیاب · ${book.binding} · ${toUrduDigits(book.pages)} صفحات`
                : `In stock · ${book.binding} · ${book.pages} pages`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => addToCart(book, 1)}
            className="font-poetry mt-2 inline-flex min-h-12 items-center justify-center rounded-[16px] bg-primary px-8 py-3 text-lg text-primary-foreground transition-opacity hover:opacity-90"
          >
            {lang === "ur" ? "ٹوکری میں شامل کریں" : "Add to bag"}
          </button>

          <p className="text-sm text-muted-foreground">
            {book.delivery_note} ·{" "}
            {lang === "ur"
              ? "ترسیل: Rs. 200 · محفوظ ادائیگی"
              : "Shipping: Rs. 200 · Secure checkout"}
          </p>
        </div>
      </div>

      {/* Specs Card */}
      <section className="mb-8 rounded-[24px] border border-border bg-card p-6">
        <h2 className="font-poetry mb-4 text-2xl text-foreground">
          {lang === "ur" ? "کتاب کے بارے میں" : "Book specifications"}
        </h2>
        <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground sm:grid-cols-4">
          <div>
            <p className="text-foreground">{lang === "ur" ? "اشاعت" : "Year"}</p>
            <p>۲۰۲۶</p>
          </div>
          <div>
            <p className="text-foreground">{lang === "ur" ? "جلد" : "Binding"}</p>
            <p>{book.binding}</p>
          </div>
          <div>
            <p className="text-foreground">{lang === "ur" ? "زبان" : "Language"}</p>
            <p>{lang === "ur" ? "اردو" : "Urdu"}</p>
          </div>
          <div>
            <p className="text-foreground">{lang === "ur" ? "صفحات" : "Pages"}</p>
            <p>{toUrduDigits(book.pages)}</p>
          </div>
        </div>
      </section>

      {/* Reviews Card */}
      <section className="rounded-[24px] border border-border bg-card p-6">
        <h2 className="font-poetry mb-4 text-2xl text-foreground">
          {lang === "ur" ? "قارئین کی رائے" : "Reader reviews"}
        </h2>
        <div className="space-y-3">
          <p className="font-poetry text-lg text-foreground">مہر فاطمہ ★★★★★</p>
          <p className="font-poetry text-base text-muted-foreground">
            خوبصورت طباعت اور دل میں اتر جانے والا کلام۔ کتاب وقت پر موصول ہوئی۔
          </p>
        </div>
      </section>
    </main>
  );
}
