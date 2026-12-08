import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "کتاب گھر",
  description: "اردو شاعری کی منتخب کتابیں، براہِ راست اہلِ قلم سے خریدیں۔",
};

export default function MarketLayout({ children }: { children: React.ReactNode }) {
  return children;
}
