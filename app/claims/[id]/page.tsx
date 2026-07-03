"use client";

import { use, useCallback, useEffect, useState } from "react";
import { ExternalLink, Loader2, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/status-badge";
import { ScoreMeter } from "@/components/score-meter";
import { TxStatus } from "@/components/tx-status";
import { useWallet } from "@/lib/wallet";
import { sha256Hex, shortAddress } from "@/lib/utils";
import { EVIDENCE_TYPES } from "@/lib/config";
import {
  getClaim,
  getClaimEvidence,
  getVerification,
  getVerificationHistory,
  requestVerification,
  submitEvidence,
} from "@/lib/genlayer";
import type { Claim, Evidence, TxState, Verification } from "@/lib/types";

export default function ClaimDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const claimId = Number(id);
  const { address, connect } = useWallet();

  const [claim, setClaim] = useState<Claim | null>(null);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [verification, setVerification] = useState<Verification | null>(null);
  const [history, setHistory] = useState<Verification[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [evTx, setEvTx] = useState<TxState>({ phase: "idle" });
  const [verifyTx, setVerifyTx] = useState<TxState>({ phase: "idle" });
  const [evForm, setEvForm] = useState({
    title: "",
    evidenceType: "website",
    url: "",
    source: "",
    credibilityNotes: "",
  });

  const load = useCallback(async () => {
    try {
      const [c, ev, v, h] = await Promise.all([
        getClaim(claimId),
        getClaimEvidence(claimId),
        getVerification(claimId),
        getVerificationHistory(claimId),
      ]);
      setClaim(c);
      setEvidence(ev);
      setVerification(v && "verification_status" in v ? (v as Verification) : null);
      setHistory(h);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    }
  }, [claimId]);

  useEffect(() => {
    load();
  }, [load]);

  const onSubmitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return connect();
    setEvTx({ phase: "signing" });
    try {
      const evidenceHash = await sha256Hex(`${evForm.url}|${evForm.title}|${claimId}`);
      setEvTx({ phase: "pending" });
      const hash = await submitEvidence(address, { claimId, evidenceHash, ...evForm });
      setEvTx({ phase: "success", hash });
      setEvForm({ title: "", evidenceType: "website", url: "", source: "", credibilityNotes: "" });
      await load();
    } catch (err) {
      setEvTx({ phase: "error", error: err instanceof Error ? err.message : String(err) });
    }
  };

  const onRequestVerification = async () => {
    if (!address) return connect();
    setVerifyTx({ phase: "signing" });
    try {
      setVerifyTx({ phase: "pending" });
      const hash = await requestVerification(address, claimId);
      setVerifyTx({ phase: "success", hash });
      await load();
    } catch (err) {
      setVerifyTx({ phase: "error", error: err instanceof Error ? err.message : String(err) });
    }
  };

  if (loadError) {
    return (
      <div className="rounded-md border border-red-500 bg-red-950/50 p-4 text-sm text-red-200">
        Could not load claim #{id}: {loadError}
      </div>
    );
  }
  if (!claim) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-noir-200">
        <Loader2 className="h-5 w-5 animate-spin" /> Loading verification case…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Claim header */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-noir-700">
                Verification Case #{claim.id}
              </p>
              <CardTitle className="mt-1 text-2xl text-noir-900">{claim.title}</CardTitle>
              <p className="mt-1 font-semibold text-noir-700">{claim.organization}</p>
            </div>
            <StatusBadge status={claim.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-noir-900/90">{claim.announcement}</p>
          {claim.description && <p className="text-sm text-noir-900/70">{claim.description}</p>}
          <div className="flex flex-wrap gap-2 text-xs text-noir-700">
            <Badge variant="outline">{claim.category}</Badge>
            {claim.claimed_date && <span>Claimed: {claim.claimed_date}</span>}
            <span className="font-mono">Owner: {shortAddress(claim.owner)}</span>
            <span>{claim.verification_rounds} verification round(s)</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Evidence registry for this claim */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-noir-900">Evidence Registry ({evidence.length})</CardTitle>
              <CardDescription>Public URLs only. Hashes are anchored on-chain.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {evidence.length === 0 && (
                <p className="text-sm text-noir-700">No evidence submitted yet.</p>
              )}
              {evidence.map((ev) => (
                <div key={ev.id} className="rounded-md border border-noir-400 bg-white p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-noir-900">{ev.title}</p>
                    <Badge variant="indicator">{ev.evidence_type}</Badge>
                  </div>
                  <a
                    href={ev.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 break-all text-sm text-noir-700 underline"
                  >
                    {ev.url} <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                  {ev.credibility_notes && (
                    <p className="mt-1 text-xs text-noir-900/70">{ev.credibility_notes}</p>
                  )}
                  <p className="mt-1 truncate font-mono text-[10px] text-noir-400" title={ev.evidence_hash}>
                    hash: {ev.evidence_hash}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Submit evidence */}
          <Card>
            <CardHeader>
              <CardTitle className="text-noir-900">Submit Evidence</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmitEvidence} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Title *</Label>
                    <Input
                      required
                      value={evForm.title}
                      onChange={(e) => setEvForm((f) => ({ ...f, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Type</Label>
                    <Select
                      value={evForm.evidenceType}
                      onChange={(e) => setEvForm((f) => ({ ...f, evidenceType: e.target.value }))}
                    >
                      {EVIDENCE_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Public URL *</Label>
                  <Input
                    required
                    type="url"
                    placeholder="https://…"
                    value={evForm.url}
                    onChange={(e) => setEvForm((f) => ({ ...f, url: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Source</Label>
                  <Input
                    placeholder="e.g. Etherscan, CertiK, Dune Analytics"
                    value={evForm.source}
                    onChange={(e) => setEvForm((f) => ({ ...f, source: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Credibility notes</Label>
                  <Textarea
                    value={evForm.credibilityNotes}
                    onChange={(e) => setEvForm((f) => ({ ...f, credibilityNotes: e.target.value }))}
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={evTx.phase === "signing" || evTx.phase === "pending"}
                >
                  {address ? "Register Evidence On-Chain" : "Connect Wallet to Continue"}
                </Button>
                <TxStatus tx={evTx} />
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Consensus viewer */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-noir-900">AI Consensus Verification</CardTitle>
                <ShieldCheck className="h-6 w-6 text-noir-400" />
              </div>
              <CardDescription>
                GenLayer validators evaluate the evidence non-deterministically and record the
                most defensible consensus.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={onRequestVerification}
                className="w-full"
                disabled={
                  evidence.length === 0 ||
                  verifyTx.phase === "signing" ||
                  verifyTx.phase === "pending"
                }
              >
                {verifyTx.phase === "pending"
                  ? "Validators reaching consensus…"
                  : verification
                  ? "Request Re-Verification"
                  : "Request AI Verification"}
              </Button>
              {evidence.length === 0 && (
                <p className="text-xs text-noir-700">
                  Submit at least one piece of evidence before requesting verification.
                </p>
              )}
              <TxStatus tx={verifyTx} />

              {verification && (
                <div className="space-y-4 rounded-md border border-noir-400 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-noir-900">Verification Status</span>
                    <StatusBadge status={verification.verification_status} />
                  </div>
                  <ScoreMeter label="Credibility Score" value={verification.credibility_score} />
                  <ScoreMeter label="Consensus Confidence" value={verification.confidence_score} />
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded bg-noir-200 p-2">
                      <p className="text-noir-700">Evidence Strength</p>
                      <p className="font-bold text-noir-900">{verification.evidence_strength}</p>
                    </div>
                    <div className="rounded bg-noir-200 p-2">
                      <p className="text-noir-700">Source Reliability</p>
                      <p className="font-bold text-noir-900">{verification.source_reliability}</p>
                    </div>
                    <div className="rounded bg-noir-200 p-2">
                      <p className="text-noir-700">Contradictions</p>
                      <p className="font-bold text-noir-900">{verification.contradiction_level}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-noir-700">Reasoning</p>
                    <p className="text-sm text-noir-900/90">{verification.reasoning}</p>
                  </div>
                  {verification.supporting_evidence.length > 0 && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                        Supporting Evidence
                      </p>
                      <ul className="list-inside list-disc text-sm text-noir-900/90">
                        {verification.supporting_evidence.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {verification.missing_evidence.length > 0 && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
                        Missing Evidence
                      </p>
                      <ul className="list-inside list-disc text-sm text-noir-900/90">
                        {verification.missing_evidence.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {verification.recommendations && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-noir-700">
                        Recommendation
                      </p>
                      <p className="text-sm text-noir-900/90">{verification.recommendations}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Consensus history */}
          {history.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-noir-900">Consensus History</CardTitle>
                <CardDescription>Every verification round is permanently recorded.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {[...history].reverse().map((v) => (
                  <div
                    key={v.round}
                    className="flex items-center justify-between rounded-md border border-noir-400 bg-white p-3 text-sm"
                  >
                    <span className="font-semibold text-noir-900">Round {v.round}</span>
                    <StatusBadge status={v.verification_status} />
                    <span className="text-noir-700">
                      {v.credibility_score}% credibility · {v.confidence_score}% confidence
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
