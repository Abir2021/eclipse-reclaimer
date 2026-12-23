"use client";

import { useCallback, useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import Link from "next/link";
import { RefreshCw, Wallet } from "lucide-react";
import { scanWalletTokenAccounts, summarize } from "@/lib/scanner/token-accounts";
import { ScannedAccount } from "@/types";
import { formatEth, shortenAddress } from "@/lib/utils";
import { ensureEclipseNetwork } from "@/lib/wallet/adapters";

export default function DashboardPage() {
  const { connection } = useConnection();
  const { publicKey, connected, wallet } = useWallet();
  const [accounts, setAccounts] = useState<ScannedAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [balance, setBalance] = useState<number | null>(null);

  const scan = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    setError(null);
    try {
      await ensureEclipseNetwork(wallet?.adapter?.name);
      const [accs, bal] = await Promise.all([
        scanWalletTokenAccounts(publicKey),
        connection.getBalance(publicKey),
      ]);
      setAccounts(accs);
      setBalance(bal / 1e9);
    } catch (e: any) {
      setError(e?.message || "Scan failed. Try again or switch RPC.");
    } finally {
      setLoading(false);
    }
  }, [publicKey, connection, wallet]);

  useEffect(() => {
    if (connected && publicKey) scan();
  }, [connected, publicKey]); // eslint-disable-line

  const summary = summarize(accounts);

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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted">
            {shortenAddress(publicKey!.toBase58(), 6)} · {balance !== null ? `${balance.toFixed(6)} ETH` : "…"}
          </p>
        </div>
        <button onClick={scan} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:border-accent/40 disabled:opacity-50">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Scan
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Estimated Recoverable", value: `${formatEth(summary.estimatedTotalLamports)} ETH`, href: "/reclaim" },
          { label: "Empty Accounts", value: summary.emptyCount, href: "/reclaim" },
          { label: "Unwanted Tokens", value: summary.nonEmptyCount, href: "/burn" },
          { label: "NFT-like", value: summary.nftCount, href: "/nfts" },
        ].map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl border border-border bg-card p-5 transition hover:border-accent/40">
            <p className="text-sm text-muted">{c.label}</p>
            <p className="mt-1 text-2xl font-bold text-accent">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border">
        <div className="border-b border-border bg-card px-4 py-3 text-sm font-medium">Detected Accounts ({accounts.length})</div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-card/50 text-muted">
              <tr>
                <th className="px-4 py-2">Account</th>
                <th className="px-4 py-2">Type</th>
                <th className="px-4 py-2">Balance</th>
                <th className="px-4 py-2">Recoverable</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {accounts.length === 0 && !loading && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">No token accounts found.</td></tr>
              )}
              {accounts.slice(0, 20).map((a) => (
                <tr key={a.pubkey} className="border-t border-border">
                  <td className="px-4 py-2 font-mono text-xs">{shortenAddress(a.pubkey, 4)}</td>
                  <td className="px-4 py-2 capitalize">{a.accountType.replace("-", " ")}</td>
                  <td className="px-4 py-2">{a.uiBalance}</td>
                  <td className="px-4 py-2 text-accent">{a.estimatedRefundLamports > 0 ? `~${formatEth(a.estimatedRefundLamports)} ETH` : "—"}</td>
                  <td className="px-4 py-2"><span className="text-xs">{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
