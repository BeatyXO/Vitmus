"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ClaimCard } from "@/components/claim-card";
import { ScoreMeter } from "@/components/score-meter";
import { getAllClaims, getStats } from "@/lib/genlayer";
import { useWallet } from "@/lib/wallet";
import type { Claim, Stats } from "@/lib/types";

export default function DashboardPage() {
  const { address } = useWallet();
  const [stats, setStats] = useState<Stats | null>(null);
  const [claims, setClaims] = useState<Claim[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getStats(), getAllClaims()])
      .then(([s, c]) => {
        setStats(s);
        setClaims([...c].reverse());
      })
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const mine = claims?.filter(
    (c) => address && c.owner.toLowerCase() === address.toLowerCase()
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-noir-100">Verification Dashboard</h1>
        <p className="text-noir-200">Transparency analytics for the Vitmus Protocol.</p>
      </div>

      {error && (
        <div className="rounded-md border border-red-500 bg-red-950/50 p-4 text-sm text-red-200">
          Could not load dashboard data: {error}
        </div>
      )}
      {!stats && !error && (
        <div className="flex items-center justify-center gap-2 py-20 text-noir-200">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading on-chain analytics…
        </div>
      )}

      {stats && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total Claims", value: stats.total_claims },
              { label: "Evidence Items", value: stats.total_evidence },
              { label: "Verified", value: stats.verified },
              { label: "Partially Verified", value: stats.partially_verified },
              { label: "Unverified / Insufficient", value: stats.unverified },
              { label: "Contradicted", value: stats.contradicted },
              { label: "Pending", value: stats.pending },
            ].map((s) => (
              <Card key={s.label}>
                <CardContent className="p-5">
                  <p className="text-xs uppercase tracking-widest text-noir-700">{s.label}</p>
                  <p className="mt-1 text-3xl font-bold text-noir-900">{s.value}</p>
                </CardContent>
              </Card>
            ))}
            <Card>
              <CardContent className="p-5">
                <p className="text-xs uppercase tracking-widest text-noir-700">
                  Avg. Credibility
                </p>
                <div className="mt-3">
                  <ScoreMeter label="Network-wide" value={stats.average_credibility} />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-noir-900">
                {address ? "Your Verification Cases" : "Connect a wallet to see your cases"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {address && mine && mine.length === 0 && (
                <p className="text-sm text-noir-700">
                  You haven&apos;t created any verification cases yet.{" "}
                  <Link href="/submit" className="underline">Submit a claim</Link>.
                </p>
              )}
              <div className="grid gap-4 md:grid-cols-2">
                {mine?.map((c) => (
                  <ClaimCard key={c.id} claim={c} />
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
