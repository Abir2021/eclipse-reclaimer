import { PublicKey, ParsedAccountData } from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
} from "../eclipse/constants";
import { ScannedAccount, AccountType, RecoveryStatus } from "@/types";
import { withRpcFallback } from "../eclipse/connection";

const FALLBACK_RENT = 2_039_280;

/** Metaplex Token Metadata program (same on Eclipse SVM) */
const METADATA_PROGRAM_ID = new PublicKey(
  "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"
);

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

function defaultLabel(mint: string, accountType: AccountType) {
  const short = `${mint.slice(0, 6)}…${mint.slice(-4)}`;
  if (accountType === "nft") {
    return { name: `NFT ${short}`, symbol: "NFT" };
  }
  return { name: `Token ${short}`, symbol: "TKN" };
}

/** Parse name/symbol from Metaplex metadata account data (borsh-ish layout) */
function parseMetaplexName(data: Uint8Array): { name?: string; symbol?: string } {
  try {
    // key(1) + update_auth(32) + mint(32) + name_len(4) + name + symbol_len(4) + symbol
    if (data.length < 1 + 32 + 32 + 4) return {};
    let offset = 1 + 32 + 32;
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);

    const nameLen = view.getUint32(offset, true);
    offset += 4;
    if (nameLen > 64 || offset + nameLen > data.length) return {};
    const nameBytes = data.slice(offset, offset + nameLen);
    offset += nameLen;

    if (offset + 4 > data.length) {
      return { name: cleanStr(nameBytes) };
    }
    const symbolLen = view.getUint32(offset, true);
    offset += 4;
    if (symbolLen > 16 || offset + symbolLen > data.length) {
      return { name: cleanStr(nameBytes) };
    }
    const symbolBytes = data.slice(offset, offset + symbolLen);

    return {
      name: cleanStr(nameBytes),
      symbol: cleanStr(symbolBytes),
    };
  } catch {
    return {};
  }
}

function cleanStr(bytes: Uint8Array): string {
  let s = new TextDecoder().decode(bytes);
  // strip nulls and non-printable
  s = s.replace(/\0/g, "").replace(/[^\x20-\x7E]/g, "").trim();
  return s;
}

async function fetchMetaplexLabels(
  mints: string[]
): Promise<Map<string, { name: string; symbol: string }>> {
  const out = new Map<string, { name: string; symbol: string }>();
  if (mints.length === 0) return out;

  const pdas: PublicKey[] = [];
  const mintByPda: string[] = [];

  for (const mint of mints) {
    try {
      const [pda] = PublicKey.findProgramAddressSync(
        [
          new TextEncoder().encode("metadata"),
          METADATA_PROGRAM_ID.toBytes(),
          new PublicKey(mint).toBytes(),
        ],
        METADATA_PROGRAM_ID
      );
      pdas.push(pda);
      mintByPda.push(mint);
    } catch {
      /* skip */
    }
  }

  // batch in chunks of 100
  for (let i = 0; i < pdas.length; i += 100) {
    const chunk = pdas.slice(i, i + 100);
    const mintChunk = mintByPda.slice(i, i + 100);
    try {
      const infos = await withRpcFallback((conn) =>
        conn.getMultipleAccountsInfo(chunk, "confirmed")
      );
      infos.forEach((info, idx) => {
        if (!info?.data) return;
        const data =
          info.data instanceof Uint8Array
            ? info.data
            : new Uint8Array(info.data as ArrayBuffer);
        const parsed = parseMetaplexName(data);
        if (parsed.name) {
          out.set(mintChunk[idx], {
            name: parsed.name,
            symbol: parsed.symbol || parsed.name.slice(0, 8),
          });
        }
      });
    } catch {
      /* continue */
    }
  }

  return out;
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
      const accountLamports = Number(account.lamports || 0);

      const { accountType, status, reason } = classify(
        amount,
        decimals,
        isFrozen,
        program
      );

      const estimatedRefundLamports =
        status === "eligible" || status === "requires-burn"
          ? accountLamports > 0
            ? accountLamports
            : FALLBACK_RENT
          : 0;

      const labels = defaultLabel(mint, accountType);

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
        selected: false,
        name: labels.name,
        symbol: labels.symbol,
      });
    }
  };

  await Promise.all([
    fetchForProgram(TOKEN_PROGRAM_ID, "spl"),
    fetchForProgram(TOKEN_2022_PROGRAM_ID, "token-2022"),
  ]);

  // Enrich with on-chain Metaplex names (best effort, never blocks list)
  try {
    const meta = await fetchMetaplexLabels(results.map((a) => a.mint));
    for (const a of results) {
      const m = meta.get(a.mint);
      if (m) {
        a.name = m.name;
        a.symbol = m.symbol;
      }
    }
  } catch {
    /* keep default labels */
  }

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
