"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQais } from "@/lib/store/qais-store";
import { DiamondDivider } from "@/components/poetry/diamond-divider";

export default function PoetryEditorPage() {
  const router = useRouter();
  const { lang, user, categories, submitPoem, showToast } = useQais();

  const [title, setTitle] = React.useState("شام کا ایک خط");
  const [categoryId, setCategoryId] = React.useState("");
  const [body, setBody] = React.useState(
    `شام ڈھلتی ہے تو یاد آتا ہے\nکوئی خاموش سا مسکراتا ہے\n\nدل کے آنگن میں روشنی سی رہی\nکوئی جگنو دیا جلاتا ہے`
  );
  const [tags, setTags] = React.useState("یاد، شام، محبت");
  const [originalConfirmed, setOriginalConfirmed] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const effectiveCategoryId = categoryId || categories[0]?.id || "";
  const selectedCategory = categories.find((c) => c.id === effectiveCategoryId);

  async function handleSave(status: "draft" | "submitted") {
    if (!title.trim() || !body.trim() || !effectiveCategoryId) {
      showToast(
        lang === "ur"
          ? "براہ کرم عنوان، صنف اور کلام درج کریں"
          : "Please enter title, category, and poetry",
        "error"
      );
      return;
    }
    if (status === "submitted" && !originalConfirmed) {
      showToast(
        lang === "ur"
          ? "براہ کرم تصدیق کریں کہ یہ آپ کی اپنی تخلیق ہے"
          : "Please confirm this is your original work",
        "error"
      );
      return;
    }
    setSaving(true);
    const ok = await submitPoem({
      title: title.trim(),
      categoryId: effectiveCategoryId,
      body: body.trim(),
      tags: tags
        .split(/[،,]/)
        .map((t) => t.trim())
        .filter(Boolean),
      status,
    });
    setSaving(false);
    if (ok && status === "submitted") {
      router.push("/dashboard");
    }
  }

  return (
    <main className="mx-auto max-w-[1280px] px-5 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-poetry text-4xl text-foreground">
            {lang === "ur" ? "ایک نیا احساس لکھیے" : "Write a new poem"}
          </h1>
          <Link
            href="/dashboard"
            className="font-poetry text-sm text-primary hover:underline"
          >
            {lang === "ur" ? "← شاعر کی میز" : "← Back to dashboard"}
          </Link>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("draft")}
            className="font-poetry min-h-11 rounded-[16px] border border-border bg-card px-5 py-2 text-base hover:bg-secondary disabled:opacity-60"
          >
            {lang === "ur" ? "مسودہ محفوظ کریں" : "Save draft"}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("submitted")}
            className="font-poetry min-h-11 rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {lang === "ur" ? "جائزے کے لیے بھیجیں" : "Submit for review"}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Form */}
        <section className="space-y-4 rounded-[24px] border border-border bg-card p-6">
          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">
              {lang === "ur" ? "عنوان" : "Title"}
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
              {lang === "ur" ? "صنف" : "Category"}
            </span>
            <select
              value={effectiveCategoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="font-poetry min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {lang === "ur" ? c.name_ur : c.name_en}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">
              {lang === "ur" ? "کلام" : "Poetry"}
            </span>
            <textarea
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="font-poetry w-full rounded-[16px] border border-border bg-background p-4 text-xl"
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="text-muted-foreground">
              {lang === "ur" ? "موضوعات" : "Tags"}
            </span>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
            />
          </label>

          <p className="text-xs text-muted-foreground">
            {lang === "ur"
              ? "ہر مصرع الگ سطر پر لکھیے۔ اشعار کے درمیان ایک خالی سطر رکھیے۔"
              : "Write each line on a new line. Leave a blank line between couplets."}
          </p>

          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={originalConfirmed}
              onChange={(e) => setOriginalConfirmed(e.target.checked)}
              className="size-4 accent-primary"
            />
            <span>
              {lang === "ur"
                ? "یہ کلام میری اپنی تخلیق ہے۔"
                : "I confirm this is my own original poetry."}
            </span>
          </label>
        </section>

        {/* Live Preview */}
        <section className="flex flex-col items-center rounded-[24px] border border-border bg-card p-8 text-center">
          <p className="font-poetry mb-4 w-full text-start text-sm text-muted-foreground">
            {lang === "ur" ? "براہِ راست پیش منظر" : "Live preview"}
          </p>
          <h2 className="font-poetry text-3xl text-foreground">
            {title || (lang === "ur" ? "بلا عنوان" : "Untitled")}
          </h2>
          <p className="font-poetry mt-1 text-sm text-muted-foreground">
            {user?.full_name ?? "مہر فاطمہ"} /{" "}
            {lang === "ur"
              ? selectedCategory?.name_ur
              : selectedCategory?.name_en}
          </p>
          <DiamondDivider className="my-6" />
          <p className="font-poetry whitespace-pre-line text-2xl text-foreground">
            {body}
          </p>
        </section>
      </div>
    </main>
  );
}
