import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Noto_Naskh_Arabic,
  Noto_Nastaliq_Urdu,
} from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { QaisProvider } from "@/lib/store/qais-store";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ToastBanner } from "@/components/ui/toast-banner";
import "./globals.css";

const notoNastaliqUrdu = Noto_Nastaliq_Urdu({
  variable: "--font-nastaliq",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  variable: "--font-naskh",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://qais-two.vercel.app"
  ),
  alternates: {
    canonical: "./",
  },
  title: {
    default: "قیس — اردو شاعری اور کتب خانہ",
    template: "%s | قیس",
  },
  description:
    "اردو شاعری، غزل، نظم، رباعی اور مستند شعری کتب کا آن لائن ادبی مرکز۔",
  openGraph: {
    type: "website",
    locale: "ur_PK",
    siteName: "قیس",
    title: "قیس — اردو شاعری اور کتب خانہ",
    description:
      "لفظ سے رشتہ، کتاب سے محبت — اردو شاعری اور کتابوں کا آن لائن مرکز۔",
  },
  twitter: {
    card: "summary_large_image",
    title: "قیس — اردو شاعری اور کتب خانہ",
    description: "اردو شاعری اور کتابوں کا آن لائن ادبی مرکز۔",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ur"
      dir="rtl"
      suppressHydrationWarning
      className={`${notoNastaliqUrdu.variable} ${notoNaskhArabic.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <QaisProvider>
            <SiteHeader />
            <div className="flex-1">{children}</div>
            <SiteFooter />
            <ToastBanner />
          </QaisProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
