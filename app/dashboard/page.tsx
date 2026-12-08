"use client";

import * as React from "react";
import Link from "next/link";
import type { Payout } from "@/lib/data/types";
import { formatPKR, toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";

interface EarningsState {
  grossSales: number;
  commissionAmount: number;
  totalEarning: number;
  availableBalance: number;
  booksSold: number;
  commissionPercent: number;
  minPayoutPkr: number;
  payouts: Payout[];
}

export default function PoetDashboardPage() {
  const { lang, user, poems, platformSettings, logout, showToast } = useQais();
  const [withdrawOpen, setWithdrawOpen] = React.useState(false);
  const [withdrawAccount, setWithdrawAccount] = React.useState("");
  const [withdrawAmount, setWithdrawAmount] = React.useState("1000");
  const [submitting, setSubmitting] = React.useState(false);
  const [earnings, setEarnings] = React.useState<EarningsState>({
    grossSales: 0,
    commissionAmount: 0,
    totalEarning: 0,
    availableBalance: 0,
    booksSold: 0,
    commissionPercent: platformSettings.commission_percent,
    minPayoutPkr: platformSettings.min_payout_pkr,
    payouts: [],
  });

  const loadEarnings = React.useCallback(async () => {
    const res = await fetch("/api/poet/earnings");
    if (res.ok) {
      const data = await res.json();
      setEarnings(data);
    }
  }, []);

  React.useEffect(() => {
    const id = window.setTimeout(() => {
      void loadEarnings();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadEarnings]);

  const myPoems = React.useMemo(
    () => (user ? poems.filter((p) => p.author_id === user.id) : []),
    [poems, user]
  );

  const totalLikes = myPoems.reduce((sum, p) => sum + p.likes_count, 0);

  async function handleWithdraw(e: React.FormEvent) {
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
    setSubmitting(true);
    try {
      const res = await fetch("/api/poet/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountPkr: Number(withdrawAmount),
          accountDetails: withdrawAccount.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error ?? "Unable to submit payout request", "error");
        return;
      }
      setWithdrawOpen(false);
      setWithdrawAccount("");
      await loadEarnings();
      showToast(
        lang === "ur"
          ? "رقم منتقلی کی درخواست موصول ہو گئی (۲–۳ کاروباری دن)"
          : "Withdrawal request submitted (2–3 business days)",
        "success"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-poetry text-4xl text-foreground">
            {lang === "ur"
              ? `خوش آمدید، ${user?.full_name ?? "شاعر"}`
              : `Welcome, ${user?.full_name_en ?? "Poet"}`}
          </h1>
          <p className="font-poetry mt-1 text-base text-muted-foreground">
            {lang === "ur"
              ? "آپ کے لفظ، آپ کی پہچان۔ آج کیا لکھیے گا؟"
              : "Your words, your voice. What will you write today?"}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          {user?.role === "admin" ? (
            <Link
              href="/admin"
              className="font-poetry inline-flex min-h-11 items-center rounded-[16px] border border-primary bg-primary/10 px-5 py-2 text-base font-semibold text-primary hover:bg-primary/20"
            >
              {lang === "ur" ? "منتظم پینل (Admin)" : "Open Admin Panel"}
            </Link>
          ) : null}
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
            href={`/poet/${user?.username ?? "muhammad-qais"}`}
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

        <div className="space-y-6 lg:col-span-3">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "دستیاب رقم" : "Available balance"}
              </p>
              <p className="mt-2 text-2xl font-bold text-primary">
                {formatPKR(earnings.availableBalance)}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "کتابیں فروخت ہوئیں" : "Books sold"}
              </p>
              <p className="mt-2 text-2xl font-bold text-foreground">
                {lang === "ur"
                  ? toUrduDigits(earnings.booksSold)
                  : earnings.booksSold}
              </p>
            </div>
            <div className="rounded-[24px] border border-border bg-card p-6">
              <p className="font-poetry text-sm text-muted-foreground">
                {lang === "ur" ? "کلام پر پسندیدگی" : "Total likes"}
              </p>
              <p className="mt-2 text-2xl font-bold text-foreground">
                {lang === "ur" ? toUrduDigits(totalLikes) : totalLikes}
              </p>
            </div>
          </div>

          <section className="rounded-[24px] border border-border bg-card p-6">
            <h2 className="font-poetry mb-4 text-2xl text-foreground">
              {lang === "ur" ? "آمدنی اور رقم کی منتقلی" : "Earnings & payout"}
            </h2>
            <div className="space-y-2 text-base">
              <p>
                {lang === "ur" ? "کل فروخت:" : "Gross sales:"}{" "}
                <strong>{formatPKR(earnings.grossSales)}</strong>
              </p>
              <p>
                {lang === "ur"
                  ? `پلیٹ فارم کمیشن (${earnings.commissionPercent}%):`
                  : `Platform commission (${earnings.commissionPercent}%):`}{" "}
                <strong>{formatPKR(earnings.commissionAmount)}</strong>
              </p>
              <p className="text-primary">
                {lang === "ur" ? "آپ کا کل حصہ:" : "Total earned:"}{" "}
                <strong>{formatPKR(earnings.totalEarning)}</strong>
              </p>
              <p className="text-xs text-muted-foreground">
                {lang === "ur"
                  ? `کم از کم منتقلی: ${formatPKR(
                      earnings.minPayoutPkr
                    )} · ۲–۳ کاروباری دن`
                  : `Minimum payout: ${formatPKR(
                      earnings.minPayoutPkr
                    )} · 2–3 business days`}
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

          <section className="rounded-[24px] border border-border bg-card p-6">
            <h2 className="font-poetry mb-4 text-2xl text-foreground">
              {lang === "ur" ? "آپ کا حالیہ کلام" : "Your recent poetry"}
            </h2>
            <div className="divide-y divide-border">
              {myPoems.length === 0 ? (
                <p className="py-4 text-sm text-muted-foreground">
                  {lang === "ur"
                    ? "ابھی تک کوئی کلام موجود نہیں۔"
                    : "No poems yet."}
                </p>
              ) : (
                myPoems.slice(0, 6).map((p) => (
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
                      {p.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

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
                min={earnings.minPayoutPkr}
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
                disabled={submitting}
                className="font-poetry min-h-11 flex-1 rounded-[16px] bg-primary px-4 py-2 text-base text-primary-foreground disabled:opacity-60"
              >
                {submitting
                  ? lang === "ur"
                    ? "بھیجا جا رہا ہے..."
                    : "Sending..."
                  : lang === "ur"
                  ? "درخواست بھیجیں"
                  : "Submit"}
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
