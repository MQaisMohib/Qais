export function DiamondDivider({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex w-full items-center gap-4 text-xs text-border ${className}`}
    >
      <span className="h-px flex-1 bg-border" />
      <span className="shrink-0 text-sm text-muted-foreground">◇</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
