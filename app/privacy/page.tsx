import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "رازداری کی پالیسی",
  description: "قیس پر آپ کے ذاتی ڈیٹا، ای میل اور آرڈر کی معلومات کے تحفظ کی پالیسی۔",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-5 py-12">
      <h1 className="font-poetry text-4xl text-foreground">رازداری کی پالیسی</h1>
      <section className="space-y-4 rounded-[24px] border border-border bg-card p-6 text-base leading-relaxed text-muted-foreground">
        <p>
          قیس آپ کی ذاتی معلومات کے تحفظ کو اولین ترجیح دیتا ہے۔
        </p>
        <h2 className="font-poetry text-2xl text-foreground">۱۔ جمع کردہ معلومات</h2>
        <p>
          ہم صرف وہی معلومات محفوظ کرتے ہیں جو اکاؤنٹ بنانے، شاعری محفوظ کرنے، اور کتابوں کی ترسیل کے لیے ضروری ہیں (نام، ای میل، فون نمبر اور ترسیل کا پتہ)۔
        </p>
        <h2 className="font-poetry text-2xl text-foreground">۲۔ ادائیگی کے ثبوت</h2>
        <p>
          JazzCash، Easypaisa یا بینک ٹرانسفر کے اسکرین شاٹس نجی (Private) اسٹوریج میں محفوظ رہتے ہیں اور صرف منتظم تصدیق کے لیے دیکھ سکتا ہے۔
        </p>
        <h2 className="font-poetry text-2xl text-foreground">۳۔ ڈیٹا کا اشتراک</h2>
        <p>
          آپ کا ای میل یا پتہ کسی تیسرے فریق کو فروخت نہیں کیا جاتا۔
        </p>
      </section>
    </main>
  );
}
