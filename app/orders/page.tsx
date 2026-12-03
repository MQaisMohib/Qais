"use client";

import * as React from "react";
import type { Order } from "@/lib/data/types";
import { formatPKR } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { QaisEmptyState, QaisLoadingScreen } from "@/components/layout/state-views";

export default function OrdersPage() {
  const { lang, user } = useQais();
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch("/api/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders ?? []))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <QaisLoadingScreen />;

  return (
    <main className="mx-auto max-w-[960px] px-5 py-10">
      <h1 className="font-poetry mb-6 text-4xl text-foreground">
        {lang === "ur" ? "آپ کے آرڈرز" : "Your orders"}
      </h1>

      {!user ? (
        <QaisEmptyState
          title={lang === "ur" ? "داخل ہوں" : "Sign in to view orders"}
          description={
            lang === "ur"
              ? "اپنے آرڈرز کی تفصیل دیکھنے کے لیے اکاؤنٹ میں داخل ہوں۔"
              : "Please sign in to see your order history."
          }
          actionLabel={lang === "ur" ? "داخل ہوں" : "Sign in"}
          actionHref="/login"
        />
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
    </main>
  );
}
