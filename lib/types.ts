export interface Claim {
  id: number;
  title: string;
  organization: string;
  category: string;
  announcement: string;
  description: string;
  claimed_date: string;
  evidence_summary: string;
  owner: string;
  status: string;
  evidence_count: number;
  verification_rounds: number;
}

export interface Evidence {
  id: number;
  claim_id: number;
  title: string;
  evidence_type: string;
  url: string;
  evidence_hash: string;
  source: string;
  credibility_notes: string;
  submitter: string;
}

export interface Verification {
  claim_id: number;
  verification_status: string;
  credibility_score: number;
  evidence_strength: string;
  source_reliability: string;
  contradiction_level: string;
  confidence_score: number;
  reasoning: string;
  supporting_evidence: string[];
  missing_evidence: string[];
  recommendations: string;
  round: number;
}

export interface Stats {
  total_claims: number;
  total_evidence: number;
  verified: number;
  partially_verified: number;
  unverified: number;
  contradicted: number;
  pending: number;
  average_credibility: number;
}

export type TxPhase = "idle" | "signing" | "pending" | "success" | "error";

export interface TxState {
  phase: TxPhase;
  hash?: string;
  error?: string;
}
