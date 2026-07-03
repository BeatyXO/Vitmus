"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAllEvidence } from "@/lib/genlayer";
import { shortAddress } from "@/lib/utils";
import type { Evidence } from "@/lib/types";

export default function EvidenceRegistryPage() {
  const [evidence, setEvidence] = useState<Evidence[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAllEvidence()
      .then((e) => setEvidence([...e].reverse()))
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-noir-100">Public Evidence Registry</h1>
        <p className="text-noir-200">
          Every public evidence URL anchored to the Vitmus contract, across all claims.
        </p>
      </div>

      {error && (
        <div className="rounded-md border border-red-500 bg-red-950/50 p-4 text-sm text-red-200">
          Could not load evidence: {error}
        </div>
      )}
      {!evidence && !error && (
        <div className="flex items-center justify-center gap-2 py-20 text-noir-200">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading evidence registry…
        </div>
      )}
      {evidence && evidence.length === 0 && (
        <p className="py-16 text-center text-noir-200">No evidence has been registered yet.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {evidence?.map((ev) => (
          <Card key={ev.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base text-noir-900">{ev.title}</CardTitle>
                <Badge variant="indicator">{ev.evidence_type}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <a
                href={ev.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 break-all text-noir-700 underline"
              >
                {ev.url} <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
              {ev.source && <p className="text-noir-900/70">Source: {ev.source}</p>}
              <div className="flex flex-wrap items-center gap-2 text-xs text-noir-700">
                <Link href={`/claims/${ev.claim_id}`} className="underline">
                  Case #{ev.claim_id}
                </Link>
                <span className="font-mono">by {shortAddress(ev.submitter)}</span>
              </div>
              <p className="truncate font-mono text-[10px] text-noir-400" title={ev.evidence_hash}>
                {ev.evidence_hash}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
