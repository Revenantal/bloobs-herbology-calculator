import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getDataLastUpdatedLabel, getGameVersionLabel } from "@/lib/gameVersion";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const versionLabel = getGameVersionLabel();
const lastUpdatedLabel = getDataLastUpdatedLabel();

export const metadata: Metadata = {
  title: "Herboloy Calculator",
  description:
    "Herboloy Calculator for Bloobs Adventure Idle – plan Herbology potion crafting, ingredients, and XP with a visual crafting graph.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main className="flex-1 pt-16">{children}</main>
          <SiteFooter
            versionLabel={versionLabel}
            lastUpdatedLabel={lastUpdatedLabel}
          />
        </div>
      </body>
    </html>
  );
}
