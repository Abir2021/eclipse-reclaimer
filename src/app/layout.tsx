import type { Metadata } from "next";
import "./globals.css";
import { WalletProvider } from "@/components/wallet/WalletProvider";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "Eclipse Reclaimer — Recover. Reclaim. Exit.",
  description:
    "Recover eligible account deposits, clean unwanted assets and prepare your wallet for the Eclipse Mainnet shutdown.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg antialiased">
        <WalletProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 pb-20 pt-6">{children}</main>
        </WalletProvider>
      </body>
    </html>
  );
}
