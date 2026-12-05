"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { useQais } from "@/lib/store/qais-store";
import { ThemeToggle } from "@/components/theme-toggle";
import { toUrduDigits } from "@/lib/utils/format";

export function SiteHeader() {
  const { lang, toggleLang, cartCount, user, logout, poems, books } = useQais();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  const filteredPoems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return poems
      .filter(
        (p) =>
          p.status === "published" &&
          (p.title.toLowerCase().includes(q) ||
            p.body.toLowerCase().includes(q))
      )
      .slice(0, 4);
  }, [poems, query]);

  const filteredBooks = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return books
      .filter(
        (b) =>
          b.status === "approved" &&
          (b.title.toLowerCase().includes(q) ||
            b.description.toLowerCase().includes(q))
      )
      .slice(0, 4);
  }, [books, query]);

  const navLinks = [
    { href: "/#poetry", labelUr: "شاعری", labelEn: "Poetry" },
    { href: "/market", labelUr: "کتابیں", labelEn: "Books" },
    { href: "/orders", labelUr: "آرڈر ٹریک", labelEn: "Track Order" },
    { href: "/poet/muhammad-qais", labelUr: "شعرا", labelEn: "Poets" },
    { href: "/dashboard/write", labelUr: "شائع کریں", labelEn: "Publish" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3 lg:px-20">
          {/* Wordmark */}
          <Link
            href="/"
            className="font-poetry text-3xl font-bold text-primary sm:text-4xl"
            aria-label="قیس — سرورق"
          >
            قیس
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label={lang === "ur" ? "مرکزی فہرست" : "Main navigation"}
            className="hidden items-center gap-8 md:flex"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-poetry text-base text-foreground transition-colors hover:text-primary"
              >
                {lang === "ur" ? item.labelUr : item.labelEn}
              </Link>
            ))}
            {user?.role === "admin" ? (
              <Link
                href="/admin"
                className="font-poetry text-base font-medium text-primary hover:underline"
              >
                {lang === "ur" ? "منتظم" : "Admin"}
              </Link>
            ) : null}
          </nav>

          {/* Desktop Utilities */}
          <div className="hidden items-center gap-4 md:flex">
            <Link
              href="/cart"
              className="font-poetry min-h-11 inline-flex items-center gap-1.5 px-2 text-base text-foreground hover:text-primary"
            >
              <span>{lang === "ur" ? "ٹوکری" : "Bag"}</span>
              <span className="tabular-nums text-primary">
                {lang === "ur" ? toUrduDigits(cartCount) : `(${cartCount})`}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="font-poetry min-h-11 inline-flex items-center gap-1.5 px-2 text-base text-foreground hover:text-primary"
            >
              <Search className="size-4" />
              <span>{lang === "ur" ? "تلاش" : "Search"}</span>
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className="min-h-11 px-2 text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              {lang === "ur" ? "EN" : "اردو"}
            </button>

            <ThemeToggle />

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={
                    user.role === "admin"
                      ? "/admin"
                      : user.role === "poet"
                      ? "/dashboard"
                      : "/orders"
                  }
                  className="font-poetry inline-flex min-h-11 items-center rounded-[16px] bg-primary px-5 py-2 text-base text-primary-foreground hover:opacity-90"
                >
                  {lang === "ur" ? user.full_name : user.full_name_en}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="font-poetry min-h-11 rounded-[16px] border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  {lang === "ur" ? "باہر نکلیں" : "Sign out"}
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="font-poetry inline-flex min-h-11 items-center rounded-[16px] bg-primary px-6 py-2 text-base text-primary-foreground hover:opacity-90"
              >
                {lang === "ur" ? "داخل ہوں" : "Sign in"}
              </Link>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={lang === "ur" ? "تلاش" : "Search"}
              className="min-h-11 min-w-11 inline-flex items-center justify-center text-foreground"
            >
              <Search className="size-5" />
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className="min-h-11 px-2 text-sm font-medium text-muted-foreground"
            >
              {lang === "ur" ? "EN" : "اردو"}
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={lang === "ur" ? "مینیو کھولیں" : "Open menu"}
              className="min-h-11 min-w-11 inline-flex items-center justify-center text-foreground"
            >
              <Menu className="size-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {menuOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex flex-col bg-background p-6 md:hidden"
        >
          <div className="flex items-center justify-between border-b border-border pb-4">
            <span className="font-poetry text-3xl font-bold text-primary">
              قیس
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label={lang === "ur" ? "بند کریں" : "Close menu"}
              className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full border border-border"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="mt-6 flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="font-poetry rounded-[16px] px-4 py-3 text-xl text-foreground hover:bg-card"
              >
                {lang === "ur" ? item.labelUr : item.labelEn}
              </Link>
            ))}
            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className="font-poetry rounded-[16px] px-4 py-3 text-xl text-foreground hover:bg-card"
            >
              {lang === "ur"
                ? `ٹوکری (${toUrduDigits(cartCount)})`
                : `Bag (${cartCount})`}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="font-poetry rounded-[16px] px-4 py-3 text-xl text-primary hover:bg-card"
            >
              {lang === "ur" ? "منتظم پینل" : "Admin Panel"}
            </Link>
          </nav>

          <div className="mt-auto space-y-2 pt-6">
            <Link
              href={
                user
                  ? user.role === "admin"
                    ? "/admin"
                    : user.role === "poet"
                    ? "/dashboard"
                    : "/orders"
                  : "/login"
              }
              onClick={() => setMenuOpen(false)}
              className="font-poetry inline-flex min-h-12 w-full items-center justify-center rounded-[16px] bg-primary px-6 py-3 text-lg text-primary-foreground"
            >
              {user
                ? lang === "ur"
                  ? user.full_name
                  : user.full_name_en
                : lang === "ur"
                ? "داخل ہوں"
                : "Sign in"}
            </Link>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMenuOpen(false);
                }}
                className="font-poetry inline-flex min-h-11 w-full items-center justify-center rounded-[16px] border border-border px-6 py-2 text-base text-foreground"
              >
                {lang === "ur" ? "باہر نکلیں" : "Sign out"}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Search Overlay */}
      {searchOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl rounded-[24px] border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <Search className="size-5 text-muted-foreground" />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === "ur"
                    ? "شاعری، کتاب یا شاعر تلاش کریں..."
                    : "Search poetry, books, or poets..."
                }
                className="flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setQuery("");
                }}
                aria-label="Close search"
                className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full hover:bg-secondary"
              >
                <X className="size-5" />
              </button>
            </div>

            {query.trim() ? (
              <div className="mt-4 space-y-4">
                {filteredPoems.length === 0 && filteredBooks.length === 0 ? (
                  <p className="py-6 text-center text-muted-foreground">
                    {lang === "ur"
                      ? "کوئی نتیجہ نہیں ملا۔"
                      : "No matching poems or books found."}
                  </p>
                ) : null}

                {filteredPoems.length > 0 ? (
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-muted-foreground">
                      {lang === "ur" ? "شاعری" : "Poetry"}
                    </h4>
                    <div className="space-y-2">
                      {filteredPoems.map((p) => (
                        <Link
                          key={p.id}
                          href={`/read/${p.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="block rounded-[16px] border border-border p-3 hover:bg-secondary"
                        >
                          <p className="font-poetry text-lg text-foreground">
                            {p.title}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}

                {filteredBooks.length > 0 ? (
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-muted-foreground">
                      {lang === "ur" ? "کتابیں" : "Books"}
                    </h4>
                    <div className="space-y-2">
                      {filteredBooks.map((b) => (
                        <Link
                          key={b.id}
                          href={`/market/${b.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="block rounded-[16px] border border-border p-3 hover:bg-secondary"
                        >
                          <p className="font-poetry text-lg text-foreground">
                            {b.title}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {lang === "ur"
                  ? "مثال: دل نے پھر یاد کیا، دل کی مسافت"
                  : "Try searching: دل نے پھر یاد کیا"}
              </p>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
