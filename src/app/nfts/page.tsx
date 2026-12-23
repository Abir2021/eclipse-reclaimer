"use client";
import Link from "next/link";
export default function NftsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">NFT Cleanup</h1>
      <p className="text-sm text-muted">NFT-like accounts appear under Burn. Compressed NFTs usually do not hold classic rent deposits.</p>
      <Link href="/burn" className="inline-block rounded-xl bg-accent px-5 py-2.5 font-semibold text-bg">Go to Burn Tokens</Link>
    </div>
  );
}
