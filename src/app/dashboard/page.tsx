"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import Link from "next/link";
import { Wallet } from "lucide-react";

export default function DashboardPage() {
  const { connected, publicKey } = useWallet();

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
        <Wallet size={48} className="text-muted" />
        <h2 className="text-xl font-semibold">Connect your Eclipse wallet</h2>
        <p className="text-muted">Use Backpack, OKX Wallet or Bitget Wallet on Eclipse Mainnet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted font-mono">{publicKey?.toBase58().slice(0, 8)}…{publicKey?.toBase58().slice(-6)}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Reclaim Empty Accounts", href: "/reclaim" },
          { label: "Burn Unwanted Tokens", href: "/burn" },
          { label: "LP Positions", href: "/positions" },
          { label: "Exit Eclipse", href: "/exit" },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="rounded-2xl border border-border bg-card p-5 transition hover:border-accent/40">
            <p className="font-semibold text-accent">{c.label}</p>
          </Link>
        ))}
      </div>
      <p className="text-sm text-muted">Full scanner & batch close will load token accounts from Eclipse RPC when you open Reclaim.</p>
    </div>
  );
}
