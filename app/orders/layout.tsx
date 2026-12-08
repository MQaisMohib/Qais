import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "آرڈر ٹریکنگ",
  description: "اپنے کتاب کے آرڈر کی موجودہ صورتحال دیکھیں۔",
};

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
