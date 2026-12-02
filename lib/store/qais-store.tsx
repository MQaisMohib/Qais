"use client";

import * as React from "react";
import type {
  Book,
  Category,
  PlatformSettings,
  Poem,
  Profile,
  UserRole,
} from "@/lib/data/types";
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
  loadingData: boolean;

  user: Profile | null;
  loginAsDemo: (role: UserRole) => Promise<boolean>;
  logout: () => Promise<void>;

  cart: CartItem[];
  addToCart: (book: Book, qty?: number) => void;
  updateCartQty: (bookId: string, qty: number) => void;
  removeFromCart: (bookId: string) => void;
  clearCart: () => void;
  cartCount: number;

  categories: Category[];
  profiles: Profile[];
  poems: Poem[];
  books: Book[];
  platformSettings: PlatformSettings;
  refreshData: () => Promise<void>;

  likedPoemIds: string[];
  toggleLikePoem: (poemId: string) => Promise<void>;
  savedPoemIds: string[];
  toggleSavePoem: (poemId: string) => Promise<void>;
  followedPoetIds: string[];
  toggleFollowPoet: (poetId: string) => void;

  submitPoem: (data: {
    title: string;
    categoryId: string;
    body: string;
    tags: string[];
    status: "draft" | "submitted";
  }) => Promise<boolean>;
  approvePoem: (poemId: string, approve: boolean) => Promise<void>;
  approveBook: (bookId: string, approve: boolean) => Promise<void>;

  toasts: ToastMessage[];
  showToast: (message: string, variant?: ToastMessage["variant"]) => void;
  dismissToast: (id: string) => void;
}

const QaisContext = React.createContext<QaisContextValue | undefined>(undefined);

const DEMO_CREDS: Record<UserRole, { email: string; password: string }> = {
  reader: { email: "reader@qais.pk", password: "QaisReader123!" },
  poet: { email: "poet@qais.pk", password: "QaisPoet123!" },
  admin: { email: "admin@qais.pk", password: "QaisAdmin123!" },
};

export function QaisProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = React.useState<Lang>("ur");
  const [loadingData, setLoadingData] = React.useState(true);
  const [user, setUser] = React.useState<Profile | null>(null);
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [profiles, setProfiles] = React.useState<Profile[]>([]);
  const [poems, setPoems] = React.useState<Poem[]>([]);
  const [books, setBooks] = React.useState<Book[]>([]);
  const [platformSettings, setPlatformSettings] =
    React.useState<PlatformSettings>({
      commission_percent: 10,
      shipping_fee_pkr: 200,
      min_payout_pkr: 1000,
    });
  const [likedPoemIds, setLikedPoemIds] = React.useState<string[]>([]);
  const [savedPoemIds, setSavedPoemIds] = React.useState<string[]>([]);
  const [followedPoetIds, setFollowedPoetIds] = React.useState<string[]>([]);
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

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

  const refreshData = React.useCallback(async () => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      setLoadingData(false);
      return;
    }

    const supabase = createClient();

    const [
      { data: catData },
      { data: profData },
      { data: poemData },
      { data: bookData },
      { data: likesData },
      { data: settingsData },
      {
        data: { user: authUser },
      },
    ] = await Promise.all([
      supabase.from("categories").select("*"),
      supabase.from("profiles").select("*"),
      supabase.from("poems").select("*").order("created_at", { ascending: false }),
      supabase.from("books").select("*").order("created_at", { ascending: false }),
      supabase.from("likes").select("poem_id, user_id"),
      supabase.from("platform_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.auth.getUser(),
    ]);

    if (catData) setCategories(catData as Category[]);

    const likeCounts: Record<string, number> = {};
    const myLikes: string[] = [];
    for (const row of likesData ?? []) {
      likeCounts[row.poem_id] = (likeCounts[row.poem_id] ?? 0) + 1;
      if (authUser && row.user_id === authUser.id) {
        myLikes.push(row.poem_id);
      }
    }
    setLikedPoemIds(myLikes);

    if (poemData) {
      setPoems(
        poemData.map((p) => ({
          ...p,
          likes_count: likeCounts[p.id] ?? 0,
        })) as Poem[]
      );
    }

    if (bookData) {
      setBooks(
        bookData.map((b) => ({
          ...b,
          rating: 4.8,
          reviews_count: 12,
        })) as Book[]
      );
    }

    if (profData) {
      setProfiles(
        profData.map((pr) => ({
          ...pr,
          full_name_en: pr.full_name_en ?? pr.full_name,
          city_en: pr.city ?? "",
          followers_count: 0,
          poems_count:
            poemData?.filter(
              (pm) => pm.author_id === pr.id && pm.status === "published"
            ).length ?? 0,
          books_count:
            bookData?.filter(
              (bk) => bk.seller_id === pr.id && bk.status === "approved"
            ).length ?? 0,
        })) as Profile[]
      );
    }

    if (settingsData) {
      setPlatformSettings({
        commission_percent: Number(settingsData.commission_percent),
        shipping_fee_pkr: settingsData.shipping_fee_pkr,
        min_payout_pkr: settingsData.min_payout_pkr,
      });
    }

    if (authUser) {
      const { data: myProfile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();
      if (myProfile) {
        setUser({
          ...myProfile,
          full_name_en: myProfile.full_name_en ?? myProfile.full_name,
          city_en: myProfile.city ?? "",
          followers_count: 0,
          poems_count: 0,
          books_count: 0,
        } as Profile);
      }

      const { data: mySaves } = await supabase
        .from("saves")
        .select("poem_id")
        .eq("user_id", authUser.id);
      setSavedPoemIds((mySaves ?? []).map((s) => s.poem_id));
    } else {
      setUser(null);
      setSavedPoemIds([]);
    }

    setLoadingData(false);
  }, []);

  React.useEffect(() => {
    const savedLang = window.localStorage.getItem("qais-lang");
    if (savedLang === "en" || savedLang === "ur") {
      setLangState(savedLang);
      document.documentElement.lang = savedLang;
      document.documentElement.dir = savedLang === "ur" ? "rtl" : "ltr";
    }

    const savedCart = window.localStorage.getItem("qais-cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch {
        // ignore invalid cart cache
      }
    }

    refreshData();

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      refreshData();
    });

    return () => subscription.unsubscribe();
  }, [refreshData]);

  React.useEffect(() => {
    window.localStorage.setItem("qais-cart", JSON.stringify(cart));
  }, [cart]);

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
    async (role: UserRole): Promise<boolean> => {
      const creds = DEMO_CREDS[role];
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: creds.email,
        password: creds.password,
      });
      if (error) {
        showToast(error.message, "error");
        return false;
      }
      await refreshData();
      showToast(
        lang === "ur" ? "ڈیمو اکاؤنٹ سے لاگ ان ہو گیا!" : "Signed in to demo account!",
        "success"
      );
      return true;
    },
    [lang, refreshData, showToast]
  );

  const logout = React.useCallback(async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setLikedPoemIds([]);
    setSavedPoemIds([]);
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

  const toggleLikePoem = React.useCallback(
    async (poemId: string) => {
      if (!user) {
        showToast(
          lang === "ur"
            ? "پسند کرنے کے لیے پہلے داخل ہوں"
            : "Please sign in to like poems",
          "error"
        );
        return;
      }
      const res = await fetch(`/api/poems/${poemId}/like`, { method: "POST" });
      if (!res.ok) {
        showToast(lang === "ur" ? "عمل مکمل نہ ہو سکا" : "Action failed", "error");
        return;
      }
      const { liked } = await res.json();
      setLikedPoemIds((prev) =>
        liked ? [...prev, poemId] : prev.filter((id) => id !== poemId)
      );
      setPoems((prev) =>
        prev.map((p) =>
          p.id === poemId
            ? { ...p, likes_count: Math.max(0, p.likes_count + (liked ? 1 : -1)) }
            : p
        )
      );
    },
    [lang, showToast, user]
  );

  const toggleSavePoem = React.useCallback(
    async (poemId: string) => {
      if (!user) {
        showToast(
          lang === "ur"
            ? "محفوظ کرنے کے لیے پہلے داخل ہوں"
            : "Please sign in to save poems",
          "error"
        );
        return;
      }
      const res = await fetch(`/api/poems/${poemId}/save`, { method: "POST" });
      if (!res.ok) {
        showToast(lang === "ur" ? "عمل مکمل نہ ہو سکا" : "Action failed", "error");
        return;
      }
      const { saved } = await res.json();
      setSavedPoemIds((prev) =>
        saved ? [...prev, poemId] : prev.filter((id) => id !== poemId)
      );
      showToast(
        saved
          ? lang === "ur"
            ? "کلام محفوظ کر لیا گیا"
            : "Poem saved to your library"
          : lang === "ur"
          ? "محفوظ فہرست سے ہٹا دیا گیا"
          : "Removed from saved",
        "success"
      );
    },
    [lang, showToast, user]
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
    async (data: {
      title: string;
      categoryId: string;
      body: string;
      tags: string[];
      status: "draft" | "submitted";
    }): Promise<boolean> => {
      const res = await fetch("/api/poems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast(err.error ?? "Failed to save poem", "error");
        return false;
      }
      await refreshData();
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
      return true;
    },
    [lang, refreshData, showToast]
  );

  const approvePoem = React.useCallback(
    async (poemId: string, approve: boolean) => {
      const res = await fetch(`/api/admin/poems/${poemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: approve ? "publish" : "reject" }),
      });
      if (!res.ok) {
        showToast("Failed to update poem", "error");
        return;
      }
      await refreshData();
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
    [lang, refreshData, showToast]
  );

  const approveBook = React.useCallback(
    async (bookId: string, approve: boolean) => {
      const res = await fetch(`/api/admin/books/${bookId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: approve ? "approve" : "reject" }),
      });
      if (!res.ok) {
        showToast("Failed to update book", "error");
        return;
      }
      await refreshData();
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
    [lang, refreshData, showToast]
  );

  return (
    <QaisContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        loadingData,
        user,
        loginAsDemo,
        logout,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        categories,
        profiles,
        poems,
        books,
        platformSettings,
        refreshData,
        likedPoemIds,
        toggleLikePoem,
        savedPoemIds,
        toggleSavePoem,
        followedPoetIds,
        toggleFollowPoet,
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
