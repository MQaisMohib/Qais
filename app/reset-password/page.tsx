"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useQais } from "@/lib/store/qais-store";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { lang, showToast } = useQais();
  const [password, setPassword] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      showToast(
        lang === "ur"
          ? "پاس ورڈ کم از کم ۸ حروف کا ہونا چاہیے"
          : "Password must be at least 8 characters",
        "error"
      );
      return;
    }
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        showToast(error.message, "error");
        return;
      }
      showToast(
        lang === "ur"
          ? "پاس ورڈ کامیابی سے تبدیل ہو گیا!"
          : "Password updated successfully!",
        "success"
      );
      router.push("/login");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[24px] border border-border bg-card p-6 sm:p-8"
      >
        <h1 className="font-poetry text-3xl text-foreground">
          {lang === "ur" ? "نیا پاس ورڈ مقرر کریں" : "Set new password"}
        </h1>
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={
            lang === "ur" ? "نیا پاس ورڈ (کم از کم ۸ حروف)" : "New password"
          }
          className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
        />
        <button
          type="submit"
          disabled={saving}
          className="font-poetry min-h-12 w-full rounded-[16px] bg-primary px-6 py-3 text-base text-primary-foreground disabled:opacity-60"
        >
          {saving
            ? lang === "ur"
              ? "محفوظ ہو رہا ہے..."
              : "Saving..."
            : lang === "ur"
            ? "پاس ورڈ تبدیل کریں"
            : "Update password"}
        </button>
      </form>
    </main>
  );
}
