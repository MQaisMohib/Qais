import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-8 flex w-full max-w-2xl items-center justify-between border-b border-border pb-4">
        <span className="font-poetry text-3xl font-bold text-primary">قیس</span>
        <ThemeToggle />
      </div>

      <article className="w-full max-w-2xl rounded-2xl border border-border bg-card px-6 py-10 shadow-sm">
        <p className="mb-4 text-sm text-muted-foreground">
          مرحلہ 0 مکمل — RTL لے آؤٹ، اردو فونٹس اور شب موڈ فعال ہیں
        </p>

        <h1 className="font-poetry mb-6 text-3xl text-foreground sm:text-4xl">
          دلِ ناداں تجھے ہوا کیا ہے
          <br />
          آخر اس درد کی دوا کیا ہے
        </h1>

        <div aria-hidden="true" className="my-6 text-lg text-primary">
          ◇
        </div>

        <p className="text-base text-muted-foreground">
          اگلے مرحلے میں ہم فگما ڈیزائن کے مطابق تمام صفحات اور اجزاء تیار کریں گے۔
        </p>
      </article>
    </main>
  );
}
