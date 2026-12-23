"use client";

import { useMemo } from "react";
import type { Adapter } from "@solana/wallet-adapter-base";
import { ECLIPSE_RPC, ECLIPSE_GENESIS_HASH } from "../eclipse/constants";

/**
 * Empty adapter list → Wallet Standard auto-detects installed wallets
 * (Backpack, OKX, Bitget, Phantom, Solflare, etc.) without pulling WalletConnect/pino.
 */
export function useEclipseWallets(): Adapter[] {
  return useMemo(() => [], []);
}

export const ECLIPSE_ENDPOINT = ECLIPSE_RPC;

export async function ensureEclipseNetwork(walletName: string | null | undefined) {
  if (typeof window === "undefined" || !walletName) return;
  const name = walletName.toLowerCase();

  try {
    if (name.includes("backpack")) {
      const bp = (window as any).backpack;
      if (bp?.connect) {
        try {
          await bp.connect({ chainGenesisHash: ECLIPSE_GENESIS_HASH });
        } catch {}
      }
    }
    if (name.includes("okx")) {
      const okx = (window as any).okxwallet;
      if (okx?.svm?.changeNetwork) {
        try {
          await okx.svm.changeNetwork({ genesisHash: ECLIPSE_GENESIS_HASH });
        } catch {}
      } else if (okx?.solana?.changeNetwork) {
        try {
          await okx.solana.changeNetwork({ genesisHash: ECLIPSE_GENESIS_HASH });
        } catch {}
      }
    }
    if (name.includes("bitget") || name.includes("bitkeep")) {
      const bg =
        (window as any).bitkeep?.solana || (window as any).bitget?.solana;
      if (bg?.changeNetwork) {
        try {
          await bg.changeNetwork({ genesisHash: ECLIPSE_GENESIS_HASH });
        } catch {}
      }
    }
  } catch (e) {
    console.warn("[Eclipse] network switch helper:", e);
  }
}
