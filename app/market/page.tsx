"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { useQais } from "@/lib/store/qais-store";
import { BookCard } from "@/components/market/book-card";
import { QaisEmptyState } from "@/components/layout/state-views";

export default function MarketPage() {
  const { lang, books, loadingData } = useQais();
  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<"all" | "ghazal" | "nazm" | "under1000">("all");

  const approvedBooks = React.useMemo(
    () => books.filter((b) => b.status === "approved"),
    [books]
  );

  const filtered = React.useMemo(() => {
    return approvedBooks.filter((b) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (filter === "ghazal") return b.category_slug === "ghazal";
      if (filter === "nazm") return b.category_slug === "nazm";
      if (filter === "under1000") return b.price_pkr < 1000;
      return true;
    });
  }, [approvedBooks, search, filter]);

  const chips = [
    { id: "all", ur: "تمام کتابیں", en: "All books" },
    { id: "ghazal", ur: "غزل", en: "Ghazal" },
    { id: "nazm", ur: "نظم", en: "Nazm" },
    { id: "under1000", ur: "۱,۰۰۰ روپے سے کم", en: "Under Rs. 1,000" },
  ] as const;

  return (
    <main className="mx-auto max-w-[1440px] px-5 py-10 lg:px-20">
      <header className="mb-8">
        <h1 className="font-poetry text-4xl text-foreground sm:text-5xl">
          {lang === "ur" ? "ہر کتاب، ایک نئی دنیا" : "Every book, a new world"}
        </h1>
        <p className="font-poetry mt-2 text-lg text-muted-foreground">
          {lang === "ur"
            ? "اردو شاعری کی منتخب کتابیں، براہِ راست اہلِ قلم سے۔"
            : "Curated Urdu poetry collections, directly from the poets."}
        </p>
      </header>

      {/* Search & Filter Chips */}
      <div className="mb-8 space-y-4">
        <div className="flex items-center gap-3 rounded-[20px] border border-border bg-card px-5 py-3">
          <Search className="size-5 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === "ur"
                ? "کتاب، شاعر یا عنوان تلاش کریں..."
                : "Search book title or poet..."
            }
            className="w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          {chips.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilter(c.id)}
              className={`font-poetry min-h-11 rounded-[16px] border px-5 py-2 text-base transition-colors ${
                filter === c.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              {lang === "ur" ? c.ur : c.en}
            </button>
          ))}
        </div>
      </div>

      {loadingData ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-[24px] border border-border bg-card p-6"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <QaisEmptyState
          title={lang === "ur" ? "کوئی کتاب نہیں ملی" : "No books found"}
          description={
            lang === "ur"
              ? "تلاش کے الفاظ بدل کر دوبارہ کوشش کریں۔"
              : "Try adjusting your search or filter."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((book) => (
            <BookCard key={book.id} book={book} variant="vertical" />
          ))}
        </div>
      )}
    </main>
  );
}
