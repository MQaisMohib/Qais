"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { UserRole } from "@/lib/data/types";
import { useQais } from "@/lib/store/qais-store";

export default function SignupPage() {
  const router = useRouter();
  const { lang, loginWithEmail } = useQais();
  const [role, setRole] = React.useState<UserRole>("poet");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    loginWithEmail(email, name, role);
    router.push(role === "poet" ? "/dashboard" : "/");
  }

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Form Card */}
        <div className="rounded-[24px] border border-border bg-card p-6 sm:p-8">
          <h1 className="font-poetry text-3xl text-foreground">
            {lang === "ur"
              ? "لفظوں کی اس محفل میں خوش آمدید"
              : "Join the gathering of words"}
          </h1>
          <p className="font-poetry mt-1 text-base text-muted-foreground">
            {lang === "ur"
              ? "پڑھیے، لکھیے، اور اپنا سفر بانٹیے۔"
              : "Read, write, and share your journey."}
          </p>

          {/* Role Picker */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("poet")}
              className={`rounded-[16px] border p-4 text-start transition-colors ${
                role === "poet"
                  ? "border-primary bg-primary/10"
                  : "border-border bg-background"
              }`}
            >
              <p className="font-poetry text-xl text-foreground">
                {lang === "ur" ? "شاعر" : "Poet"}
              </p>
              <p className="text-xs text-muted-foreground">
                {lang === "ur" ? "لکھیں اور کتاب بیچیں" : "Publish & sell books"}
              </p>
            </button>
            <button
              type="button"
              onClick={() => setRole("reader")}
              className={`rounded-[16px] border p-4 text-start transition-colors ${
                role === "reader"
                  ? "border-primary bg-primary/10"
                  : "border-border bg-background"
              }`}
            >
              <p className="font-poetry text-xl text-foreground">
                {lang === "ur" ? "قاری" : "Reader"}
              </p>
              <p className="text-xs text-muted-foreground">
                {lang === "ur" ? "پڑھیں اور محفوظ کریں" : "Read & save poetry"}
              </p>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "آپ کا نام" : "Your name"}
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={lang === "ur" ? "مہر فاطمہ" : "Mehr Fatima"}
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "ای میل" : "Email"}
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mehr@example.com"
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "پاس ورڈ" : "Password"}
              </span>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>

            <button
              type="submit"
              className="font-poetry min-h-12 w-full rounded-[16px] bg-primary px-6 py-3 text-lg text-primary-foreground hover:opacity-90"
            >
              {role === "poet"
                ? lang === "ur"
                  ? "شاعر اکاؤنٹ بنائیں"
                  : "Create Poet account"
                : lang === "ur"
                ? "قاری اکاؤنٹ بنائیں"
                : "Create Reader account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link href="/login" className="text-primary hover:underline">
              {lang === "ur"
                ? "پہلے سے اکاؤنٹ ہے؟ داخل ہوں ←"
                : "Already have an account? Sign in →"}
            </Link>
          </p>
        </div>

        {/* Burgundy Brand Panel */}
        <div className="flex flex-col items-center justify-center gap-4 rounded-[24px] bg-primary p-8 text-center text-primary-foreground">
          <span className="font-poetry text-6xl font-bold">قیس</span>
          <h2 className="font-poetry text-3xl leading-[2.0]">
            {lang === "ur"
              ? "یہاں ہر لفظ کو اپنا قاری ملتا ہے۔"
              : "Every word finds its reader here."}
          </h2>
          <p className="font-poetry max-w-md text-base text-primary-foreground/90">
            {lang === "ur"
              ? "شعرا کے لیے شفاف، معمولی ۱۰٪ کمیشن۔ حتمی شرح فروخت سے پہلے دکھائی جائے گی۔"
              : "Transparent, small 10% commission for poets — always shown upfront."}
          </p>
        </div>
      </div>
    </main>
  );
}
