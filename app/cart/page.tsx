"use client";

import * as React from "react";
import Link from "next/link";
import { PLATFORM_SETTINGS } from "@/lib/data/mock";
import { formatPKR, toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { QaisEmptyState } from "@/components/layout/state-views";

export default function CartPage() {
  const { lang, cart, updateCartQty, removeFromCart, showToast } = useQais();
  const [promo, setPromo] = React.useState("");
  const [discountApplied, setDiscountApplied] = React.useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.book.price_pkr * item.quantity,
    0
  );
  const shipping = cart.length > 0 ? PLATFORM_SETTINGS.shipping_fee_pkr : 0;
  const discount = discountApplied ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal + shipping - discount;

  function applyPromo(e: React.FormEvent) {
    e.preventDefault();
    if (promo.trim().toUpperCase() === "QAIS10") {
      setDiscountApplied(true);
      showToast(
        lang === "ur" ? "۱۰٪ رعایتی کوڈ لاگو ہو گیا!" : "10% promo applied!",
        "success"
      );
    } else {
      showToast(
        lang === "ur" ? "کوڈ درست نہیں (آزمائیں: QAIS10)" : "Invalid code (try QAIS10)",
        "error"
      );
    }
  }

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-10">
      <header className="mb-8">
        <h1 className="font-poetry text-4xl text-foreground">
          {lang === "ur" ? "آپ کی ٹوکری" : "Your bag"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {lang === "ur"
            ? "۱ ٹوکری ← ۲ پتہ و ادائیگی ← ۳ تصدیق"
            : "1 Bag → 2 Shipping & Payment → 3 Confirmation"}
        </p>
      </header>

      {cart.length === 0 ? (
        <QaisEmptyState
          title={lang === "ur" ? "آپ کی ٹوکری خالی ہے" : "Your bag is empty"}
          description={
            lang === "ur"
              ? "کتاب گھر سے اپنی پسندیدہ شاعری کی کتابیں شامل کریں۔"
              : "Explore our book market to add poetry collections."
          }
          actionLabel={lang === "ur" ? "کتاب گھر دیکھیں" : "Browse books"}
          actionHref="/market"
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-2">
            {cart.map((item) => (
              <div
                key={item.book.id}
                className="flex flex-col gap-4 rounded-[24px] border border-border bg-card p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-poetry text-2xl text-foreground">
                      {item.book.title}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {item.book.binding} · {item.book.edition}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-primary">
                      {formatPKR(item.book.price_pkr)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.book.id)}
                    className="font-poetry min-h-11 text-sm text-muted-foreground hover:text-destructive"
                  >
                    {lang === "ur" ? "ٹوکری سے ہٹائیں" : "Remove"}
                  </button>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center justify-between rounded-[16px] bg-secondary px-4 py-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQty(item.book.id, item.quantity + 1)
                    }
                    aria-label="Increase quantity"
                    className="min-h-11 min-w-11 text-lg font-bold"
                  >
                    +
                  </button>
                  <span className="font-medium tabular-nums">
                    {lang === "ur"
                      ? toUrduDigits(item.quantity)
                      : item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQty(item.book.id, item.quantity - 1)
                    }
                    aria-label="Decrease quantity"
                    className="min-h-11 min-w-11 text-lg font-bold"
                  >
                    −
                  </button>
                </div>
              </div>
            ))}

            {/* Promo Code */}
            <form
              onSubmit={applyPromo}
              className="flex flex-col gap-3 rounded-[24px] border border-border bg-card p-6 sm:flex-row"
            >
              <input
                type="text"
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder={
                  lang === "ur"
                    ? "رعایتی کوڈ درج کریں (QAIS10)"
                    : "Promo code (try QAIS10)"
                }
                className="min-h-11 flex-1 rounded-[16px] border border-border bg-background px-4 py-2 text-base outline-none"
              />
              <button
                type="submit"
                className="font-poetry min-h-11 rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground hover:opacity-90"
              >
                {lang === "ur" ? "کوڈ لگائیں" : "Apply"}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <aside className="rounded-[24px] border border-border bg-card p-6">
            <h2 className="font-poetry mb-4 text-2xl text-foreground">
              {lang === "ur" ? "آپ کا آرڈر" : "Order summary"}
            </h2>
            <div className="space-y-3 border-b border-border pb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {lang === "ur" ? "قیمت" : "Subtotal"}
                </span>
                <span>{formatPKR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {lang === "ur" ? "ترسیل" : "Shipping"}
                </span>
                <span>{formatPKR(shipping)}</span>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between text-primary">
                  <span>{lang === "ur" ? "رعایت" : "Discount"}</span>
                  <span>-{formatPKR(discount)}</span>
                </div>
              ) : null}
            </div>

            <div className="my-4 flex items-center justify-between text-lg font-bold">
              <span className="font-poetry">
                {lang === "ur" ? "کل رقم" : "Total"}
              </span>
              <span className="text-primary">{formatPKR(total)}</span>
            </div>

            <Link
              href="/checkout"
              className="font-poetry inline-flex min-h-12 w-full items-center justify-center rounded-[16px] bg-primary px-6 py-3 text-base text-primary-foreground hover:opacity-90"
            >
              {lang === "ur" ? "ادائیگی کی طرف ←" : "Proceed to checkout →"}
            </Link>
            <Link
              href="/market"
              className="font-poetry mt-3 block text-center text-sm text-primary hover:underline"
            >
              {lang === "ur" ? "مزید کتابیں دیکھیے" : "Continue browsing"}
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
