import type { Metadata } from "next";
import { Baloo_Chettan_2, Figtree } from "next/font/google";
import { Toaster } from "sonner";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
});

const heading = Baloo_Chettan_2({
  subsets: ["latin"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Aurelle Juices", template: "%s · Aurelle Juices" },
  description: "Fruit and vegetable juices in 250 ml bottles, delivered across India.",
  openGraph: { type: "website", siteName: "Aurelle Juices", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
        <Toaster position="top-center" toastOptions={{ style: { background: "#16241b", color: "#ffffff", border: "none", borderRadius: 8 } }} />
      </body>
    </html>
  );
}
