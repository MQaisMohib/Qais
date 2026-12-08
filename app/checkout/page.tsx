"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { PaymentMethod } from "@/lib/data/types";
import { formatPKR } from "@/lib/utils/format";
import { useQais } from "@/lib/store/qais-store";
import { QaisEmptyState, QaisLoadingScreen } from "@/components/layout/state-views";

export default function CheckoutPage() {
  const router = useRouter();
  const { lang, user, loadingData, cart, platformSettings, clearCart, showToast } = useQais();

  const [name, setName] = React.useState("");
  const effectiveName = name || user?.full_name || "";
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [city, setCity] = React.useState("لاہور");
  const [postal, setPostal] = React.useState("54660");
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethod>("cod");
  const [txId, setTxId] = React.useState("");
  const [proofFile, setProofFile] = React.useState<File | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.book.price_pkr * item.quantity,
    0
  );
  const shipping = cart.length > 0 ? platformSettings.shipping_fee_pkr : 0;
  const total = subtotal + shipping;

  const paymentOptions: {
    id: PaymentMethod;
    title: string;
    subtitleUr: string;
    subtitleEn: string;
  }[] = [
    {
      id: "cod",
      title: lang === "ur" ? "وصولی پر نقد (Cash on Delivery)" : "Cash on Delivery",
      subtitleUr: "کتاب موصول ہونے پر ادائیگی",
      subtitleEn: "Pay when your book arrives",
    },
    {
      id: "jazzcash",
      title: "JazzCash",
      subtitleUr: "موبائل والٹ سے محفوظ ادائیگی (اسکرین شاٹ منسلک کریں)",
      subtitleEn: "Send via JazzCash & upload transaction screenshot",
    },
    {
      id: "easypaisa",
      title: "Easypaisa",
      subtitleUr: "اپنے ایزی پیسہ اکاؤنٹ سے ادائیگی",
      subtitleEn: "Send via Easypaisa & upload transaction screenshot",
    },
    {
      id: "bank_transfer",
      title: lang === "ur" ? "بینک ٹرانسفر" : "Bank Transfer",
      subtitleUr: "بینک اکاؤنٹ میں براہِ راست ادائیگی",
      subtitleEn: "Direct bank transfer with receipt",
    },
  ];

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!effectiveName.trim() || !phone.trim() || !email.trim() || !address.trim()) {
      showToast(
        lang === "ur"
          ? "براہ کرم ترسیل کی تمام معلومات درج کریں"
          : "Please fill in all shipping fields",
        "error"
      );
      return;
    }

    if (paymentMethod !== "cod" && !txId.trim()) {
      showToast(
        lang === "ur"
          ? "براہ کرم ٹرانزیکشن آئی ڈی درج کریں"
          : "Please enter the transaction ID",
        "error"
      );
      return;
    }

    setSubmitting(true);
    try {
      let proofPath: string | undefined;

      if (paymentMethod !== "cod" && proofFile) {
        const fd = new FormData();
        fd.append("file", proofFile);
        const upRes = await fetch("/api/uploads/payment-proof", {
          method: "POST",
          body: fd,
        });
        if (!upRes.ok) {
          const err = await upRes.json().catch(() => ({}));
          showToast(err.error ?? "Failed to upload payment proof", "error");
          return;
        }
        const upData = await upRes.json();
        proofPath = upData.path;
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyerName: effectiveName.trim(),
          buyerEmail: email.trim(),
          buyerPhone: phone.trim(),
          shippingAddress: address.trim(),
          city: city.trim(),
          postalCode: postal.trim(),
          paymentMethod,
          transactionId: txId.trim() || undefined,
          proofPath,
          items: cart.map((i) => ({
            bookId: i.book.id,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error ?? "Failed to place order", "error");
        return;
      }

      clearCart();
      router.push(
        `/checkout/success?order=${encodeURIComponent(data.orderNumber)}`
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingData) {
    return <QaisLoadingScreen />;
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-[1160px] px-5 py-16">
        <QaisEmptyState
          title={
            lang === "ur"
              ? "آرڈر کرنے کے لیے اکاؤنٹ درکار ہے"
              : "Account required to order"
          }
          description={
            lang === "ur"
              ? "کتاب آرڈر کرنے کے لیے براہ کرم پہلے لاگ ان کریں یا نیا اکاؤنٹ بنائیں۔"
              : "Please sign in or create an account before placing an order."
          }
          actionLabel={lang === "ur" ? "داخل ہوں / اکاؤنٹ بنائیں" : "Sign in"}
          actionHref="/login"
        />
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="mx-auto max-w-[1160px] px-5 py-16">
        <QaisEmptyState
          title={lang === "ur" ? "آپ کی ٹوکری خالی ہے" : "Your bag is empty"}
          description={
            lang === "ur"
              ? "آرڈر دینے کے لیے پہلے کتاب گھر سے کوئی کتاب منتخب کریں۔"
              : "Add a book from the market before checking out."
          }
          actionLabel={lang === "ur" ? "کتاب گھر دیکھیں" : "Browse books"}
          actionHref="/market"
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1160px] px-5 py-10">
      <header className="mb-8">
        <h1 className="font-poetry text-4xl text-foreground">
          {lang === "ur" ? "بس چند قدم اور" : "Just a few steps left"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {lang === "ur"
            ? "✓ ٹوکری ← ۲ پتہ و ادائیگی ← ۳ تصدیق"
            : "✓ Bag → 2 Shipping & Payment → 3 Confirmation"}
        </p>
      </header>

      <form
        onSubmit={handleConfirm}
        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3"
      >
        <div className="space-y-8 rounded-[24px] border border-border bg-card p-6 lg:col-span-2">
          <section className="space-y-4">
            <h2 className="font-poetry text-2xl text-foreground">
              {lang === "ur" ? "۱۔ ترسیل کی معلومات" : "1. Shipping details"}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">
                  {lang === "ur" ? "مکمل نام" : "Full name"}
                </span>
                <input
                  type="text"
                  required
                  value={effectiveName}
                  onChange={(e) => setName(e.target.value)}
                  className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">
                  {lang === "ur" ? "موبائل نمبر" : "Phone"}
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03001234567"
                  className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
                />
              </label>
            </div>

            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "ای میل" : "Email"}
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reader@example.com"
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="text-muted-foreground">
                {lang === "ur" ? "مکمل پتہ" : "Street address"}
              </span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">
                  {lang === "ur" ? "شہر" : "City"}
                </span>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
                />
              </label>
              <label className="space-y-1 text-sm">
                <span className="text-muted-foreground">
                  {lang === "ur" ? "پوسٹل کوڈ" : "Postal code"}
                </span>
                <input
                  type="text"
                  required
                  value={postal}
                  onChange={(e) => setPostal(e.target.value)}
                  className="min-h-11 w-full rounded-[16px] border border-border bg-background px-4 py-2 text-base"
                />
              </label>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="font-poetry text-2xl text-foreground">
              {lang === "ur" ? "۲۔ ادائیگی کا طریقہ" : "2. Payment method"}
            </h2>
            <div className="space-y-3">
              {paymentOptions.map((opt) => {
                const selected = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`flex w-full items-start justify-between rounded-[16px] border p-4 text-start transition-colors ${
                      selected
                        ? "border-primary bg-primary/10"
                        : "border-border bg-background hover:bg-secondary"
                    }`}
                  >
                    <div>
                      <p className="font-medium text-foreground">{opt.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {lang === "ur" ? opt.subtitleUr : opt.subtitleEn}
                      </p>
                    </div>
                    <span
                      className={`mt-1 size-4 rounded-full border-2 ${
                        selected
                          ? "border-primary bg-primary"
                          : "border-muted-foreground"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {paymentMethod !== "cod" ? (
              <div className="space-y-3 rounded-[16px] border border-primary/30 bg-primary/5 p-4">
                <p className="text-sm text-foreground">
                  {lang === "ur"
                    ? "براہ کرم ادائیگی کے بعد ٹرانزیکشن آئی ڈی اور اسکرین شاٹ اپ لوڈ کریں۔ منتظم تصدیق کے بعد آرڈر منظور کرے گا۔"
                    : "Please enter your Transaction ID and attach the payment screenshot for admin verification."}
                </p>
                <input
                  type="text"
                  value={txId}
                  onChange={(e) => setTxId(e.target.value)}
                  placeholder={
                    lang === "ur" ? "ٹرانزیکشن آئی ڈی (TID)" : "Transaction ID"
                  }
                  className="min-h-11 w-full rounded-[16px] border border-border bg-card px-4 py-2 text-base"
                />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-sm text-muted-foreground"
                />
                {proofFile ? (
                  <p className="text-xs text-primary">
                    منسلک: {proofFile.name}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>

        <aside className="rounded-[24px] border border-border bg-card p-6">
          <h2 className="font-poetry mb-4 text-2xl text-foreground">
            {lang === "ur" ? "آپ کا آرڈر" : "Your order"}
          </h2>
          <div className="space-y-2 border-b border-border pb-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {lang === "ur" ? "کتابیں" : "Subtotal"}
              </span>
              <span>{formatPKR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {lang === "ur" ? "ترسیل" : "Shipping"}
              </span>
              <span>{formatPKR(shipping)}</span>
            </div>
          </div>
          <div className="my-4 flex items-center justify-between text-lg font-bold">
            <span className="font-poetry">
              {lang === "ur" ? "کل رقم" : "Total"}
            </span>
            <span className="text-primary">{formatPKR(total)}</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="font-poetry min-h-12 w-full rounded-[16px] bg-primary px-6 py-3 text-base text-primary-foreground hover:opacity-90 disabled:opacity-60"
          >
            {submitting
              ? lang === "ur"
                ? "آرڈر محفوظ ہو رہا ہے..."
                : "Placing order..."
              : lang === "ur"
              ? "آرڈر کی تصدیق کریں"
              : "Confirm order"}
          </button>
        </aside>
      </form>
    </main>
  );
}
