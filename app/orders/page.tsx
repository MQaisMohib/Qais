"use client";

import * as React from "react";
import Link from "next/link";
import type { Order } from "@/lib/data/types";
import { formatPKR } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { QaisEmptyState, QaisLoadingScreen } from "@/components/layout/state-views";

export default function OrdersPage() {
  const { lang, user, showToast } = useQais();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [orderNumber, setOrderNumber] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [trackedOrder, setTrackedOrder] = React.useState<Partial<Order> | null>(
    null
  );
  const [tracking, setTracking] = React.useState(false);

  React.useEffect(() => {
    if (!user) {
      const id = window.setTimeout(() => setLoading(false), 0);
      return () => window.clearTimeout(id);
    }
    fetch("/api/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, [user]);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setTracking(true);
    setTrackedOrder(null);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: orderNumber.trim(),
          email: email.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(
          data.error ??
            (lang === "ur"
              ? "اس نمبر اور ای میل کا کوئی آرڈر نہیں ملا"
              : "Order not found"),
          "error"
        );
        return;
      }
      setTrackedOrder(data.order);
    } finally {
      setTracking(false);
    }
  }

  if (loading) return <QaisLoadingScreen />;

  return (
    <main className="mx-auto max-w-[960px] space-y-8 px-5 py-10">
      <h1 className="font-poetry text-4xl text-foreground">
        {lang === "ur" ? "آرڈر کی تفصیل اور ٹریکنگ" : "Orders & Tracking"}
      </h1>

      {/* Track by Order Number + Email (works even when logged out) */}
      <section className="rounded-[24px] border border-border bg-card p-6">
        <h2 className="font-poetry mb-2 text-2xl text-foreground">
          {lang === "ur"
            ? "آرڈر نمبر سے تلاش کریں"
            : "Track an order (no login needed)"}
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">
          {lang === "ur"
            ? "اپنا آرڈر نمبر (مثلاً QS-2026-1234) اور ای میل درج کریں۔"
            : "Enter your order number (e.g. QS-2026-1234) and the email used at checkout."}
        </p>

        <form
          onSubmit={handleTrack}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="QS-2026-1234"
            className="min-h-11 rounded-[16px] border border-border bg-background px-4 py-2 text-base"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={lang === "ur" ? "آپ کا ای میل" : "Email address"}
            className="min-h-11 rounded-[16px] border border-border bg-background px-4 py-2 text-base"
          />
          <button
            type="submit"
            disabled={tracking}
            className="font-poetry min-h-11 rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {tracking
              ? lang === "ur"
                ? "تلاش جاری ہے..."
                : "Searching..."
              : lang === "ur"
              ? "آرڈر دیکھیں"
              : "Track order"}
          </button>
        </form>

        {trackedOrder ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-primary/30 bg-primary/5 p-4">
            <div>
              <p className="font-mono text-base font-semibold text-foreground">
                {trackedOrder.order_number}
              </p>
              <p className="text-sm text-muted-foreground">
                {trackedOrder.city} ·{" "}
                {trackedOrder.payment_method?.toUpperCase()}
              </p>
            </div>
            <div className="text-end">
              <p className="text-lg font-bold text-primary">
                {formatPKR(trackedOrder.total_pkr ?? 0)}
              </p>
              <span className="inline-block rounded-full bg-card px-3 py-1 text-xs uppercase text-foreground">
                {trackedOrder.status}
              </span>
            </div>
          </div>
        ) : null}
      </section>

      {/* Signed-in User's Full Order History */}
      <section className="space-y-4">
        <h2 className="font-poetry text-2xl text-foreground">
          {lang === "ur" ? "آپ کے اکاؤنٹ کے آرڈرز" : "Your account orders"}
        </h2>

        {!user ? (
          <div className="rounded-[24px] border border-border bg-card p-6 text-center">
            <p className="mb-3 text-base text-muted-foreground">
              {lang === "ur"
                ? "اپنے تمام پرانے آرڈرز دیکھنے کے لیے اکاؤنٹ میں داخل ہوں۔"
                : "Sign in to view all orders placed under your account."}
            </p>
            <Link
              href="/login"
              className="font-poetry inline-flex min-h-11 items-center rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground"
            >
              {lang === "ur" ? "داخل ہوں" : "Sign in"}
            </Link>
          </div>
        ) : orders.length === 0 ? (
          <QaisEmptyState
            title={lang === "ur" ? "ابھی کوئی آرڈر نہیں" : "No orders yet"}
            description={
              lang === "ur"
                ? "کتاب گھر سے اپنی پہلی کتاب آرڈر کریں۔"
                : "Browse the market to place your first order."
            }
            actionLabel={lang === "ur" ? "کتاب گھر دیکھیں" : "Browse books"}
            actionHref="/market"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-border bg-card p-6"
              >
                <div>
                  <p className="font-mono text-base font-semibold text-foreground">
                    {ord.order_number}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {ord.city} · {ord.payment_method.toUpperCase()}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-lg font-bold text-primary">
                    {formatPKR(ord.total_pkr)}
                  </p>
                  <span className="inline-block rounded-full bg-secondary px-3 py-1 text-xs uppercase text-muted-foreground">
                    {ord.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
