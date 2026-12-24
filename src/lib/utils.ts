import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortenAddress(addr: string, chars = 4) {
  if (!addr) return "";
  return `${addr.slice(0, chars)}…${addr.slice(-chars)}`;
}

/** Format lamports as ETH with enough decimals for small Token-2022 rents */
export function formatEth(lamports: number | bigint, maxDecimals = 9) {
  const n = Number(lamports) / 1e9;
  if (n === 0) return "0";
  if (n >= 0.001) return n.toFixed(6);
  // show more precision for tiny rents (~0.00002 ETH)
  return n.toFixed(Math.min(maxDecimals, 8));
}
