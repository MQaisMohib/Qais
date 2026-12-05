"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Bookmark, Heart, Share2 } from "lucide-react";
import { POEM_COMMENTS } from "@/lib/data/mock";
import { toUrduDigits } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { useTheme } from "@/components/theme-provider";
import { DiamondDivider } from "@/components/poetry/diamond-divider";
import { QaisEmptyState } from "@/components/layout/state-views";

export default function ReadPoemPage() {
  const params = useParams<{ slug: string }>();
  const {
    lang,
    poems,
    books,
    profiles,
    categories,
    likedPoemIds,
    toggleLikePoem,
    savedPoemIds,
    toggleSavePoem,
    showToast,
  } = useQais();
  const { theme, toggleTheme } = useTheme();

  const [fontScale, setFontScale] = React.useState<"md" | "lg" | "xl">("md");
  const [comments, setComments] = React.useState(POEM_COMMENTS);
  const [newComment, setNewComment] = React.useState("");

  const poem = poems.find((p) => p.slug === params.slug) ?? poems[0];

  if (!poem) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16">
        <QaisEmptyState
          title={lang === "ur" ? "کلام نہیں ملا" : "Poem not found"}
          description={
            lang === "ur"
              ? "شاید یہ کلام ہٹا دیا گیا ہے یا پتہ درست نہیں۔"
              : "This poem could not be found."
          }
          actionLabel={lang === "ur" ? "سرورق پر جائیں" : "Go home"}
          actionHref="/"
        />
      </main>
    );
  }

  const author = profiles.find((p) => p.id === poem.author_id);
  const category = categories.find((c) => c.id === poem.category_id);
  const relatedBook = poem.book_id
    ? books.find((b) => b.id === poem.book_id)
    : undefined;
  const isLiked = likedPoemIds.includes(poem.id);
  const isSaved = savedPoemIds.includes(poem.id);
  const poemComments = comments.filter((c) => c.poem_id === poem.id);

  const stanzas = poem.body.split(/\n\s*\n/);

  const sizeClass =
    fontScale === "xl"
      ? "text-3xl sm:text-[38px]"
      : fontScale === "lg"
      ? "text-2xl sm:text-[32px]"
      : "text-xl sm:text-[26px]";

  function handleShare() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast(
      lang === "ur"
        ? "کلام کا لنک کاپی ہو گیا"
        : "Poem link copied to clipboard",
      "success"
    );
  }

  function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim()) return;
    setComments((prev) => [
      {
        id: `c-${Date.now()}`,
        poem_id: poem.id,
        author_name: lang === "ur" ? "آپ" : "You",
        body: newComment.trim(),
        created_at: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    setNewComment("");
    showToast(
      lang === "ur" ? "آپ کی رائے شامل کر دی گئی" : "Comment posted",
      "success"
    );
  }

  return (
    <main className="mx-auto max-w-[780px] px-5 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          {lang === "ur" ? "سرورق" : "Home"}
        </Link>
        <span>/</span>
        <span>{lang === "ur" ? category?.name_ur : category?.name_en}</span>
        <span>/</span>
        <span className="text-foreground">{poem.title}</span>
      </nav>

      {/* Reader Controls Bar */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-border bg-card px-5 py-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="font-poetry min-h-11 text-sm text-foreground hover:text-primary"
        >
          {theme === "dark"
            ? lang === "ur"
              ? "دن کا انداز"
              : "Day mode"
            : lang === "ur"
            ? "رات کا انداز"
            : "Night mode"}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setFontScale((prev) =>
                prev === "xl" ? "lg" : prev === "lg" ? "md" : "md"
              )
            }
            aria-label="Decrease font size"
            className="min-h-11 min-w-11 rounded-[12px] border border-border px-3 text-sm hover:bg-secondary"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() =>
              setFontScale((prev) =>
                prev === "md" ? "lg" : prev === "lg" ? "xl" : "xl"
              )
            }
            aria-label="Increase font size"
            className="min-h-11 min-w-11 rounded-[12px] border border-border px-3 text-base font-semibold hover:bg-secondary"
          >
            A+
          </button>
        </div>
      </div>

      {/* Poem Header */}
      <header className="mb-8 text-center">
        <p className="font-poetry mb-2 text-sm text-primary">
          {lang === "ur"
            ? `${category?.name_ur ?? "غزل"}  /  ${poem.created_at}`
            : `${category?.name_en ?? "Ghazal"} / ${poem.created_at}`}
        </p>
        <h1 className="font-poetry mb-3 text-4xl text-foreground sm:text-5xl">
          {poem.title}
        </h1>
        <Link
          href={`/poet/${author?.username ?? "muhammad-qais"}`}
          className="font-poetry text-base text-muted-foreground hover:text-primary"
        >
          {lang === "ur"
            ? `${author?.full_name ?? "محمد قیس"}  ·  ${toUrduDigits(
                poem.reading_minutes
              )} منٹ کا مطالعہ`
            : `${author?.full_name_en ?? "Muhammad Qais"} · ${
                poem.reading_minutes
              } min read`}
        </Link>
      </header>

      <DiamondDivider className="mb-10" />

      {/* Centered Poem Body */}
      <article className="space-y-10 text-center">
        {stanzas.map((stanza, idx) => (
          <p
            key={idx}
            className={`font-poetry whitespace-pre-line text-foreground ${sizeClass}`}
          >
            {stanza}
          </p>
        ))}
      </article>

      <DiamondDivider className="my-10" />

      {/* Action Bar: Like, Save, Share */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-border bg-card px-6 py-4">
        <button
          type="button"
          onClick={() => toggleLikePoem(poem.id)}
          className={`inline-flex min-h-11 items-center gap-2 rounded-[14px] px-4 py-2 text-base transition-colors ${
            isLiked ? "bg-primary/10 text-primary" : "text-primary hover:bg-secondary"
          }`}
        >
          <Heart className={`size-5 ${isLiked ? "fill-primary" : ""}`} />
          <span>{poem.likes_count}</span>
        </button>

        <button
          type="button"
          onClick={() => toggleSavePoem(poem.id)}
          className={`font-poetry inline-flex min-h-11 items-center gap-2 rounded-[14px] px-4 py-2 text-base transition-colors ${
            isSaved
              ? "bg-primary/10 text-primary"
              : "text-foreground hover:bg-secondary"
          }`}
        >
          <Bookmark className={`size-5 ${isSaved ? "fill-primary" : ""}`} />
          <span>
            {isSaved
              ? lang === "ur"
                ? "محفوظ شدہ"
                : "Saved"
              : lang === "ur"
              ? "محفوظ کریں"
              : "Save"}
          </span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="font-poetry inline-flex min-h-11 items-center gap-2 rounded-[14px] px-4 py-2 text-base text-foreground hover:bg-secondary"
        >
          <Share2 className="size-5" />
          <span>{lang === "ur" ? "بانٹیں" : "Share"}</span>
        </button>
      </div>

      {/* Book Promo Strip */}
      {relatedBook ? (
        <div className="mb-10 flex flex-col items-start justify-between gap-4 rounded-[20px] border border-border bg-card p-5 sm:flex-row sm:items-center">
          <p className="font-poetry text-base text-foreground">
            {lang === "ur"
              ? `یہ کلام کتاب «${relatedBook.title}» سے ہے۔`
              : `This poem is from the book "${relatedBook.title}".`}
          </p>
          <Link
            href={`/market/${relatedBook.slug}`}
            className="font-poetry inline-flex min-h-11 shrink-0 items-center rounded-[16px] bg-primary px-5 py-2 text-base text-primary-foreground hover:opacity-90"
          >
            {lang === "ur" ? "کتاب دیکھیے" : "View book"}
          </Link>
        </div>
      ) : null}

      {/* Comments Section */}
      <section className="space-y-4">
        <h2 className="font-poetry text-2xl text-foreground">
          {lang === "ur"
            ? `گفتگو (${toUrduDigits(poemComments.length)})`
            : `Discussion (${poemComments.length})`}
        </h2>

        <form onSubmit={handleAddComment} className="space-y-3">
          <textarea
            rows={3}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder={
              lang === "ur" ? "اپنی رائے لکھیے..." : "Write your thoughts..."
            }
            className="w-full rounded-[20px] border border-border bg-card p-4 text-base text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="font-poetry inline-flex min-h-11 items-center rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground hover:opacity-90"
          >
            {lang === "ur" ? "رائے بھیجیں" : "Post comment"}
          </button>
        </form>

        <div className="space-y-3 pt-2">
          {poemComments.map((c) => (
            <div
              key={c.id}
              className="rounded-[20px] border border-border bg-card p-5"
            >
              <p className="font-poetry text-lg text-foreground">
                {c.author_name}
              </p>
              <p className="mt-1 text-base text-muted-foreground">{c.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
