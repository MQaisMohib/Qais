import type { Book } from "@/lib/data/types";

interface BookCoverProps {
  book: Pick<Book, "title" | "subtitle" | "cover_color">;
  authorName: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-[168px] w-[120px] p-3 text-center",
  md: "h-[224px] w-[160px] p-3 text-center",
  lg: "h-[308px] w-[220px] p-5 text-center",
};

export function BookCover({
  book,
  authorName,
  size = "md",
  className = "",
}: BookCoverProps) {
  const rawColor = book.cover_color || "#752E40";
  const bg = rawColor.toUpperCase() === "#9A8168" ? "#5C4938" : rawColor;

  return (
    <div
      style={{ backgroundColor: bg }}
      className={`flex shrink-0 flex-col items-center justify-between overflow-hidden rounded-[4px] border border-white/90 shadow-[0px_12px_24px_0px_rgba(41,31,26,0.17)] ${SIZE_CLASSES[size]} ${className}`}
    >
      <span
        className={`font-poetry w-full text-[#F8F4EB] ${
          size === "lg" ? "text-base" : "text-[11px]"
        }`}
      >
        قیس
      </span>

      <span
        className={`font-poetry w-full leading-[1.9] text-[#F8F4EB] ${
          size === "lg"
            ? "text-[30px]"
            : size === "md"
            ? "text-[22px]"
            : "text-[17px]"
        }`}
      >
        {book.title}
      </span>

      <div
        className={`font-poetry w-full text-[#E3D9CB] ${
          size === "lg" ? "text-xs" : "text-[10px]"
        }`}
      >
        <p className="leading-[1.7]">{authorName}</p>
        {size === "lg" && book.subtitle ? (
          <p className="leading-[1.7]">{book.subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}
