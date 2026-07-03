"use client";

import { createClient } from "genlayer-js";
import { studionet } from "genlayer-js/chains";
import { TransactionStatus, type GenLayerClient } from "genlayer-js/types";
import { CONTRACT_ADDRESS } from "./config";
import type { Claim, Evidence, Stats, Verification } from "./types";

let readClient: GenLayerClient<typeof studionet> | null = null;

function getReadClient() {
  if (!readClient) {
    readClient = createClient({ chain: studionet });
  }
  return readClient;
}

async function getWriteClient(account: `0x${string}`) {
  // Injected-wallet signing (MetaMask/Rainbow/Zerion): genlayer-js 1.x routes
  // signature requests through the provided EIP-1193 provider.
  const ethereum = (window as { ethereum?: unknown }).ethereum;
  if (!ethereum) {
    throw new Error("No injected wallet found. Install MetaMask or a compatible wallet.");
  }
  const client = createClient({
    chain: studionet,
    account,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    provider: ethereum as any,
  });
  // Prompt the wallet to add/switch to the GenLayer network if needed.
  try {
    await client.connect();
  } catch {
    // Non-fatal: some wallets reject programmatic network switching.
  }
  return client;
}

function assertContract() {
  if (!CONTRACT_ADDRESS) {
    throw new Error(
      "Contract address not configured. Set NEXT_PUBLIC_VITMUS_CONTRACT_ADDRESS in .env.local."
    );
  }
}

// Contract views return JSON strings — parse them into typed objects.
async function read<T>(functionName: string, args: unknown[] = []): Promise<T> {
  assertContract();
  const result = await getReadClient().readContract({
    address: CONTRACT_ADDRESS,
    functionName,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    args: args as any,
  });
  if (typeof result === "string") {
    return JSON.parse(result) as T;
  }
  return result as T;
}

async function write(
  account: `0x${string}`,
  functionName: string,
  args: unknown[]
): Promise<string> {
  assertContract();
  const client = await getWriteClient(account);
  const hash = await client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    args: args as any,
    value: 0n,
  });
  await client.waitForTransactionReceipt({
    hash,
    status: TransactionStatus.ACCEPTED,
    retries: 60,
    interval: 5000,
  });
  return hash as string;
}

// ---------------- Reads ----------------

export const getAllClaims = () => read<Claim[]>("get_all_claims");
export const getClaim = (id: number) => read<Claim>("get_claim", [id]);
export const getClaimEvidence = (id: number) =>
  read<Evidence[]>("get_claim_evidence", [id]);
export const getAllEvidence = () => read<Evidence[]>("get_all_evidence");
export const getVerification = (id: number) =>
  read<Verification | Record<string, never>>("get_verification", [id]);
export const getVerificationHistory = (id: number) =>
  read<Verification[]>("get_verification_history", [id]);
export const getStats = () => read<Stats>("get_stats");

// ---------------- Writes ----------------

export const createClaim = (
  account: `0x${string}`,
  input: {
    title: string;
    organization: string;
    category: string;
    announcement: string;
    description: string;
    claimedDate: string;
    evidenceSummary: string;
  }
) =>
  write(account, "create_claim", [
    input.title,
    input.organization,
    input.category,
    input.announcement,
    input.description,
    input.claimedDate,
    input.evidenceSummary,
  ]);

export const submitEvidence = (
  account: `0x${string}`,
  input: {
    claimId: number;
    title: string;
    evidenceType: string;
    url: string;
    evidenceHash: string;
    source: string;
    credibilityNotes: string;
  }
) =>
  write(account, "submit_evidence", [
    input.claimId,
    input.title,
    input.evidenceType,
    input.url,
    input.evidenceHash,
    input.source,
    input.credibilityNotes,
  ]);

export const requestVerification = (account: `0x${string}`, claimId: number) =>
  write(account, "request_verification", [claimId]);
