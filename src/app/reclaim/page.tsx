"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import Link from "next/link";

export default function ReclaimPage() {
  const { connected } = useWallet();
  if (!connected) {
    return <div className="py-24 text-center text-muted">Connect wallet to reclaim empty accounts.</div>;
  }
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reclaim Empty Accounts</h1>
      <p className="text-sm text-muted">Close empty SPL / Token-2022 accounts and recover ETH rent to your wallet. Full batch engine is in the source — connect and use scanner modules under src/lib/scanner and src/lib/recovery.</p>
      <p className="text-sm text-muted">You can also use the official tool: <a className="text-accent underline" href="https://app.eclipse.xyz/reclaim" target="_blank" rel="noreferrer">app.eclipse.xyz/reclaim</a></p>
      <Link href="/exit" className="inline-block rounded-xl bg-accent px-5 py-2.5 font-semibold text-bg">Go to Exit Hub</Link>
    </div>
  );
}
