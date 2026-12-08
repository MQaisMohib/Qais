import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "شرائط و ضوابط",
  description: "قیس پلیٹ فارم کے استعمال، شاعری کی اشاعت اور کتابوں کی خرید و فروخت کے شرائط و ضوابط۔",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-5 py-12">
      <h1 className="font-poetry text-4xl text-foreground">شرائط و ضوابط</h1>
      <section className="space-y-4 rounded-[24px] border border-border bg-card p-6 text-base leading-relaxed text-muted-foreground">
        <p>
          قیس (Qais) اردو شاعری اور کتب خانہ کے استعمال سے آپ درج ذیل شرائط سے اتفاق کرتے ہیں:
        </p>
        <h2 className="font-poetry text-2xl text-foreground">۱۔ تخلیقی حقوق</h2>
        <p>
          شاعر اس بات کا ذمہ دار ہے کہ شائع کردہ کلام اور کتابیں اس کی اپنی اصل تخلیق ہیں یا اسے اشاعت کا قانونی حق حاصل ہے۔
        </p>
        <h2 className="font-poetry text-2xl text-foreground">۲۔ کتابوں کی فروخت اور کمیشن</h2>
        <p>
          تیسرے فریق کے شعرا کی کتابوں کی فروخت پر پلیٹ فارم ۱۰٪ (یا منتظم کی مقرر کردہ شرح) کمیشن رکھتا ہے۔ باقی رقم آرڈر کی تصدیق کے بعد شاعر کے کھاتے میں شامل ہو جاتی ہے۔
        </p>
        <h2 className="font-poetry text-2xl text-foreground">۳۔ آرڈرز اور ادائیگی</h2>
        <p>
          وصولی پر نقد (COD) اور دستی بینک/والٹ ٹرانسفر (JazzCash / Easypaisa) کی تصدیق منتظم کے ذریعے کی جاتی ہے۔
        </p>
      </section>
    </main>
  );
}
