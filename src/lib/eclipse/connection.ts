import { Connection, Commitment } from "@solana/web3.js";
import { ECLIPSE_RPC, ECLIPSE_RPC_FALLBACK } from "./constants";

let primary: Connection | null = null;
let fallback: Connection | null = null;

export function getConnection(commitment: Commitment = "confirmed"): Connection {
  if (!primary) {
    primary = new Connection(ECLIPSE_RPC, {
      commitment,
      confirmTransactionInitialTimeout: 60_000,
    });
  }
  return primary;
}

export function getFallbackConnection(commitment: Commitment = "confirmed"): Connection {
  if (!fallback) {
    fallback = new Connection(ECLIPSE_RPC_FALLBACK, {
      commitment,
      confirmTransactionInitialTimeout: 60_000,
    });
  }
  return fallback;
}

export async function withRpcFallback<T>(
  fn: (conn: Connection) => Promise<T>
): Promise<T> {
  try {
    return await fn(getConnection());
  } catch (err: any) {
    const msg = String(err?.message || err).toLowerCase();
    if (
      msg.includes("429") ||
      msg.includes("rate") ||
      msg.includes("timeout") ||
      msg.includes("fetch") ||
      msg.includes("network")
    ) {
      console.warn("[Eclipse] Primary RPC failed, switching to fallback");
      return await fn(getFallbackConnection());
    }
    throw err;
  }
}
