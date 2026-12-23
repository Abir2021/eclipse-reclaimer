import { PublicKey, ParsedAccountData } from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
} from "../eclipse/constants";
import { ScannedAccount, AccountType, RecoveryStatus } from "@/types";
import { withRpcFallback } from "../eclipse/connection";

const RENT_PER_TOKEN_ACCOUNT = 2039280;

function classify(
  amount: bigint,
  decimals: number,
  isFrozen: boolean,
  program: "spl" | "token-2022"
): { accountType: AccountType; status: RecoveryStatus; reason?: string } {
  if (isFrozen) {
    return {
      accountType: amount === BigInt(0) ? "empty-spl" : "token-with-balance",
      status: "frozen",
      reason: "Account is frozen. Cannot close or burn.",
    };
  }
  if (amount === BigInt(0)) {
    return {
      accountType: program === "token-2022" ? "empty-token2022" : "empty-spl",
      status: "eligible",
    };
  }
  if (decimals === 0 && amount <= BigInt(10)) {
    return {
      accountType: "nft",
      status: "requires-burn",
      reason: "NFT-like token. Burn required before close.",
    };
  }
  return {
    accountType: "token-with-balance",
    status: "requires-burn",
    reason:
      "Non-zero balance. Select Burn & Close only if you want to destroy the tokens.",
  };
}

export async function scanWalletTokenAccounts(
  owner: PublicKey
): Promise<ScannedAccount[]> {
  const results: ScannedAccount[] = [];

  const fetchForProgram = async (
    programId: PublicKey,
    program: "spl" | "token-2022"
  ) => {
    const accounts = await withRpcFallback((conn) =>
      conn.getParsedTokenAccountsByOwner(owner, { programId })
    );

    for (const { pubkey, account } of accounts.value) {
      const data = account.data as ParsedAccountData;
      const info = data.parsed?.info;
      if (!info) continue;

      const tokenAmount = info.tokenAmount;
      const amount = BigInt(tokenAmount.amount || "0");
      const decimals = Number(tokenAmount.decimals || 0);
      const uiBalance = Number(tokenAmount.uiAmount || 0);
      const mint = info.mint as string;
      const isFrozen = Boolean(info.state === "frozen");
      const isNative = Boolean(info.isNative);

      const { accountType, status, reason } = classify(
        amount,
        decimals,
        isFrozen,
        program
      );

      const estimatedRefundLamports =
        status === "eligible" || status === "requires-burn"
          ? RENT_PER_TOKEN_ACCOUNT
          : 0;

      results.push({
        pubkey: pubkey.toBase58(),
        mint,
        owner: owner.toBase58(),
        tokenProgram: program,
        balance: amount.toString(),
        decimals,
        uiBalance,
        isNative,
        isFrozen,
        accountType,
        status,
        estimatedRefundLamports,
        estimatedRefundEth: estimatedRefundLamports / 1e9,
        reason,
        selected: status === "eligible",
      });
    }
  };

  await Promise.all([
    fetchForProgram(TOKEN_PROGRAM_ID, "spl"),
    fetchForProgram(TOKEN_2022_PROGRAM_ID, "token-2022"),
  ]);

  const order: Record<string, number> = {
    eligible: 0,
    "requires-burn": 1,
    frozen: 2,
    unsupported: 3,
    "already-closed": 4,
  };
  results.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
  return results;
}

export function summarize(accounts: ScannedAccount[]) {
  const empty = accounts.filter((a) => a.status === "eligible");
  const nonEmpty = accounts.filter((a) => a.status === "requires-burn");
  const nfts = accounts.filter((a) => a.accountType === "nft");
  const totalLamports = accounts
    .filter((a) => a.selected)
    .reduce((s, a) => s + a.estimatedRefundLamports, 0);

  return {
    totalAccounts: accounts.length,
    emptyCount: empty.length,
    nonEmptyCount: nonEmpty.length,
    nftCount: nfts.length,
    protocolCount: 0,
    estimatedTotalEth: totalLamports / 1e9,
    estimatedTotalLamports: totalLamports,
  };
}
