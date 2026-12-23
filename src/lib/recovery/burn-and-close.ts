import {
  PublicKey,
  TransactionInstruction,
} from "@solana/web3.js";
import {
  createBurnInstruction,
  createCloseAccountInstruction,
  TOKEN_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
} from "@solana/spl-token";
import { ScannedAccount } from "@/types";

function getProgramId(program: "spl" | "token-2022") {
  return program === "token-2022" ? TOKEN_2022_PROGRAM_ID : TOKEN_PROGRAM_ID;
}

export function buildBurnAndCloseInstructions(
  account: ScannedAccount,
  owner: PublicKey
): TransactionInstruction[] {
  if (account.isFrozen) {
    throw new Error("Cannot burn frozen account");
  }
  const balance = BigInt(account.balance);
  if (account.status !== "requires-burn" && balance === BigInt(0)) {
    return [
      createCloseAccountInstruction(
        new PublicKey(account.pubkey),
        owner,
        owner,
        [],
        getProgramId(account.tokenProgram)
      ),
    ];
  }

  if (balance <= BigInt(0)) {
    throw new Error("Nothing to burn");
  }

  const programId = getProgramId(account.tokenProgram);
  const mint = new PublicKey(account.mint);
  const tokenAccount = new PublicKey(account.pubkey);

  return [
    createBurnInstruction(tokenAccount, mint, owner, balance, [], programId),
    createCloseAccountInstruction(tokenAccount, owner, owner, [], programId),
  ];
}
