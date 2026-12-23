"use client";

import { useCallback, useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Transaction } from "@solana/web3.js";
import {
  scanWalletTokenAccounts,
  summarize,
} from "@/lib/scanner/token-accounts";
import {
  buildCloseInstructions,
  batchInstructions,
  simulateAndSend,
} from "@/lib/recovery/close-empty";
import { ScannedAccount, TxResult } from "@/types";
import { formatEth, shortenAddress } from "@/lib/utils";
import { ensureEclipseNetwork } from "@/lib/wallet/adapters";

export default function ReclaimPage() {
  const { connection } = useConnection();
  const { publicKey, connected, signTransaction, wallet } = useWallet();
  const [accounts, setAccounts] = useState<ScannedAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [txing, setTxing] = useState(false);
  const [results, setResults] = useState<TxResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true);
    setError(null);
    try {
      await ensureEclipseNetwork(wallet?.adapter?.name);
      const all = await scanWalletTokenAccounts(publicKey);
      setAccounts(
        all.filter((a) => a.status === "eligible").map((a) => ({ ...a, selected: true }))
      );
    } catch (e: any) {
      setError(e?.message || "Failed to load accounts");
    } finally {
      setLoading(false);
    }
  }, [publicKey, wallet]);

  useEffect(() => {
    if (connected) load();
  }, [connected]); // eslint-disable-line

  const selected = accounts.filter((a) => a.selected);
  const summary = summarize(selected);

  const toggle = (pubkey: string) => {
    setAccounts((prev) =>
      prev.map((a) =>
        a.pubkey === pubkey ? { ...a, selected: !a.selected } : a
      )
    );
  };

  const selectAll = (val: boolean) => {
    setAccounts((prev) => prev.map((a) => ({ ...a, selected: val })));
  };

  const execute = async () => {
    if (!publicKey || !signTransaction || selected.length === 0) return;
    setTxing(true);
    setResults([]);
    setError(null);

    try {
      const ixs = buildCloseInstructions(selected, publicKey);
      const batches = batchInstructions(ixs);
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
        Connect wallet to reclaim empty accounts.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reclaim Empty Accounts</h1>
        <p className="text-sm text-muted">
          Close empty SPL / Token-2022 accounts and recover the ETH rent deposit to your wallet.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4">
        <div>
          <p className="text-sm text-muted">Selected / Estimated recovery</p>
          <p className="text-xl font-bold text-accent">
            {selected.length} accounts · ~{formatEth(summary.estimatedTotalLamports)} ETH
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => selectAll(true)} className="rounded-lg border border-border px-3 py-1.5 text-sm">Select all</button>
          <button onClick={() => selectAll(false)} className="rounded-lg border border-border px-3 py-1.5 text-sm">Clear</button>
          <button
            onClick={execute}
            disabled={txing || selected.length === 0}
            className="rounded-lg bg-accent px-4 py-1.5 text-sm font-semibold text-bg disabled:opacity-50"
          >
            {txing ? "Signing…" : `Close ${selected.length} accounts`}
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-card text-muted">
            <tr>
              <th className="px-4 py-2 w-10"></th>
              <th className="px-4 py-2">Account</th>
              <th className="px-4 py-2">Mint</th>
              <th className="px-4 py-2">Program</th>
              <th className="px-4 py-2">Recoverable</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">Scanning…</td></tr>
            )}
            {!loading && accounts.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">No empty accounts found.</td></tr>
            )}
            {accounts.map((a) => (
              <tr key={a.pubkey} className="border-t border-border">
                <td className="px-4 py-2">
                  <input type="checkbox" checked={!!a.selected} onChange={() => toggle(a.pubkey)} className="accent-amber-500" />
                </td>
                <td className="px-4 py-2 font-mono text-xs">{shortenAddress(a.pubkey, 5)}</td>
                <td className="px-4 py-2 font-mono text-xs">{shortenAddress(a.mint, 5)}</td>
                <td className="px-4 py-2 uppercase">{a.tokenProgram}</td>
                <td className="px-4 py-2 text-accent">~{formatEth(a.estimatedRefundLamports)} ETH</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {results.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">Transaction results</h3>
          {results.map((r, i) => (
            <div key={i} className={`rounded-lg border px-4 py-3 text-sm ${r.success ? "border-green-500/30 bg-green-500/10 text-green-300" : "border-red-500/30 bg-red-500/10 text-red-300"}`}>
              {r.success ? (
                <>
                  Success · <a href={r.explorerUrl} target="_blank" rel="noreferrer" className="underline">{shortenAddress(r.signature, 8)}</a>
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
