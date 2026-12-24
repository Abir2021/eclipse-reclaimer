"use client";

import { useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  PublicKey,
  SystemProgram,
  Transaction,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import { TIP_ADDRESS } from "@/lib/eclipse/constants";
import { Heart, Copy, Check, ExternalLink } from "lucide-react";

export default function SupportPage() {
  const { connection } = useConnection();
  const { publicKey, connected, sendTransaction } = useWallet();
  const [amount, setAmount] = useState("0.01");
  const [status, setStatus] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(TIP_ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sendTip = async () => {
    if (!publicKey || !sendTransaction) return;
    setSending(true);
    setStatus(null);
    try {
      const lamports = Math.floor(parseFloat(amount) * LAMPORTS_PER_SOL);
      if (!lamports || lamports <= 0) throw new Error("Invalid amount");
      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(TIP_ADDRESS),
          lamports,
        })
      );
      const sig = await sendTransaction(tx, connection);
      await connection.confirmTransaction(sig, "confirmed");
      setStatus(`Thank you! Tx: ${sig.slice(0, 16)}…`);
    } catch (e: any) {
      setStatus(e?.message || "Failed");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
          <Heart size={28} />
        </div>
        <h1 className="text-2xl font-bold">Support the Developer</h1>
        <p className="mt-2 text-sm text-muted">
          Built by{" "}
          <a
            href="https://x.com/DabidWm"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-accent hover:underline"
          >
            @DabidWm
          </a>
          . If this tool helped you recover funds, a small voluntary tip is appreciated.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div>
          <p className="mb-1 text-xs text-muted">Tip address (Eclipse / ETH on SVM)</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg bg-bg px-3 py-2 text-xs">
              {TIP_ADDRESS}
            </code>
            <button
              onClick={copy}
              className="rounded-lg border border-border p-2 hover:border-accent/40"
              title="Copy address"
            >
              {copied ? (
                <Check size={16} className="text-green-400" />
              ) : (
                <Copy size={16} />
              )}
            </button>
          </div>
        </div>

        {connected ? (
          <>
            <div>
              <label className="text-xs text-muted">Tip amount (ETH)</label>
              <input
                type="number"
                min="0.001"
                step="0.001"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
            <button
              onClick={sendTip}
              disabled={sending}
              className="w-full rounded-xl bg-accent py-3 font-semibold text-bg disabled:opacity-50"
            >
              {sending ? "Sending…" : "Send Voluntary Tip"}
            </button>
          </>
        ) : (
          <p className="text-center text-sm text-muted">
            Connect wallet to tip in one click, or copy the address and send later.
          </p>
        )}

        {status && (
          <p className="text-center text-sm text-accent">{status}</p>
        )}
      </div>

      <a
        href="https://x.com/DabidWm"
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 text-sm text-muted hover:text-accent"
      >
        Follow updates on X · @DabidWm
        <ExternalLink size={14} />
      </a>
    </div>
  );
}
