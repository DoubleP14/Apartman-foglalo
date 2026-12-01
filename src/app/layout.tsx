import type { Metadata } from "next";
import { Alegreya, Alegreya_Sans } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const alegreya = Alegreya({
  variable: "--font-alegreya",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "700"],
});

const alegreyaSans = Alegreya_Sans({
  variable: "--font-alegreya-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Fritz Apartments – Haus Bergblick, Hermagor",
    template: "%s | Fritz Apartments",
  },
  description:
    "Családias apartmanok hegyi kilátással Hermagorban, a Gail-völgyben. Foglalj közvetlenül a szállásadótól.",
  icons: { icon: "/kepek/logo.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="hu"
      className={`${alegreya.variable} ${alegreyaSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
