"use client";

import Link from "next/link";
import type { Book } from "@/lib/data/types";
import { getProfileById } from "@/lib/data/mock";
import { formatPKR } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { BookCover } from "./book-cover";

export function BookCard({
  book,
  variant = "vertical",
}: {
  book: Book;
  variant?: "vertical" | "horizontal";
}) {
  const { lang } = useQais();
  const seller = getProfileById(book.seller_id);
  const authorName =
    lang === "ur"
      ? seller?.full_name ?? "سلمان قیس"
      : seller?.full_name_en ?? "Salman Qais";

  if (variant === "horizontal") {
    return (
      <div className="flex items-start justify-between gap-6 rounded-[24px] border border-border bg-card p-6 transition-transform duration-200 hover:-translate-y-1">
        <div className="flex flex-1 flex-col items-start gap-2">
          <h3 className="font-poetry text-2xl text-foreground">{book.title}</h3>
          <p className="text-sm text-muted-foreground">{authorName}</p>
          <p className="text-base font-medium text-primary">
            {formatPKR(book.price_pkr)}
          </p>
          <Link
            href={`/market/${book.slug}`}
            className="font-poetry mt-2 min-h-11 inline-flex items-center text-base text-primary hover:underline"
          >
            {lang === "ur" ? "تفصیل ←" : "View book →"}
          </Link>
        </div>
        <Link href={`/market/${book.slug}`} aria-label={book.title}>
          <BookCover book={book} authorName={seller?.full_name ?? "قیس"} size="sm" />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-[24px] border border-border bg-card p-6 text-center transition-transform duration-200 hover:-translate-y-1">
      <Link href={`/market/${book.slug}`} className="py-2">
        <BookCover book={book} authorName={seller?.full_name ?? "قیس"} size="md" />
      </Link>
      <div className="flex w-full flex-col items-start gap-1 text-start">
        <h3 className="font-poetry text-2xl text-foreground">{book.title}</h3>
        <p className="text-sm text-muted-foreground">{authorName}</p>
        <p className="mt-1 text-base font-semibold text-primary">
          {formatPKR(book.price_pkr)}
        </p>
      </div>
      <Link
        href={`/market/${book.slug}`}
        className="font-poetry mt-auto inline-flex min-h-11 w-full items-center justify-center rounded-[16px] bg-primary px-5 py-2 text-base text-primary-foreground transition-opacity hover:opacity-90"
      >
        {lang === "ur" ? "کتاب دیکھیے" : "View book"}
      </Link>
    </div>
  );
}
