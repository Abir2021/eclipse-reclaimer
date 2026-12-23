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

/**
 * Build burn + close instructions for a single account.
 * Caller MUST have already obtained explicit user confirmation.
 * Never call this for frozen accounts or accounts the wallet does not own.
 */
export function buildBurnAndCloseInstructions(
  account: ScannedAccount,
  owner: PublicKey
): TransactionInstruction[] {
  if (account.isFrozen) {
    throw new Error("Cannot burn frozen account");
  }
  if (account.status !== "requires-burn" && BigInt(account.balance) === 0n) {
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

  const amount = BigInt(account.balance);
  if (amount <= 0n) {
    throw new Error("Nothing to burn");
  }

  const programId = getProgramId(account.tokenProgram);
  const mint = new PublicKey(account.mint);
  const tokenAccount = new PublicKey(account.pubkey);

  return [
    createBurnInstruction(
      tokenAccount,
      mint,
      owner,
      amount,
      [],
      programId
    ),
    createCloseAccountInstruction(
      tokenAccount,
      owner,
      owner,
      [],
      programId
    ),
  ];
}
