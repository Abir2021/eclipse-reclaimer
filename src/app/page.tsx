"use client";

import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { ArrowRight, Shield, Zap, AlertTriangle } from "lucide-react";

export default function HomePage() {
  const { connected } = useWallet();

  return (
    <div className="space-y-16 pt-10">
      <section className="text-center">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-sm text-accent">
          <AlertTriangle size={14} />
          Eclipse Mainnet wind-down — act before deadlines
        </div>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Don&apos;t Leave Your<br />
          <span className="text-accent">Eclipse Funds</span> Behind.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
          Recover eligible account deposits, clean unwanted assets and prepare your wallet for the Eclipse shutdown.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {connected ? (
            <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-semibold text-bg transition hover:bg-accent-hover">
              Open Dashboard <ArrowRight size={18} />
            </Link>
          ) : (
            <WalletMultiButton style={{ background: "#f59e0b", color: "#0b0f19", fontWeight: 600, borderRadius: 12, height: 48, fontSize: 16, padding: "0 24px" }} />
          )}
          <Link href="/exit" className="inline-flex items-center gap-2 rounded-xl border border-border px-6 py-3 font-medium text-muted transition hover:border-accent/40 hover:text-white">
            Exit Hub
          </Link>
        </div>
      </section>
      <section className="grid gap-6 sm:grid-cols-3">
        {[
          { icon: <Zap className="text-accent" size={24} />, title: "Empty Account Recovery", desc: "Close empty SPL & Token-2022 accounts and reclaim ETH rent." },
          { icon: <Shield className="text-accent" size={24} />, title: "Explicit Burn & Close", desc: "Optionally burn unwanted tokens — never automatic. Full control." },
          { icon: <AlertTriangle className="text-accent" size={24} />, title: "Exit Hub", desc: "Official bridge, Relay, Nexus and all shutdown deadlines." },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-4">{f.icon}</div>
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted">{f.desc}</p>
          </div>
        ))}
      </section>
      <section className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted">
        <p>This tool never asks for seed phrases. All transactions are built in your browser and signed only by your wallet. Recovered funds always go to the connected address.</p>
      </section>
    </div>
  );
}
