"use client";

import React, { useCallback, useMemo } from "react";
import {
  ConnectionProvider,
  WalletProvider as SolanaWalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { useEclipseWallets, ECLIPSE_ENDPOINT } from "@/lib/wallet/adapters";

import "@solana/wallet-adapter-react-ui/styles.css";

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const wallets = useEclipseWallets();

  const onError = useCallback((error: any) => {
    console.error("[Wallet]", error?.name, error?.message || error);
  }, []);

  return (
    <ConnectionProvider endpoint={ECLIPSE_ENDPOINT}>
      <SolanaWalletProvider
        wallets={wallets}
        autoConnect={false}
        onError={onError}
        localStorageKey="eclipse-reclaimer-wallet"
      >
        <WalletModalProvider>{children}</WalletModalProvider>
      </SolanaWalletProvider>
    </ConnectionProvider>
  );
}
