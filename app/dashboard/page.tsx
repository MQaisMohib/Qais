"use client";

import * as React from "react";
import Link from "next/link";
import { PLATFORM_SETTINGS } from "@/lib/data/mock";
import { calculateCommission, formatPKR, toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";

export default function PoetDashboardPage() {
  const { lang, user, poems, logout, showToast } = useQais();
  const [withdrawOpen, setWithdrawOpen] = React.useState(false);
  const [withdrawAccount, setWithdrawAccount] = React.useState("");
  const [withdrawAmount, setWithdrawAmount] = React.useState("5000");

  const grossSales = 12000;
  const { commission, poetEarning } = calculateCommission(
    grossSales,
    PLATFORM_SETTINGS.commission_percent
  );

  const weeklyBars = [
    { label: lang === "ur" ? "ہفتہ ۱" : "Week 1", val: 1200, pct: 30 },
    { label: lang === "ur" ? "ہفتہ ۲" : "Week 2", val: 2400, pct: 50 },
    { label: lang === "ur" ? "ہفتہ ۳" : "Week 3", val: 3600, pct: 75 },
    { label: lang === "ur" ? "ہفتہ ۴" : "Week 4", val: 4800, pct: 100 },
  ];

  function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    if (!withdrawAccount.trim()) {
      showToast(
        lang === "ur"
          ? "براہ کرم JazzCash / Easypaisa یا بینک تفصیل درج کریں"
          : "Please enter payout account details",
        "error"
      );
      return;
    }
    setWithdrawOpen(false);
    setWithdrawAccount("");
    showToast(
      lang === "ur"
        ? "رقم منتقلی کی درخواست موصول ہو گئی (۲–۳ کاروباری دن)"
        : "Withdrawal request submitted (2–3 business days)",
      "success"
    );
  }

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-poetry text-4xl text-foreground">
            {lang === "ur"
              ? `خوش آمدید، ${user?.full_name ?? "مہر"}`
              : `Welcome, ${user?.full_name_en ?? "Mehr"}`}
          </h1>
          <p className="font-poetry mt-1 text-base text-muted-foreground">
            {lang === "ur"
              ? "آپ کے لفظ، آپ کی پہچان۔ آج کیا لکھیے گا؟"
              : "Your words, your voice. What will you write today?"}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard/write"
            className="font-poetry inline-flex min-h-11 items-center rounded-[16px] bg-primary px-5 py-2 text-base text-primary-foreground hover:opacity-90"
          >
            {lang === "ur" ? "نیا کلام لکھیے" : "Write new poem"}
          </Link>
          <Link
            href="/dashboard/sell"
            className="font-poetry inline-flex min-h-11 items-center rounded-[16px] border border-primary bg-card px-5 py-2 text-base text-primary hover:bg-secondary"
          >
            {lang === "ur" ? "کتاب فروخت کریں" : "Sell a book"}
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Sidebar */}
        <aside className="space-y-2 rounded-[24px] border border-border bg-card p-5 lg:col-span-1">
          <Link
            href="/dashboard"
            className="font-poetry block rounded-[12px] bg-secondary px-4 py-2.5 text-base font-medium text-foreground"
          >
            {lang === "ur" ? "میری میز" : "Overview"}
          </Link>
          <Link
            href="/dashboard/write"
            className="font-poetry block rounded-[12px] px-4 py-2.5 text-base text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            {lang === "ur" ? "میرا کلام" : "My poetry"}
          </Link>
          <Link
            href="/dashboard/sell"
            className="font-poetry block rounded-[12px] px-4 py-2.5 text-base text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            {lang === "ur" ? "میری کتابیں" : "My books"}
          </Link>
          <Link
            href={`/poet/${user?.username ?? "mehr-fatima"}`}
            className="font-poetry block rounded-[12px] px-4 py-2.5 text-base text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            {lang === "ur" ? "میرا صفحہ" : "Public profile"}
          </Link>
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="font-poetry mt-4 w-full rounded-[12px] px-4 py-2.5 text-start text-sm text-destructive hover:bg-destructive/10"
            >
              {lang === "ur" ? "باہر نکلیں" : "Sign out"}
            </button>
          ) : null}
        </aside>

        {/* Main Content */}
        <div className="space-y-6 lg:col-span-3">
          {/* 3 KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "دستیاب رقم" : "Available balance"}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {formatPKR(poetEarning)}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "کتابیں فروخت ہوئیں" : "Books sold"}
              </p>
              <p className="mt-2 text-2xl font-bold text-foreground">
                {lang === "ur" ? toUrduDigits(10) : 10}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "کلام پر پسندیدگی" : "Total likes"}
              </p>
              <p className="mt-2 text-2xl font-bold text-foreground">
                {lang === "ur" ? toUrduDigits(1284) : "1,284"}
              </p>
            </div>
          </div>

          {/* Sales Chart */}
          <section className="rounded-[24px] border border-border bg-card p-6">
            <h2 className="font-poetry text-2xl text-foreground">
              {lang === "ur" ? "آپ کی کتابوں کی فروخت" : "Your book sales"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {lang === "ur"
                ? "گزشتہ ۴ ہفتے · پاکستانی روپے"
                : "Last 4 weeks · PKR"}
            </p>
            <div className="mt-6 grid grid-cols-4 items-end gap-4 pt-4">
              {weeklyBars.map((b, idx) => (
                <div key={b.label} className="flex flex-col items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {formatPKR(b.val)}
                  </span>
                  <div
                    style={{ height: `${Math.max(32, b.pct * 1.1)}px` }}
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

          {/* Earnings & Withdrawal */}
          <section className="rounded-[24px] border border-border bg-card p-6">
            <h2 className="font-poetry mb-4 text-2xl text-foreground">
              {lang === "ur" ? "آمدنی اور رقم کی منتقلی" : "Earnings & payout"}
            </h2>
            <div className="space-y-2 text-base">
              <p>
                {lang === "ur" ? "کل فروخت:" : "Gross sales:"}{" "}
                <strong>{formatPKR(grossSales)}</strong>
              </p>
              <p>
                {lang === "ur"
                  ? `پلیٹ فارم کمیشن (${PLATFORM_SETTINGS.commission_percent}%):`
                  : `Platform commission (${PLATFORM_SETTINGS.commission_percent}%):`}{" "}
                <strong>{formatPKR(commission)}</strong>
              </p>
              <p className="text-primary">
                {lang === "ur" ? "آپ کا حصہ:" : "Your share:"}{" "}
                <strong>{formatPKR(poetEarning)}</strong>
              </p>
              <p className="text-xs text-muted-foreground">
                {lang === "ur"
                  ? "کم از کم منتقلی: Rs. 1,000 · ۲–۳ کاروباری دن"
                  : "Minimum payout: Rs. 1,000 · 2–3 business days"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWithdrawOpen(true)}
              className="font-poetry mt-4 min-h-11 rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground hover:opacity-90"
            >
              {lang === "ur" ? "رقم منتقل کریں" : "Request withdrawal"}
            </button>
          </section>

          {/* Recent Poems */}
          <section className="rounded-[24px] border border-border bg-card p-6">
            <h2 className="font-poetry mb-4 text-2xl text-foreground">
              {lang === "ur" ? "آپ کا حالیہ کلام" : "Your recent poetry"}
            </h2>
            <div className="divide-y divide-border">
              {poems.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <Link
                    href={`/read/${p.slug}`}
                    className="font-poetry text-lg text-foreground hover:text-primary"
                  >
                    {p.title}
                  </Link>
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">
                    {p.status === "published"
                      ? lang === "ur"
                        ? "شائع شدہ"
                        : "Published"
                      : p.status === "submitted"
                      ? lang === "ur"
                        ? "زیرِ جائزہ"
                        : "In review"
                      : lang === "ur"
                      ? "مسودہ"
                      : "Draft"}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Withdraw Overlay Modal */}
      {withdrawOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleWithdraw}
            className="w-full max-w-md space-y-4 rounded-[24px] border border-border bg-card p-6 shadow-xl"
          >
            <h3 className="font-poetry text-2xl text-foreground">
              {lang === "ur" ? "رقم کی منتقلی کی درخواست" : "Request payout"}
            </h3>
            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "رقم (روپے)" : "Amount (PKR)"}
              </span>
              <input
                type="number"
                min={1000}
                max={poetEarning}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur"
                  ? "JazzCash / Easypaisa یا بینک اکاؤنٹ"
                  : "JazzCash / Easypaisa or Bank IBAN"}
              </span>
              <input
                type="text"
                value={withdrawAccount}
                onChange={(e) => setWithdrawAccount(e.target.value)}
                placeholder="JazzCash - 03001234567"
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="font-poetry min-h-11 flex-1 rounded-[16px] bg-primary px-4 py-2 text-base text-primary-foreground"
              >
                {lang === "ur" ? "درخواست بھیجیں" : "Submit"}
              </button>
              <button
                type="button"
                onClick={() => setWithdrawOpen(false)}
                className="font-poetry min-h-11 rounded-[16px] border border-border px-4 py-2 text-base"
              >
                {lang === "ur" ? "منسوخ" : "Cancel"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </main>
  );
}
