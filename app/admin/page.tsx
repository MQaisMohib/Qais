"use client";

import * as React from "react";
import type { Order, OrderStatus, Payout, UserRole } from "@/lib/data/types";
import { formatPKR, toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";

interface AuditEntry {
  id: string;
  actor_name: string;
  action: string;
  target_table: string;
  created_at: string;
}

export default function AdminPage() {
  const {
    lang,
    poems,
    books,
    profiles,
    platformSettings,
    approvePoem,
    approveBook,
    refreshData,
    showToast,
  } = useQais();

  const [commissionRate, setCommissionRate] = React.useState<number | null>(null);
  const effectiveCommission =
    commissionRate ?? platformSettings.commission_percent;
  const [totalSales, setTotalSales] = React.useState(0);
  const [platformRevenue, setPlatformRevenue] = React.useState(0);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [payouts, setPayouts] = React.useState<Payout[]>([]);
  const [auditLog, setAuditLog] = React.useState<AuditEntry[]>([]);

  const loadOverview = React.useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (res.ok) {
      const data = await res.json();
      setTotalSales(data.totalSales ?? 0);
      setPlatformRevenue(data.platformRevenue ?? 0);
      setOrders(data.orders ?? []);
      setPayouts(data.payouts ?? []);
      setAuditLog(data.auditLog ?? []);
    }
  }, []);

  React.useEffect(() => {
    const id = window.setTimeout(() => {
      void loadOverview();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadOverview]);

  const pendingPoems = poems.filter((p) => p.status === "submitted");
  const pendingBooks = books.filter((b) => b.status === "pending");
  const activePoetsCount = profiles.filter((p) => p.role !== "reader").length;

  async function handleSaveCommission(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ commissionPercent: Number(effectiveCommission) }),
    });
    if (!res.ok) {
      showToast("Failed to update commission", "error");
      return;
    }
    await Promise.all([refreshData(), loadOverview()]);
    showToast(
      lang === "ur"
        ? `کمیشن کی شرح ${effectiveCommission}% محفوظ ہو گئی`
        : `Commission updated to ${effectiveCommission}%`,
      "success"
    );
  }

  async function handleOrderStatus(orderId: string, status: OrderStatus) {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      showToast("Failed to update order", "error");
      return;
    }
    await loadOverview();
    showToast(lang === "ur" ? "آرڈر اپ ڈیٹ ہو گیا" : "Order updated", "success");
  }

  async function handlePayout(payoutId: string, status: "paid" | "rejected") {
    const res = await fetch(`/api/admin/payouts/${payoutId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      showToast("Failed to update payout", "error");
      return;
    }
    await loadOverview();
    showToast(
      status === "paid"
        ? lang === "ur"
          ? "ادائیگی مکمل نشان زد کی گئی"
          : "Payout marked paid"
        : lang === "ur"
        ? "ادائیگی مسترد کی گئی"
        : "Payout rejected",
      "success"
    );
  }

  async function handleRoleChange(userId: string, role: UserRole) {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      showToast("Failed to change role", "error");
      return;
    }
    await Promise.all([refreshData(), loadOverview()]);
    showToast(lang === "ur" ? "صارف کا کردار بدل دیا گیا" : "Role updated", "success");
  }

  async function handleToggleFeatured(bookId: string, nextFeatured: boolean) {
    const res = await fetch(`/api/admin/books/${bookId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_featured", isFeatured: nextFeatured }),
    });
    if (!res.ok) {
      showToast("Failed to update featured book", "error");
      return;
    }
    await Promise.all([refreshData(), loadOverview()]);
    showToast(
      lang === "ur" ? "نمایاں کتاب اپ ڈیٹ ہو گئی" : "Featured status updated",
      "success"
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-10">
      <header className="mb-8">
        <h1 className="font-poetry text-4xl text-foreground">
          {lang === "ur" ? "قیس، ایک نظر میں" : "Qais, at a glance"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {lang === "ur" ? "منتظم کی میز" : "Admin desk"}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <aside className="space-y-2 rounded-[24px] border border-border bg-card p-5 lg:col-span-1">
          <a
            href="#overview"
            className="font-poetry block rounded-[12px] bg-secondary px-4 py-2.5 text-base font-medium"
          >
            {lang === "ur" ? "خلاصہ" : "Overview"}
          </a>
          <a
            href="#approvals"
            className="font-poetry block rounded-[12px] px-4 py-2.5 text-base text-muted-foreground hover:bg-secondary"
          >
            {lang === "ur" ? "منظوریاں" : "Approvals"}
          </a>
          <a
            href="#orders"
            className="font-poetry block rounded-[12px] px-4 py-2.5 text-base text-muted-foreground hover:bg-secondary"
          >
            {lang === "ur" ? "آرڈرز اور ادائیگیاں" : "Orders & Payouts"}
          </a>
          <a
            href="#users"
            className="font-poetry block rounded-[12px] px-4 py-2.5 text-base text-muted-foreground hover:bg-secondary"
          >
            {lang === "ur" ? "صارفین اور نمایاں کتابیں" : "Users & Featured"}
          </a>
          <a
            href="#commission"
            className="font-poetry block rounded-[12px] px-4 py-2.5 text-base text-muted-foreground hover:bg-secondary"
          >
            {lang === "ur" ? "کمیشن اور آڈٹ لاگ" : "Commission & Audit"}
          </a>
        </aside>

        <div className="space-y-6 lg:col-span-3">
          {/* KPI Row */}
          <div id="overview" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "کل فروخت" : "Confirmed sales"}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {formatPKR(totalSales)}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur"
                  ? `پلیٹ فارم آمدنی (${platformSettings.commission_percent}%)`
                  : `Platform revenue (${platformSettings.commission_percent}%)`}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {formatPKR(platformRevenue)}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "فعال شعرا" : "Active poets"}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {lang === "ur"
                  ? toUrduDigits(activePoetsCount)
                  : activePoetsCount}
              </p>
            </div>
          </div>

          {/* Pending Approvals */}
          <section
            id="approvals"
            className="space-y-4 rounded-[24px] border border-border bg-card p-6"
          >
            <h2 className="font-poetry text-2xl text-foreground">
              {lang === "ur"
                ? `منظوری کے منتظر (${toUrduDigits(
                    pendingPoems.length + pendingBooks.length
                  )})`
                : `Pending approvals (${
                    pendingPoems.length + pendingBooks.length
                  })`}
            </h2>

            {pendingPoems.length === 0 && pendingBooks.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {lang === "ur"
                  ? "اس وقت کوئی زیرِ التوا درخواست نہیں ہے۔"
                  : "No pending items right now."}
              </p>
            ) : null}

            {pendingPoems.map((p) => {
              const author = profiles.find((pr) => pr.id === p.author_id);
              return (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-border p-4"
                >
                  <div>
                    <p className="font-poetry text-xl text-foreground">
                      {p.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {lang === "ur"
                        ? `کلام · ${author?.full_name ?? "شاعر"}`
                        : `Poem · ${author?.full_name_en ?? "Poet"}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await approvePoem(p.id, true);
                        await loadOverview();
                      }}
                      className="font-poetry min-h-11 rounded-[14px] bg-primary px-5 py-2 text-sm text-primary-foreground"
                    >
                      {lang === "ur" ? "منظور" : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await approvePoem(p.id, false);
                        await loadOverview();
                      }}
                      className="font-poetry min-h-11 rounded-[14px] border border-border px-4 py-2 text-sm hover:bg-secondary"
                    >
                      {lang === "ur" ? "واپس بھیجیں" : "Return"}
                    </button>
                  </div>
                </div>
              );
            })}

            {pendingBooks.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-border p-4"
              >
                <div>
                  <p className="font-poetry text-xl text-foreground">
                    {b.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatPKR(b.price_pkr)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await approveBook(b.id, true);
                      await loadOverview();
                    }}
                    className="font-poetry min-h-11 rounded-[14px] bg-primary px-5 py-2 text-sm text-primary-foreground"
                  >
                    {lang === "ur" ? "منظور" : "Approve"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await approveBook(b.id, false);
                      await loadOverview();
                    }}
                    className="font-poetry min-h-11 rounded-[14px] border border-border px-4 py-2 text-sm"
                  >
                    {lang === "ur" ? "واپس بھیجیں" : "Return"}
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* Orders & Payouts */}
          <section
            id="orders"
            className="space-y-4 rounded-[24px] border border-border bg-card p-6"
          >
            <h2 className="font-poetry text-2xl text-foreground">
              {lang === "ur" ? "آرڈرز" : "Orders"}
            </h2>
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {lang === "ur" ? "ابھی کوئی آرڈر نہیں ہے۔" : "No orders yet."}
              </p>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-border p-4 text-sm"
                  >
                    <div>
                      <p className="font-mono font-semibold">
                        {ord.order_number} · {formatPKR(ord.total_pkr)}
                      </p>
                      <p className="text-muted-foreground">
                        {ord.buyer_name} ({ord.city}) ·{" "}
                        {ord.payment_method.toUpperCase()}
                        {ord.transaction_id ? ` · TID: ${ord.transaction_id}` : ""}
                      </p>
                    </div>
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        handleOrderStatus(ord.id, e.target.value as OrderStatus)
                      }
                      className="min-h-10 rounded-[12px] border border-border bg-background px-3 py-1.5 text-sm"
                    >
                      <option value="pending">pending</option>
                      <option value="payment_review">payment_review</option>
                      <option value="confirmed">confirmed</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </div>
                ))}
              </div>
            )}

            <h3 className="font-poetry pt-4 text-xl text-foreground">
              {lang === "ur" ? "شعرا کی ادائیگی کی درخواستیں" : "Payout requests"}
            </h3>
            {payouts.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {lang === "ur" ? "کوئی درخواست نہیں۔" : "No payout requests."}
              </p>
            ) : (
              <div className="space-y-3">
                {payouts.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-border p-4 text-sm"
                  >
                    <div>
                      <p className="font-semibold">
                        {formatPKR(pay.amount_pkr)} — {pay.account_details}
                      </p>
                      <p className="text-xs uppercase text-muted-foreground">
                        {pay.status}
                      </p>
                    </div>
                    {pay.status === "requested" ? (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handlePayout(pay.id, "paid")}
                          className="min-h-10 rounded-[12px] bg-primary px-4 py-1.5 text-xs text-primary-foreground"
                        >
                          {lang === "ur" ? "ادا کر دیا" : "Mark paid"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePayout(pay.id, "rejected")}
                          className="min-h-10 rounded-[12px] border border-border px-3 py-1.5 text-xs"
                        >
                          {lang === "ur" ? "مسترد" : "Reject"}
                        </button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Commission Config + Audit Log */}
          <section
            id="commission"
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            <form
              onSubmit={handleSaveCommission}
              className="space-y-4 rounded-[24px] border border-border bg-card p-6"
            >
              <h2 className="font-poetry text-2xl text-foreground">
                {lang === "ur" ? "کمیشن کی شرح (%)" : "Commission rate (%)"}
              </h2>
              <div className="flex gap-3">
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={effectiveCommission}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="min-h-11 w-28 rounded-[16px] border border-border bg-background px-4 py-2 text-base"
                />
                <button
                  type="submit"
                  className="font-poetry min-h-11 rounded-[16px] bg-primary px-5 py-2 text-base text-primary-foreground"
                >
                  {lang === "ur" ? "محفوظ کریں" : "Save"}
                </button>
              </div>
            </form>

            <div className="rounded-[24px] border border-border bg-card p-6">
              <h2 className="font-poetry mb-3 text-2xl text-foreground">
                {lang === "ur" ? "آڈٹ لاگ" : "Audit log"}
              </h2>
              <div className="max-h-60 space-y-2 overflow-y-auto text-sm">
                {auditLog.length === 0 ? (
                  <p className="text-muted-foreground">
                    {lang === "ur" ? "ابھی کوئی اندراج نہیں۔" : "No log entries yet."}
                  </p>
                ) : (
                  auditLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex justify-between gap-2 border-b border-border pb-2"
                    >
                      <span>
                        {entry.actor_name}: {entry.action}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {entry.created_at.slice(0, 10)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Users & Featured Books */}
          <section
            id="users"
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            <div className="rounded-[24px] border border-border bg-card p-6">
              <h2 className="font-poetry mb-4 text-2xl text-foreground">
                {lang === "ur"
                  ? `صارفین (${toUrduDigits(profiles.length)})`
                  : `Users (${profiles.length})`}
              </h2>
              <div className="space-y-2 text-sm">
                {profiles.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-2 border-b border-border py-2"
                  >
                    <span className="font-poetry text-base">
                      {lang === "ur" ? u.full_name : u.full_name_en}
                    </span>
                    <select
                      value={u.role}
                      onChange={(e) =>
                        handleRoleChange(u.id, e.target.value as UserRole)
                      }
                      className="rounded-[10px] border border-border bg-background px-2 py-1 text-xs"
                    >
                      <option value="reader">reader</option>
                      <option value="poet">poet</option>
                      <option value="admin">admin</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-border bg-card p-6">
              <h2 className="font-poetry mb-4 text-2xl text-foreground">
                {lang === "ur" ? "نمایاں کتابیں" : "Featured books"}
              </h2>
              <div className="space-y-2 text-sm">
                {books
                  .filter((b) => b.status === "approved")
                  .map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 border-b border-border py-2"
                    >
                      <span className="font-poetry text-base">{b.title}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleFeatured(b.id, !b.is_featured)
                        }
                        className={`rounded-full px-3 py-1 text-xs ${
                          b.is_featured
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {b.is_featured
                          ? lang === "ur"
                            ? "نمایاں ✓"
                            : "Featured ✓"
                          : lang === "ur"
                          ? "نمایاں کریں"
                          : "Feature"}
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
