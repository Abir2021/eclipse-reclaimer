import { PublicKey } from "@solana/web3.js";

export const ECLIPSE_RPC = process.env.NEXT_PUBLIC_ECLIPSE_RPC || "https://mainnetbeta-rpc.eclipse.xyz";
export const ECLIPSE_RPC_FALLBACK = "https://eclipse.helius-rpc.com";
export const ECLIPSE_GENESIS_HASH = "EAQLJCV2mh23BsK2P9oYpV5CHVLDNHTxYss3URrNmg3s";

export const TOKEN_PROGRAM_ID = new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA");
export const TOKEN_2022_PROGRAM_ID = new PublicKey("TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb");

export const EXPLORERS = {
  eclipsescan: "https://eclipsescan.xyz",
  explorer: "https://explorer.eclipse.xyz",
} as const;

export const SHUTDOWN = {
  depositsClose: "2027-01-15T12:00:00Z",
  lastWithdrawStart: "2027-02-15T12:00:00Z",
  lastClaim: "2027-02-28T12:00:00Z",
  mainnetHalt: "2027-03-31T12:00:00Z",
} as const;

export const OFFICIAL_LINKS = {
  reclaim: "https://app.eclipse.xyz/reclaim",
  bridge: "https://app.eclipse.xyz/bridge",
  bridgeInstant: "https://app.eclipse.xyz/bridge?target=instant",
  nexus: "https://www.usenexus.org/",
  relay: "https://relay.link/bridge",
  orcaClose: "https://close-position.orca.so/",
  docs: "https://docs.eclipse.xyz/",
} as const;

export const TIP_ADDRESS = "BaH7WoMVZjqeYj1FqvmufpdKd4XH8At2f6ejPiqZJdsf";
