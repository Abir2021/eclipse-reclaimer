"use client";

import Link from "next/link";
import { Flame } from "lucide-react";

export default function NftsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">NFT Cleanup</h1>
        <p className="text-sm text-muted">
          NFT-like accounts (0 decimals, small supply) hold rent just like empty
          token accounts. Burn them to close the account and reclaim ETH.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <p className="text-sm text-muted">
          Open <strong className="text-white">Burn Tokens</strong> to see every
          NFT-like asset with a name label, select the ones you do not want, confirm,
          then burn & close in batches.
        </p>
        <Link
          href="/burn"
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 font-semibold text-bg"
        >
          <Flame size={18} /> Go to Burn Tokens
        </Link>
      </div>

      <p className="text-xs text-muted">
        Compressed NFTs usually do not hold classic rent deposits and may not appear
        here.
      </p>
    </div>
  );
}
