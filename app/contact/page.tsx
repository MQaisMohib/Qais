"use client";

import * as React from "react";
import { useQais } from "@/lib/store/qais-store";

export default function ContactPage() {
  const { lang, showToast } = useQais();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [sent, setSent] = React.useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast(
        lang === "ur"
          ? "براہ کرم تمام خانے پر کریں"
          : "Please fill in all fields",
        "error"
      );
      return;
    }
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
    showToast(
      lang === "ur"
        ? "آپ کا پیغام موصول ہو گیا ہے!"
        : "Your message has been sent!",
      "success"
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="font-poetry mb-2 text-4xl text-foreground">
        {lang === "ur" ? "رابطہ کریں" : "Contact Qais"}
      </h1>
      <p className="font-poetry mb-8 text-lg text-muted-foreground">
        {lang === "ur"
          ? "کتابوں، آرڈرز یا شاعری کی اشاعت سے متعلق کسی بھی سوال کے لیے ہمیں لکھیں۔"
          : "Write to us with any questions about books, orders, or publishing."}
      </p>

      {sent ? (
        <div className="rounded-[24px] border border-primary/30 bg-card p-8 text-center">
          <p className="font-poetry text-2xl text-primary">
            {lang === "ur" ? "شکریہ! ہم جلد رابطہ کریں گے۔" : "Thank you! We'll reply soon."}
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[24px] border border-border bg-card p-6 sm:p-8"
        >
          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">
              {lang === "ur" ? "آپ کا نام" : "Your name"}
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">
              {lang === "ur" ? "پیغام" : "Message"}
            </span>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-[16px] border border-border bg-background p-4 text-base"
            />
          </label>
          <button
            type="submit"
            className="font-poetry min-h-12 w-full rounded-[16px] bg-primary px-6 py-3 text-lg text-primary-foreground hover:opacity-90"
          >
            {lang === "ur" ? "پیغام بھیجیں" : "Send message"}
          </button>
        </form>
      )}
    </main>
  );
}
