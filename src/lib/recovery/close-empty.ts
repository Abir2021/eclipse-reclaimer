import {
  Connection,
  PublicKey,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import {
  createCloseAccountInstruction,
  TOKEN_PROGRAM_ID,
  TOKEN_2022_PROGRAM_ID,
} from "@solana/spl-token";
import { ScannedAccount, TxResult } from "@/types";
import { EXPLORERS } from "../eclipse/constants";
import { withRpcFallback } from "../eclipse/connection";

const MAX_IX_PER_TX = 8;

function getProgramId(program: "spl" | "token-2022") {
  return program === "token-2022" ? TOKEN_2022_PROGRAM_ID : TOKEN_PROGRAM_ID;
}

export function buildCloseInstructions(
  accounts: ScannedAccount[],
  owner: PublicKey
): TransactionInstruction[] {
  return accounts
    .filter((a) => a.status === "eligible" || (a.status === "requires-burn" && BigInt(a.balance) === 0n))
    .map((a) =>
      createCloseAccountInstruction(
        new PublicKey(a.pubkey),
        owner,
        owner,
        [],
        getProgramId(a.tokenProgram)
      )
    );
}

export function batchInstructions(
  ixs: TransactionInstruction[],
  maxPerTx = MAX_IX_PER_TX
): TransactionInstruction[][] {
  const batches: TransactionInstruction[][] = [];
  for (let i = 0; i < ixs.length; i += maxPerTx) {
    batches.push(ixs.slice(i, i + maxPerTx));
  }
  return batches;
}

export async function simulateAndSend(
  connection: Connection,
  transaction: Transaction,
  signTransaction: (tx: Transaction) => Promise<Transaction>
): Promise<TxResult> {
  try {
    const { blockhash, lastValidBlockHeight } = await withRpcFallback((c) =>
      c.getLatestBlockhash("confirmed")
    );
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = transaction.feePayer!;

    const sim = await connection.simulateTransaction(transaction);
    if (sim.value.err) {
      return {
        signature: "",
        success: false,
        error: `Simulation failed: ${JSON.stringify(sim.value.err)}`,
      };
    }

    const signed = await signTransaction(transaction);
    const signature = await connection.sendRawTransaction(signed.serialize(), {
      skipPreflight: false,
      preflightCommitment: "confirmed",
    });

    await connection.confirmTransaction(
      { signature, blockhash, lastValidBlockHeight },
      "confirmed"
    );

    return {
      signature,
      success: true,
      explorerUrl: `${EXPLORERS.eclipsescan}/tx/${signature}`,
    };
  } catch (e: any) {
    return {
      signature: "",
      success: false,
      error: e?.message || String(e),
    };
  }
}
