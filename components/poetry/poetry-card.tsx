"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import type { Poem } from "@/lib/data/types";
import { getCategoryById, getProfileById } from "@/lib/data/mock";
import { useQais } from "@/lib/store/qais-store";
import { DiamondDivider } from "./diamond-divider";

export function PoetryCard({ poem }: { poem: Poem }) {
  const { lang, likedPoemIds, toggleLikePoem } = useQais();
  const author = getProfileById(poem.author_id);
  const category = getCategoryById(poem.category_id);
  const isLiked = likedPoemIds.includes(poem.id);
  const displayLikes = poem.likes_count + (isLiked ? 1 : 0);

  return (
    <article className="group flex flex-col gap-4 rounded-[24px] border border-border bg-card p-6 transition-transform duration-200 ease-out hover:-translate-y-1">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span className="font-poetry">
          {lang === "ur"
            ? `${category?.name_ur ?? "غزل"}   /   ${author?.full_name ?? "قیس"}`
            : `${category?.name_en ?? "Ghazal"} / ${author?.full_name_en ?? "Qais"}`}
        </span>
      </div>

      <Link href={`/read/${poem.slug}`} className="block text-center">
        <h3 className="font-poetry mb-2 text-2xl text-foreground transition-colors group-hover:text-primary">
          {poem.title}
        </h3>
        <p className="font-poetry whitespace-pre-line text-xl text-foreground sm:text-2xl">
          {poem.excerpt}
        </p>
      </Link>

      <DiamondDivider />

      <div className="flex items-center justify-between gap-4 pt-1">
        <Link
          href={`/read/${poem.slug}`}
          className="font-poetry min-h-11 inline-flex items-center text-base font-medium text-primary hover:underline"
        >
          {lang === "ur" ? "پڑھیے ←" : "Read →"}
        </Link>

        <button
          type="button"
          onClick={() => toggleLikePoem(poem.id)}
          aria-pressed={isLiked}
          aria-label={lang === "ur" ? "پسند کریں" : "Like poem"}
          className={`inline-flex min-h-11 items-center gap-2 rounded-[16px] px-4 py-2 text-base transition-all duration-150 ${
            isLiked
              ? "bg-primary/10 text-primary scale-105"
              : "bg-card text-primary hover:bg-secondary"
          }`}
        >
          <Heart
            className={`size-4 transition-transform duration-150 ${
              isLiked ? "fill-primary scale-110" : ""
            }`}
          />
          <span className="tabular-nums">{displayLikes}</span>
        </button>
      </div>
    </article>
  );
}
