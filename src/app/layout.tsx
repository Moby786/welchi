import type { Metadata, Viewport } from "next";
import { Comfortaa, Manrope } from "next/font/google";
import "./globals.css";
import { WelchiProvider } from "@/components/providers/WelchiProvider";
import { SiteChrome } from "@/components/layout/SiteChrome";

const comfortaa = Comfortaa({
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-comfortaa",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "welchi | Персональная платформа благополучия",
  description:
    "Растяжка, пилатес, ИИ-сканер питания, осознанность, трекер восстановления и персональный ИИ-коуч в одном пространстве.",
  manifest: "/manifest.json",
  other: {
    google: "notranslate",
  },
};

export const viewport: Viewport = {
  themeColor: "#2C1F1A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      translate="no"
      className={`notranslate ${comfortaa.variable} ${manrope.variable}`}
    >
      <body translate="no" className="notranslate antialiased selection:bg-[#E7B6B3] selection:text-[#2C1F1A]">
        <WelchiProvider>
          <SiteChrome>{children}</SiteChrome>
        </WelchiProvider>
      </body>
    </html>
  );
}
