"use client";

import * as React from "react";
import type { Book, Poem, Profile, UserRole } from "@/lib/data/types";
import { BOOKS, POEMS, PROFILES } from "@/lib/data/mock";
import { createClient } from "@/lib/supabase/client";

export type Lang = "ur" | "en";

export interface CartItem {
  book: Book;
  quantity: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  variant?: "default" | "success" | "error";
}

interface QaisContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;

  user: Profile | null;
  loginAsDemo: (role: UserRole) => void;
  loginWithEmail: (email: string, name?: string, role?: UserRole) => void;
  logout: () => void;

  cart: CartItem[];
  addToCart: (book: Book, qty?: number) => void;
  updateCartQty: (bookId: string, qty: number) => void;
  removeFromCart: (bookId: string) => void;
  clearCart: () => void;
  cartCount: number;

  likedPoemIds: string[];
  toggleLikePoem: (poemId: string) => void;
  savedPoemIds: string[];
  toggleSavePoem: (poemId: string) => void;
  followedPoetIds: string[];
  toggleFollowPoet: (poetId: string) => void;

  poems: Poem[];
  books: Book[];
  submitPoem: (poem: Omit<Poem, "id" | "slug" | "likes_count" | "created_at">) => void;
  approvePoem: (poemId: string, approve: boolean) => void;
  approveBook: (bookId: string, approve: boolean) => void;

  toasts: ToastMessage[];
  showToast: (message: string, variant?: ToastMessage["variant"]) => void;
  dismissToast: (id: string) => void;
}

const QaisContext = React.createContext<QaisContextValue | undefined>(undefined);

export function QaisProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = React.useState<Lang>("ur");
  const [user, setUser] = React.useState<Profile | null>(null);
  const [cart, setCart] = React.useState<CartItem[]>([
    { book: BOOKS[0], quantity: 1 },
  ]);
  const [likedPoemIds, setLikedPoemIds] = React.useState<string[]>([]);
  const [savedPoemIds, setSavedPoemIds] = React.useState<string[]>([]);
  const [followedPoetIds, setFollowedPoetIds] = React.useState<string[]>([]);
  const [poems, setPoems] = React.useState<Poem[]>(POEMS);
  const [books, setBooks] = React.useState<Book[]>(BOOKS);
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  React.useEffect(() => {
    const savedLang = window.localStorage.getItem("qais-lang");
    if (savedLang === "en" || savedLang === "ur") {
      setLangState(savedLang);
      document.documentElement.lang = savedLang;
      document.documentElement.dir = savedLang === "ur" ? "rtl" : "ltr";
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return;
    }

    const supabase = createClient();

    async function loadProfile(userId: string) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      if (data) {
        setUser({
          id: data.id,
          username: data.username,
          full_name: data.full_name,
          full_name_en: data.full_name_en ?? data.full_name,
          role: data.role as UserRole,
          bio: data.bio ?? "",
          bio_en: data.bio_en ?? "",
          city: data.city ?? "",
          city_en: data.city ?? "",
          followers_count: 0,
          poems_count: 0,
          books_count: 0,
          is_founder: data.is_founder,
          avatar_url: data.avatar_url,
        });
      }
    }

    supabase.auth.getUser().then(({ data: { user: authUser } }) => {
      if (authUser) loadProfile(authUser.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const showToast = React.useCallback(
    (message: string, variant: ToastMessage["variant"] = "default") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setLang = React.useCallback((next: Lang) => {
    setLangState(next);
    window.localStorage.setItem("qais-lang", next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === "ur" ? "rtl" : "ltr";
  }, []);

  const toggleLang = React.useCallback(() => {
    setLang(lang === "ur" ? "en" : "ur");
  }, [lang, setLang]);

  const loginAsDemo = React.useCallback(
    (role: UserRole) => {
      const match =
        role === "admin"
          ? PROFILES.find((p) => p.role === "admin")
          : role === "poet"
          ? PROFILES.find((p) => p.role === "poet")
          : PROFILES.find((p) => p.role === "reader");
      if (match) {
        setUser(match);
        showToast(
          lang === "ur"
            ? `خوش آمدید، ${match.full_name}`
            : `Welcome, ${match.full_name_en}`,
          "success"
        );
      }
    },
    [lang, showToast]
  );

  const loginWithEmail = React.useCallback(
    (email: string, name?: string, role: UserRole = "reader") => {
      const display = name?.trim() || email.split("@")[0] || "قاری";
      setUser({
        id: `demo-${Date.now()}`,
        username: display.toLowerCase().replace(/\s+/g, "-"),
        full_name: display,
        full_name_en: display,
        role,
        bio: "قیس کمیونٹی کے رکن",
        bio_en: "Qais community member",
        city: "لاہور، پاکستان",
        city_en: "Lahore, Pakistan",
        followers_count: 0,
        poems_count: 0,
        books_count: 0,
      });
      showToast(
        lang === "ur" ? `خوش آمدید، ${display}` : `Welcome, ${display}`,
        "success"
      );
    },
    [lang, showToast]
  );

  const logout = React.useCallback(async () => {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    setUser(null);
    showToast(lang === "ur" ? "آپ لاگ آؤٹ ہو گئے ہیں" : "Signed out");
  }, [lang, showToast]);

  const addToCart = React.useCallback(
    (book: Book, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.book.id === book.id);
        if (existing) {
          return prev.map((i) =>
            i.book.id === book.id ? { ...i, quantity: i.quantity + qty } : i
          );
        }
        return [...prev, { book, quantity: qty }];
      });
      showToast(
        lang === "ur"
          ? `«${book.title}» ٹوکری میں شامل ہو گئی`
          : `Added "${book.title}" to your bag`,
        "success"
      );
    },
    [lang, showToast]
  );

  const updateCartQty = React.useCallback((bookId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.book.id !== bookId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.book.id === bookId ? { ...i, quantity: qty } : i))
    );
  }, []);

  const removeFromCart = React.useCallback(
    (bookId: string) => {
      setCart((prev) => prev.filter((i) => i.book.id !== bookId));
      showToast(lang === "ur" ? "کتاب ٹوکری سے ہٹا دی گئی" : "Removed from bag");
    },
    [lang, showToast]
  );

  const clearCart = React.useCallback(() => setCart([]), []);

  const cartCount = React.useMemo(
    () => cart.reduce((sum, i) => sum + i.quantity, 0),
    [cart]
  );

  const toggleLikePoem = React.useCallback((poemId: string) => {
    setLikedPoemIds((prev) =>
      prev.includes(poemId) ? prev.filter((id) => id !== poemId) : [...prev, poemId]
    );
  }, []);

  const toggleSavePoem = React.useCallback(
    (poemId: string) => {
      setSavedPoemIds((prev) => {
        const exists = prev.includes(poemId);
        showToast(
          exists
            ? lang === "ur"
              ? "محفوظ فہرست سے ہٹا دیا گیا"
              : "Removed from saved"
            : lang === "ur"
            ? "کلام محفوظ کر لیا گیا"
            : "Poem saved to your library",
          "success"
        );
        return exists ? prev.filter((id) => id !== poemId) : [...prev, poemId];
      });
    },
    [lang, showToast]
  );

  const toggleFollowPoet = React.useCallback(
    (poetId: string) => {
      setFollowedPoetIds((prev) => {
        const exists = prev.includes(poetId);
        showToast(
          exists
            ? lang === "ur"
              ? "فالو ختم کر دیا گیا"
              : "Unfollowed poet"
            : lang === "ur"
            ? "اب آپ اس شاعر کے ساتھ ہیں"
            : "Following poet",
          "success"
        );
        return exists ? prev.filter((id) => id !== poetId) : [...prev, poetId];
      });
    },
    [lang, showToast]
  );

  const submitPoem = React.useCallback(
    (data: Omit<Poem, "id" | "slug" | "likes_count" | "created_at">) => {
      const slug = `poem-${Date.now()}`;
      const newPoem: Poem = {
        ...data,
        id: slug,
        slug,
        likes_count: 0,
        created_at: new Date().toISOString().slice(0, 10),
      };
      setPoems((prev) => [newPoem, ...prev]);
      showToast(
        data.status === "submitted"
          ? lang === "ur"
            ? "کلام جائزے کے لیے بھیج دیا گیا"
            : "Poem submitted for review"
          : lang === "ur"
          ? "مسودہ محفوظ ہو گیا"
          : "Draft saved",
        "success"
      );
    },
    [lang, showToast]
  );

  const approvePoem = React.useCallback(
    (poemId: string, approve: boolean) => {
      setPoems((prev) =>
        prev.map((p) =>
          p.id === poemId
            ? { ...p, status: approve ? "published" : "rejected" }
            : p
        )
      );
      showToast(
        approve
          ? lang === "ur"
            ? "کلام شائع کر دیا گیا"
            : "Poem published"
          : lang === "ur"
          ? "کلام واپس بھیج دیا گیا"
          : "Poem returned",
        approve ? "success" : "default"
      );
    },
    [lang, showToast]
  );

  const approveBook = React.useCallback(
    (bookId: string, approve: boolean) => {
      setBooks((prev) =>
        prev.map((b) =>
          b.id === bookId
            ? { ...b, status: approve ? "approved" : "rejected" }
            : b
        )
      );
      showToast(
        approve
          ? lang === "ur"
            ? "کتاب منظور کر لی گئی"
            : "Book approved"
          : lang === "ur"
          ? "کتاب مسترد کر دی گئی"
          : "Book rejected",
        approve ? "success" : "default"
      );
    },
    [lang, showToast]
  );

  return (
    <QaisContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        user,
        loginAsDemo,
        loginWithEmail,
        logout,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        likedPoemIds,
        toggleLikePoem,
        savedPoemIds,
        toggleSavePoem,
        followedPoetIds,
        toggleFollowPoet,
        poems,
        books,
        submitPoem,
        approvePoem,
        approveBook,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </QaisContext.Provider>
  );
}

export function useQais() {
  const ctx = React.useContext(QaisContext);
  if (!ctx) {
    throw new Error("useQais must be used within a QaisProvider");
  }
  return ctx;
}
