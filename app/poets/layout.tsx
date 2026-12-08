import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "اہلِ سخن — شعرا",
  description: "قیس کے تمام شعرا اور ان کا منتخب کلام دیکھیں۔",
};

export default function PoetsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
