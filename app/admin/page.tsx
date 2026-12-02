"use client";

import * as React from "react";
import {
  MOCK_AUDIT_LOG,
  PLATFORM_SETTINGS,
  PROFILES,
  getProfileById,
} from "@/lib/data/mock";
import { formatPKR, toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";

export default function AdminPage() {
  const { lang, poems, books, approvePoem, approveBook, showToast } = useQais();
  const [commissionRate, setCommissionRate] = React.useState(
    PLATFORM_SETTINGS.commission_percent
  );

  const pendingPoems = poems.filter((p) => p.status === "submitted");
  const pendingBooks = books.filter((b) => b.status === "pending");

  const weeklyBars = [
    { label: lang === "ur" ? "ہفتہ ۱" : "Week 1", val: 12000, pct: 35 },
    { label: lang === "ur" ? "ہفتہ ۲" : "Week 2", val: 18000, pct: 55 },
    { label: lang === "ur" ? "ہفتہ ۳" : "Week 3", val: 24000, pct: 75 },
    { label: lang === "ur" ? "ہفتہ ۴" : "Week 4", val: 32000, pct: 100 },
  ];

  function handleSaveCommission(e: React.FormEvent) {
    e.preventDefault();
    showToast(
      lang === "ur"
        ? `کمیشن کی شرح ${commissionRate}% محفوظ ہو گئی`
        : `Commission updated to ${commissionRate}%`,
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
          {lang === "ur"
            ? "منتظم کی میز / دسمبر ۲۰۲۶"
            : "Admin desk / December 2026"}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Sidebar */}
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
            href="#users"
            className="font-poetry block rounded-[12px] px-4 py-2.5 text-base text-muted-foreground hover:bg-secondary"
          >
            {lang === "ur" ? "صارفین" : "Users"}
          </a>
          <a
            href="#commission"
            className="font-poetry block rounded-[12px] px-4 py-2.5 text-base text-muted-foreground hover:bg-secondary"
          >
            {lang === "ur" ? "کمیشن اور آڈٹ لاگ" : "Commission & Audit"}
          </a>
        </aside>

        {/* Main Content */}
        <div className="space-y-6 lg:col-span-3">
          {/* KPI Row */}
          <div
            id="overview"
            className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "کل فروخت" : "Total sales"}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {formatPKR(86000)}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur"
                  ? `پلیٹ فارم آمدنی (${commissionRate}%)`
                  : `Platform revenue (${commissionRate}%)`}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {formatPKR(Math.round((86000 * commissionRate) / 100))}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "فعال شعرا" : "Active poets"}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {lang === "ur" ? toUrduDigits(86) : 86}
              </p>
            </div>
          </div>

          {/* Sales Trend */}
          <section className="rounded-[24px] border border-border bg-card p-6">
            <h2 className="font-poetry text-2xl text-foreground">
              {lang === "ur" ? "فروخت کا رجحان" : "Sales trend"}
            </h2>
            <div className="mt-6 grid grid-cols-4 items-end gap-4 pt-4">
              {weeklyBars.map((b, idx) => (
                <div key={b.label} className="flex flex-col items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {formatPKR(b.val)}
                  </span>
                  <div
                    style={{ height: `${b.pct}px` }}
                    className={`w-full rounded-[10px] ${
                      idx === 3 ? "bg-primary" : "bg-primary/35"
                    }`}
                  />
                  <span className="text-xs text-muted-foreground">
                    {b.label}
                  </span>
                </div>
              ))}
            </div>
          </section>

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
              const author = getProfileById(p.author_id);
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
                      onClick={() => approvePoem(p.id, true)}
                      className="font-poetry min-h-11 rounded-[14px] bg-primary px-5 py-2 text-sm text-primary-foreground"
                    >
                      {lang === "ur" ? "منظور" : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => approvePoem(p.id, false)}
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
                    onClick={() => approveBook(b.id, true)}
                    className="font-poetry min-h-11 rounded-[14px] bg-primary px-5 py-2 text-sm text-primary-foreground"
                  >
                    {lang === "ur" ? "منظور" : "Approve"}
                  </button>
                  <button
                    type="button"
                    onClick={() => approveBook(b.id, false)}
                    className="font-poetry min-h-11 rounded-[14px] border border-border px-4 py-2 text-sm"
                  >
                    {lang === "ur" ? "واپس بھیجیں" : "Return"}
                  </button>
                </div>
              </div>
            ))}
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
                {lang === "ur" ? "کمیشن کی شرح" : "Commission rate"}
              </h2>
              <div className="flex gap-3">
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={commissionRate}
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
              <div className="space-y-2 text-sm">
                {MOCK_AUDIT_LOG.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex justify-between gap-2 border-b border-border pb-2"
                  >
                    <span>
                      {entry.action} — {entry.target}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {entry.created_at}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Users */}
          <section
            id="users"
            className="rounded-[24px] border border-border bg-card p-6"
          >
            <h2 className="font-poetry mb-4 text-2xl text-foreground">
              {lang === "ur"
                ? `صارفین (${toUrduDigits(PROFILES.length)})`
                : `Users (${PROFILES.length})`}
            </h2>
            <div className="space-y-2 text-sm">
              {PROFILES.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between border-b border-border py-2"
                >
                  <span className="font-poetry text-base">
                    {lang === "ur" ? u.full_name : u.full_name_en}
                  </span>
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs uppercase text-muted-foreground">
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
