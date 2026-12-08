import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "آپ کی ٹوکری",
  description: "قیس کتاب گھر میں منتخب کی گئی کتابیں۔",
};

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
