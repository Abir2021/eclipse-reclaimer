"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { AlertTriangle } from "lucide-react";

export default function BurnPage() {
  const { connected } = useWallet();
  if (!connected) {
    return <div className="py-24 text-center text-muted">Connect wallet to manage non-empty token accounts.</div>;
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Burn Tokens & Close</h1>
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
        <AlertTriangle className="mt-0.5 shrink-0" size={18} />
        <p>Burning is irreversible. Only burn tokens you are certain you want to destroy. Never automatic.</p>
      </div>
      <p className="text-sm text-muted">Burn + close instructions are implemented in <code className="text-accent">src/lib/recovery/burn-and-close.ts</code>. Wire them to the scanner list for full UI.</p>
    </div>
  );
}
