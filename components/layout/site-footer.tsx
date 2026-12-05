"use client";

import Link from "next/link";
import { useQais } from "@/lib/store/qais-store";

export function SiteFooter() {
  const { lang } = useQais();

  return (
    <footer className="mt-auto w-full border-t border-border bg-[#EEE7DB] dark:bg-[#1F1E1C]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-10 lg:px-20">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <Link
            href="/"
            className="font-poetry text-4xl font-bold text-primary"
          >
            قیس
          </Link>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <Link href="/market" className="hover:text-foreground">
              {lang === "ur" ? "کتابیں" : "Books"}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/orders" className="hover:text-foreground">
              {lang === "ur" ? "آرڈر ٹریک کریں" : "Track Order"}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/poet/muhammad-qais" className="hover:text-foreground">
              {lang === "ur" ? "رابطہ" : "Contact"}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/signup" className="hover:text-foreground">
              {lang === "ur" ? "شرائط" : "Terms"}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/login" className="hover:text-foreground">
              {lang === "ur" ? "رازداری" : "Privacy"}
            </Link>
          </div>

          <p className="font-poetry text-lg text-foreground">
            {lang === "ur"
              ? "ادب کے نام، محبت کے ساتھ"
              : "For literature. With love."}
          </p>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          {lang === "ur"
            ? "© ۲۰۲۶ قیس — اردو کا اپنا ادبی گھر"
            : "© 2026 Qais — A home for Urdu literature"}
        </p>
      </div>
    </footer>
  );
}
