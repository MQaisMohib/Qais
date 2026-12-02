"use client";

import { CheckCircle2, AlertCircle, X } from "lucide-react";
import { useQais } from "@/lib/store/qais-store";

export function ToastBanner() {
  const { toasts, dismissToast } = useQais();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 start-6 z-50 flex max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`flex items-center gap-3 rounded-[16px] border px-4 py-3 shadow-lg transition-all ${
            toast.variant === "error"
              ? "border-destructive/40 bg-destructive text-white"
              : toast.variant === "success"
              ? "border-primary/30 bg-primary text-primary-foreground"
              : "border-border bg-card text-foreground"
          }`}
        >
          {toast.variant === "error" ? (
            <AlertCircle className="size-5 shrink-0" />
          ) : (
            <CheckCircle2 className="size-5 shrink-0" />
          )}
          <span className="flex-1 text-sm font-medium">{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Close notification"
            className="rounded-full p-1 opacity-80 hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
