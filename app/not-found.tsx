import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-5 py-16 text-center">
      <span className="font-poetry text-5xl font-bold text-primary">قیس</span>
      <h1 className="font-poetry text-3xl text-foreground">
        صفحہ نہیں ملا (۴۰۴)
      </h1>
      <p className="text-base text-muted-foreground">
        معذرت! آپ جس صفحے کی تلاش میں ہیں وہ موجود نہیں یا منتقل ہو چکا ہے۔
      </p>
      <Link
        href="/"
        className="font-poetry mt-2 inline-flex min-h-11 items-center rounded-[16px] bg-primary px-6 py-2.5 text-base text-primary-foreground hover:opacity-90"
      >
        سرورق پر واپس جائیں ←
      </Link>
    </main>
  );
}
