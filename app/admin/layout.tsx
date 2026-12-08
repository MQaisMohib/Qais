import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "منتظم پینل",
  description: "قیس انتظامیہ، منظوریاں، آرڈرز اور آڈٹ لاگ۔",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
