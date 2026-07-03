export const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_VITMUS_CONTRACT_ADDRESS ??
  "") as `0x${string}`;

export const STUDIO_EXPLORER_URL =
  process.env.NEXT_PUBLIC_GENLAYER_EXPLORER_URL ??
  "https://studio.genlayer.com";

export const CLAIM_CATEGORIES = [
  { value: "launch", label: "Product / Mainnet Launch" },
  { value: "metrics", label: "User / Growth Metrics" },
  { value: "audit", label: "Security Audit" },
  { value: "funding", label: "Fundraising" },
  { value: "partnership", label: "Partnership / Customers" },
  { value: "other", label: "Other Public Claim" },
] as const;

export const EVIDENCE_TYPES = [
  { value: "website", label: "Official Website" },
  { value: "github", label: "GitHub Repository" },
  { value: "explorer", label: "Block Explorer / Contract" },
  { value: "audit", label: "Audit Report" },
  { value: "analytics", label: "Analytics Dashboard (Dune, etc.)" },
  { value: "docs", label: "Public Documentation" },
  { value: "social", label: "Social Announcement (X / Discord)" },
  { value: "news", label: "News / Press Release" },
  { value: "api", label: "Public API" },
] as const;
