"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { useQais } from "@/lib/store/qais-store";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export default function LoginPage() {
  const router = useRouter();
  const { lang, loginAsDemo, showToast } = useQais();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      showToast(
        lang === "ur"
          ? "براہ کرم درست ای میل اور پاس ورڈ درج کریں"
          : "Please enter a valid email and password",
        "error"
      );
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (error) {
        showToast(error.message, "error");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single();

      showToast(
        lang === "ur" ? "خوش آمدید!" : "Welcome back!",
        "success"
      );

      if (profile?.role === "admin") {
        router.push("/admin");
      } else if (profile?.role === "poet") {
        router.push("/dashboard");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      showToast(
        lang === "ur"
          ? "لاگ ان میں مسئلہ پیش آیا۔ براہ کرم دوبارہ کوشش کریں۔"
          : "Unable to sign in right now.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Form Card */}
        <div className="rounded-[24px] border border-border bg-card p-6 sm:p-8">
          <h1 className="font-poetry text-3xl text-foreground">
            {lang === "ur" ? "اپنی ادبی دنیا میں واپس آئیے" : "Welcome back"}
          </h1>
          <p className="font-poetry mt-1 text-base text-muted-foreground">
            {lang === "ur"
              ? "اپنی محفوظ شاعری اور کتابوں سے ملیے۔"
              : "Return to your saved poetry and books."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="font-poetry min-h-12 w-full rounded-[16px] bg-primary px-6 py-3 text-lg text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              {submitting
                ? lang === "ur"
                  ? "داخل ہو رہے ہیں..."
                  : "Signing in..."
                : lang === "ur"
                ? "داخل ہوں"
                : "Sign in"}
            </button>
          </form>

          {/* Seeded Demo Accounts for Testing */}
          <div className="mt-6 rounded-[16px] border border-border bg-secondary/50 p-4">
            <p className="mb-3 text-xs font-medium text-muted-foreground">
              {lang === "ur"
                ? "ٹیسٹنگ کے لیے ڈیمو اکاؤنٹس (UI پیش نظارہ):"
                : "Demo accounts for UI preview:"}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={async () => {
                  const ok = await loginAsDemo("reader");
                  if (ok) router.push("/");
                }}
                className="min-h-11 rounded-[12px] border border-border bg-card px-2 py-1.5 text-sm hover:bg-secondary"
              >
                {lang === "ur" ? "قاری (Reader)" : "Reader"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await loginAsDemo("poet");
                  if (ok) router.push("/dashboard");
                }}
                className="min-h-11 rounded-[12px] border border-border bg-card px-2 py-1.5 text-sm hover:bg-secondary"
              >
                {lang === "ur" ? "شاعر (Poet)" : "Poet"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await loginAsDemo("admin");
                  if (ok) router.push("/admin");
                }}
                className="min-h-11 rounded-[12px] border border-primary/40 bg-primary/10 px-2 py-1.5 text-sm font-medium text-primary hover:bg-primary/20"
              >
                {lang === "ur" ? "منتظم (Admin)" : "Admin"}
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link href="/signup" className="text-primary hover:underline">
              {lang === "ur"
                ? "نئے ہیں؟ اکاؤنٹ بنائیے ←"
                : "New here? Create an account →"}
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
              ? "اپنا کلام شائع کریں، اپنی کتاب قارئین تک پہنچائیں، اور ایک نئی ادبی رفاقت شروع کریں۔"
              : "Publish your verse, share your books with readers, and join a living Urdu literary community."}
          </p>
        </div>
      </div>
    </main>
  );
}
