export type AccountType =
  | "empty-spl"
  | "empty-token2022"
  | "token-with-balance"
  | "nft"
  | "protocol"
  | "unsupported"
  | "closed";

export type RecoveryStatus =
  | "eligible"
  | "requires-burn"
  | "requires-withdrawal"
  | "unsupported"
  | "already-closed"
  | "frozen"
  | "no-authority";

export interface ScannedAccount {
  pubkey: string;
  mint: string;
  owner: string;
  tokenProgram: "spl" | "token-2022";
  balance: string;
  decimals: number;
  uiBalance: number;
  isNative: boolean;
  isFrozen: boolean;
  accountType: AccountType;
  status: RecoveryStatus;
  estimatedRefundLamports: number;
  estimatedRefundEth: number;
  name?: string;
  symbol?: string;
  image?: string;
  reason?: string;
  selected?: boolean;
}

export interface TxResult {
  signature: string;
  success: boolean;
  recoveredLamports?: number;
  error?: string;
  explorerUrl?: string;
}
