import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "داخل ہوں",
  description: "اپنے قیس اکاؤنٹ میں لاگ ان کریں۔",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
