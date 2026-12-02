"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-provider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? "روشنی موڈ آن کریں" : "شب موڈ آن کریں"}
      title={isDark ? "روشنی موڈ" : "شب موڈ"}
      className="min-h-11 min-w-11 rounded-full border-border bg-card text-foreground hover:bg-secondary"
    >
      {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </Button>
  );
}
