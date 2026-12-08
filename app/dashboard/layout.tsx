import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "شاعر کی میز",
  description: "کلام شائع کریں، کتابیں فروخت کریں اور آمدنی دیکھیں۔",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
