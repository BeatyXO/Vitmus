import type { Metadata } from "next";
import { Shantell_Sans, Comic_Neue } from "next/font/google";
import "./globals.css";
import { WalletProvider } from "@/lib/wallet";
import { Navbar } from "@/components/navbar";

const shantell = Shantell_Sans({
  subsets: ["latin"],
  variable: "--font-shantell",
});

const comic = Comic_Neue({
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  variable: "--font-comic",
});

export const metadata: Metadata = {
  title: "Vitmus — Decentralized Truth Verification",
  description:
    "Vitmus Protocol transforms public announcements into transparent, evidence-backed credibility assessments using GenLayer consensus.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${shantell.variable} ${comic.variable} antialiased`}>
        <WalletProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
          <footer className="border-t border-noir-700 py-6 text-center text-xs text-noir-200">
            Vitmus Protocol — Decentralized Truth Verification and Claim Consensus ·
            Powered by GenLayer Intelligent Contracts on StudioNet
          </footer>
        </WalletProvider>
      </body>
    </html>
  );
}
