"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PLATFORM_SETTINGS } from "@/lib/data/mock";
import { calculateCommission, formatPKR } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";

export default function SellBookPage() {
  const router = useRouter();
  const { lang, showToast } = useQais();

  const [title, setTitle] = React.useState("موسمِ دل");
  const [description, setDescription] = React.useState(
    "زندگی اور محبت کے نام چند نظمیں۔"
  );
  const [price, setPrice] = React.useState(1200);
  const [stock, setStock] = React.useState(50);
  const [pages, setPages] = React.useState(160);
  const [binding, setBinding] = React.useState("مجلد");
  const [coverName, setCoverName] = React.useState("");
  const [delivery, setDelivery] = React.useState("۳–۵ کاروباری دن · پاکستان");
  const [rightsConfirmed, setRightsConfirmed] = React.useState(true);

  const { commission, poetEarning } = calculateCommission(
    Number(price) || 0,
    PLATFORM_SETTINGS.commission_percent
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || price <= 0 || !rightsConfirmed) {
      showToast(
        lang === "ur"
          ? "براہ کرم کتاب کی تمام ضروری تفصیلات مکمل کریں"
          : "Please complete all required book details",
        "error"
      );
      return;
    }
    showToast(
      lang === "ur"
        ? "آپ کی کتاب منظوری کے لیے بھیج دی گئی ہے!"
        : "Your book has been submitted for admin approval!",
      "success"
    );
    router.push("/dashboard");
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
        {/* Form */}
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
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="font-poetry min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-lg"
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">
              {lang === "ur" ? "تعارف" : "Description"}
            </span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-[16px] border border-border bg-background p-4 text-base"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              JPG / PNG · 5 MB max
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverName(e.target.files?.[0]?.name ?? "")}
              className="text-sm text-muted-foreground"
            />
            {coverName ? (
              <p className="mt-2 text-xs text-primary">منتخب: {coverName}</p>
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
            className="font-poetry min-h-12 w-full rounded-[16px] bg-primary px-6 py-3 text-lg text-primary-foreground hover:opacity-90"
          >
            {lang === "ur" ? "منظوری کے لیے بھیجیں" : "Submit for approval"}
          </button>
        </form>

        {/* Commission Breakdown Card */}
        <aside className="rounded-[24px] border border-border bg-card p-6">
          <h2 className="font-poetry text-2xl text-foreground">
            {lang === "ur"
              ? "کم کمیشن، زیادہ آپ کا حصہ"
              : "Low commission, more for you"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {lang === "ur"
              ? `قیس پلیٹ فارم پر موجودہ کمیشن ${PLATFORM_SETTINGS.commission_percent}% ہے۔`
              : `Current Qais platform commission is ${PLATFORM_SETTINGS.commission_percent}%.`}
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
                  ? `کمیشن (${PLATFORM_SETTINGS.commission_percent}%)`
                  : `Commission (${PLATFORM_SETTINGS.commission_percent}%)`}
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
