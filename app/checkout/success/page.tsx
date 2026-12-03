"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import { useQais } from "@/lib/store/qais-store";

function SuccessContent() {
  const { lang } = useQais();
  const params = useSearchParams();
  const orderNumber = params.get("order") ?? "QS-2026-0142";

  return (
    <main className="mx-auto max-w-2xl px-5 py-12 text-center">
      <h1 className="font-poetry mb-2 text-4xl text-foreground">
        {lang === "ur" ? "کتاب کا سفر، آپ کی طرف" : "Your book is on its way"}
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">
        {lang === "ur"
          ? "✓ ٹوکری ← ✓ ادائیگی ← ✓ تصدیق"
          : "✓ Bag → ✓ Payment → ✓ Confirmed"}
      </p>

      <div className="flex flex-col items-center gap-4 rounded-[24px] border border-border bg-card p-8">
        <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Check className="size-6" />
        </div>
        <h2 className="font-poetry text-3xl text-foreground">
          {lang === "ur" ? "آپ کا آرڈر موصول ہو گیا" : "Order received"}
        </h2>
        <p className="font-poetry text-base text-muted-foreground">
          {lang === "ur"
            ? "شکریہ! آپ کی کتاب جلد روانہ ہو گی۔"
            : "Thank you! Your order has been recorded."}
        </p>

        <div className="my-2 space-y-1 text-sm text-foreground">
          <p>
            {lang === "ur" ? "آرڈر نمبر:" : "Order number:"}{" "}
            <span className="font-mono font-semibold">{orderNumber}</span>
          </p>
          <p className="text-muted-foreground">
            {lang === "ur"
              ? "متوقع ترسیل: ۳–۵ کاروباری دن"
              : "Estimated delivery: 3–5 business days"}
          </p>
        </div>

        <Link
          href="/orders"
          className="font-poetry mt-2 inline-flex min-h-12 w-full items-center justify-center rounded-[16px] bg-primary px-6 py-3 text-base text-primary-foreground hover:opacity-90"
        >
          {lang === "ur" ? "میرے آرڈرز دیکھیں" : "View my orders"}
        </Link>
        <Link
          href="/market"
          className="font-poetry text-sm text-primary hover:underline"
        >
          {lang === "ur" ? "کتاب گھر واپس جائیں ←" : "Back to market →"}
        </Link>
      </div>
    </main>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <React.Suspense fallback={null}>
      <SuccessContent />
    </React.Suspense>
  );
}
