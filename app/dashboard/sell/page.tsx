"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { calculateCommission, formatPKR } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";

export default function SellBookPage() {
  const router = useRouter();
  const { lang, platformSettings, refreshData, showToast } = useQais();

  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [price, setPrice] = React.useState(1200);
  const [stock, setStock] = React.useState(50);
  const [pages, setPages] = React.useState(160);
  const [binding, setBinding] = React.useState("مجلد");
  const [categorySlug, setCategorySlug] = React.useState<
    "ghazal" | "nazm" | "rubai" | "sher"
  >("ghazal");
  const [coverFile, setCoverFile] = React.useState<File | null>(null);
  const [delivery, setDelivery] = React.useState("۳–۵ کاروباری دن · پاکستان");
  const [rightsConfirmed, setRightsConfirmed] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  const { commission, poetEarning } = calculateCommission(
    Number(price) || 0,
    platformSettings.commission_percent
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim() || price <= 0 || !rightsConfirmed) {
      showToast(
        lang === "ur"
          ? "براہ کرم کتاب کی تمام ضروری تفصیلات مکمل کریں"
          : "Please complete all required book details",
        "error"
      );
      return;
    }

    setSubmitting(true);
    try {
      let coverPath: string | undefined;

      if (coverFile) {
        const fd = new FormData();
        fd.append("file", coverFile);
        const upRes = await fetch("/api/uploads/book-cover", {
          method: "POST",
          body: fd,
        });
        if (!upRes.ok) {
          const err = await upRes.json().catch(() => ({}));
          showToast(err.error ?? "Failed to upload book cover", "error");
          return;
        }
        const upData = await upRes.json();
        coverPath = upData.path;
      }

      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          pricePkr: Number(price),
          stock: Number(stock),
          pages: Number(pages),
          binding,
          categorySlug,
          deliveryNote: delivery.trim(),
          coverPath,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error ?? "Failed to submit book", "error");
        return;
      }

      await refreshData();
      showToast(
        lang === "ur"
          ? "آپ کی کتاب منظوری کے لیے بھیج دی گئی ہے!"
          : "Your book has been submitted for admin approval!",
        "success"
      );
      router.push("/dashboard");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-10">
      <header className="mb-8">
        <h1 className="font-poetry text-4xl text-foreground">
          {lang === "ur"
            ? "اپنی کتاب، اپنے قارئین تک"
            : "Bring your book to your readers"}
        </h1>
        <Link
          href="/dashboard"
          className="font-poetry text-sm text-primary hover:underline"
        >
          {lang === "ur" ? "← شاعر کی میز" : "← Back to dashboard"}
        </Link>
      </header>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[24px] border border-border bg-card p-6 lg:col-span-2"
        >
          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">
              {lang === "ur" ? "کتاب کا نام" : "Book title"}
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === "ur" ? "موسمِ دل" : "Title"}
              className="font-poetry min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-lg"
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">
              {lang === "ur" ? "تعارف" : "Description"}
            </span>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                lang === "ur"
                  ? "زندگی اور محبت کے نام چند نظمیں۔"
                  : "Short book description..."
              }
              className="w-full rounded-[16px] border border-border bg-background p-4 text-base"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "قیمت (روپے)" : "Price (PKR)"}
              </span>
              <input
                type="number"
                min={100}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "دستیاب تعداد" : "Stock"}
              </span>
              <input
                type="number"
                min={1}
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "صنف" : "Category"}
              </span>
              <select
                value={categorySlug}
                onChange={(e) =>
                  setCategorySlug(
                    e.target.value as "ghazal" | "nazm" | "rubai" | "sher"
                  )
                }
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              >
                <option value="ghazal">غزل</option>
                <option value="nazm">نظم</option>
                <option value="rubai">رباعی</option>
                <option value="sher">شعر</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "صفحات" : "Pages"}
              </span>
              <input
                type="number"
                min={10}
                value={pages}
                onChange={(e) => setPages(Number(e.target.value))}
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "جلد" : "Binding"}
              </span>
              <select
                value={binding}
                onChange={(e) => setBinding(e.target.value)}
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              >
                <option value="مجلد">مجلد (Hardcover)</option>
                <option value="پیپر بیک">پیپر بیک (Paperback)</option>
              </select>
            </label>
          </div>

          <div className="rounded-[16px] border border-dashed border-border bg-background p-5">
            <p className="font-poetry text-lg text-foreground">
              {lang === "ur" ? "سرورق اپ لوڈ کریں" : "Upload book cover"}
            </p>
            <p className="mb-3 text-xs text-muted-foreground">
              JPG / PNG / WebP · 5 MB max
            </p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
              className="text-sm text-muted-foreground"
            />
            {coverFile ? (
              <p className="mt-2 text-xs text-primary">
                منتخب: {coverFile.name}
              </p>
            ) : null}
          </div>

          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">
              {lang === "ur" ? "ترسیل کی تفصیل" : "Delivery details"}
            </span>
            <input
              type="text"
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
              className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
            />
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={rightsConfirmed}
              onChange={(e) => setRightsConfirmed(e.target.checked)}
              className="size-4 accent-primary"
            />
            <span>
              {lang === "ur"
                ? "مجھے اس کتاب کی اشاعت و فروخت کا حق حاصل ہے۔"
                : "I hold the publishing and selling rights to this book."}
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="font-poetry min-h-12 w-full rounded-[16px] bg-primary px-6 py-3 text-lg text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {submitting
              ? lang === "ur"
                ? "محفوظ ہو رہا ہے..."
                : "Submitting..."
              : lang === "ur"
              ? "منظوری کے لیے بھیجیں"
              : "Submit for approval"}
          </button>
        </form>

        <aside className="rounded-[24px] border border-border bg-card p-6">
          <h2 className="font-poetry text-2xl text-foreground">
            {lang === "ur"
              ? "کم کمیشن، زیادہ آپ کا حصہ"
              : "Low commission, more for you"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {lang === "ur"
              ? `قیس پلیٹ فارم پر موجودہ کمیشن ${platformSettings.commission_percent}% ہے۔`
              : `Current Qais platform commission is ${platformSettings.commission_percent}%.`}
          </p>

          <div className="mt-6 space-y-3 border-t border-border pt-4 text-base">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {lang === "ur" ? "کتاب کی قیمت" : "Book price"}
              </span>
              <strong>{formatPKR(Number(price) || 0)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {lang === "ur"
                  ? `کمیشن (${platformSettings.commission_percent}%)`
                  : `Commission (${platformSettings.commission_percent}%)`}
              </span>
              <strong>{formatPKR(commission)}</strong>
            </div>
            <div className="flex justify-between text-primary">
              <span>{lang === "ur" ? "آپ کا حصہ" : "Your share"}</span>
              <strong>{formatPKR(poetEarning)}</strong>
            </div>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            {lang === "ur"
              ? "ترسیل کی رقم الگ ہے۔"
              : "Shipping fee is billed separately to the buyer."}
          </p>
        </aside>
      </div>
    </main>
  );
}
