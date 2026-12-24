"use client";

import { useCallback, useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Transaction } from "@solana/web3.js";
import { AlertTriangle, Flame, RefreshCw } from "lucide-react";
import { scanWalletTokenAccounts } from "@/lib/scanner/token-accounts";
import { buildBurnAndCloseInstructions } from "@/lib/recovery/burn-and-close";
import { batchInstructions, simulateAndSend } from "@/lib/recovery/close-empty";
import { ScannedAccount, TxResult } from "@/types";
import { formatEth, shortenAddress } from "@/lib/utils";
import { ensureEclipseNetwork } from "@/lib/wallet/adapters";

export default function BurnPage() {
  const { connection } = useConnection();
  const { publicKey, connected, signTransaction, wallet } = useWallet();
  const [accounts, setAccounts] = useState<ScannedAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [txing, setTxing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [results, setResults] = useState<TxResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    setError(null);
    setResults([]);
    setConfirmed(false);
    try {
      await ensureEclipseNetwork(wallet?.adapter?.name);
      const all = await scanWalletTokenAccounts(publicKey);
      const burnable = all.filter((a) => a.status === "requires-burn");
      setAccounts(burnable.map((a) => ({ ...a, selected: false })));
      if (burnable.length === 0 && all.length > 0) {
        setError(
          `Found ${all.length} account(s) but none need burn (they may already be empty — use Reclaim).`
        );
      }
    } catch (e: any) {
      console.error(e);
      setError(e?.message || "Failed to load accounts from Eclipse RPC");
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  }, [publicKey, wallet]);

  useEffect(() => {
    if (connected && publicKey) {
      load();
    } else {
      setAccounts([]);
    }
  }, [connected, publicKey, load]);

  const selected = accounts.filter((a) => a.selected);
  const estimated = selected.reduce((s, a) => s + a.estimatedRefundLamports, 0);

  const toggle = (pubkey: string) => {
    setAccounts((prev) =>
      prev.map((a) =>
        a.pubkey === pubkey ? { ...a, selected: !a.selected } : a
      )
    );
    setConfirmed(false);
  };

  const selectAll = (val: boolean) => {
    setAccounts((prev) => prev.map((a) => ({ ...a, selected: val })));
    setConfirmed(false);
  };

  const execute = async () => {
    if (!publicKey || !signTransaction || selected.length === 0 || !confirmed)
      return;
    setTxing(true);
    setResults([]);
    setError(null);

    try {
      const allIxs = selected.flatMap((a) =>
        buildBurnAndCloseInstructions(a, publicKey)
      );
      // 1 burn + 1 close per NFT → max 3 NFTs per tx keeps size safe
      const batches = batchInstructions(allIxs, 6);
      const allResults: TxResult[] = [];

      for (const batch of batches) {
        const tx = new Transaction().add(...batch);
        tx.feePayer = publicKey;
        const res = await simulateAndSend(connection, tx, signTransaction);
        allResults.push(res);
        if (!res.success) break;
      }
      setResults(allResults);
      if (allResults.every((r) => r.success)) {
        await load();
      }
    } catch (e: any) {
      setError(e?.message || "Transaction failed");
    } finally {
      setTxing(false);
    }
  };

  if (!connected) {
    return (
      <div className="py-24 text-center text-muted">
        Connect wallet to burn unwanted tokens and reclaim rent.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Burn Tokens & Close</h1>
          <p className="text-sm text-muted">
            Destroy unwanted tokens / NFTs, close the account, recover locked ETH rent.
            Token-2022 NFTs often hold ~0.00002 ETH each (not 0.002).
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm hover:border-accent/40"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Rescan
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
        <AlertTriangle className="mt-0.5 shrink-0" size={18} />
        <div>
          <p className="font-medium">Burning is permanent</p>
          <p className="mt-1 opacity-90">
            Selected tokens are destroyed forever. Recovered rent = exact lamports
            locked in each account (shown per row).
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4">
        <div>
          <p className="text-sm text-muted">Burnable found · Selected rent</p>
          <p className="text-xl font-bold text-accent">
            {loading ? "…" : accounts.length} total · {selected.length} selected · ~
            {formatEth(estimated)} ETH
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => selectAll(true)}
            disabled={accounts.length === 0}
            className="rounded-lg border border-border px-3 py-1.5 text-sm disabled:opacity-40"
          >
            Select all
          </button>
          <button
            onClick={() => selectAll(false)}
            className="rounded-lg border border-border px-3 py-1.5 text-sm"
          >
            Clear
          </button>
        </div>
      </div>

      {selected.length > 0 && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-4 text-sm">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-1 accent-amber-500"
          />
          <span>
            I understand these {selected.length} asset(s) will be permanently burned
            and accounts closed. Rent goes to my wallet.
          </span>
        </label>
      )}

      <button
        onClick={execute}
        disabled={txing || selected.length === 0 || !confirmed}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 font-semibold text-bg disabled:opacity-40 sm:w-auto sm:px-8"
      >
        <Flame size={18} />
        {txing
          ? "Signing…"
          : `Burn & Close ${selected.length || ""}`.trim()}
      </button>

      <div className="overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-card text-muted">
            <tr>
              <th className="w-10 px-3 py-2"></th>
              <th className="px-3 py-2">Name / Mint</th>
              <th className="px-3 py-2">Type</th>
              <th className="px-3 py-2">Qty</th>
              <th className="px-3 py-2">Rent back</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted">
                  Scanning Eclipse Mainnet…
                </td>
              </tr>
            )}
            {!loading && accounts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted">
                  No burnable tokens found. Tap Rescan or check Dashboard.
                </td>
              </tr>
            )}
            {accounts.map((a) => (
              <tr key={a.pubkey} className="border-t border-border">
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    checked={!!a.selected}
                    onChange={() => toggle(a.pubkey)}
                    className="accent-amber-500"
                  />
                </td>
                <td className="px-3 py-2">
                  <div className="font-medium text-white">{a.name || "NFT"}</div>
                  <div className="font-mono text-[11px] text-muted">
                    mint {shortenAddress(a.mint, 6)}
                  </div>
                  <div className="font-mono text-[11px] text-muted/70">
                    acct {shortenAddress(a.pubkey, 6)}
                  </div>
                </td>
                <td className="px-3 py-2">
                  {a.accountType === "nft" ? "NFT" : "Token"}
                </td>
                <td className="px-3 py-2">{a.uiBalance}</td>
                <td className="px-3 py-2 font-medium text-accent">
                  ~{formatEth(a.estimatedRefundLamports)} ETH
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {results.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">Results</h3>
          {results.map((r, i) => (
            <div
              key={i}
              className={`rounded-lg border px-4 py-3 text-sm ${
                r.success
                  ? "border-green-500/30 bg-green-500/10 text-green-300"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              }`}
            >
              {r.success ? (
                <>
                  Success ·{" "}
                  <a
                    href={r.explorerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    {shortenAddress(r.signature, 8)}
                  </a>
                </>
              ) : (
                <>Failed: {r.error}</>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
