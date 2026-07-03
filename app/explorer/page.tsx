"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, SearchX } from "lucide-react";
import { ClaimCard } from "@/components/claim-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { getAllClaims } from "@/lib/genlayer";
import type { Claim } from "@/lib/types";

export default function ExplorerPage() {
  const [claims, setClaims] = useState<Claim[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    getAllClaims()
      .then((c) => setClaims([...c].reverse()))
      .catch((e) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  const filtered = useMemo(() => {
    if (!claims) return [];
    return claims.filter((c) => {
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.organization.toLowerCase().includes(q) ||
        c.announcement.toLowerCase().includes(q);
      const matchesStatus = status === "all" || c.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [claims, query, status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-noir-100">Public Claim Explorer</h1>
          <p className="text-noir-200">
            Every verification case recorded on the Vitmus Intelligent Contract.
          </p>
        </div>
        <Link href="/submit">
          <Button>Submit Claim</Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          className="max-w-sm"
          placeholder="Search claims, organizations, announcements…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Select className="max-w-56" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option>Pending Evidence</option>
          <option>Awaiting Verification</option>
          <option>Verified</option>
          <option>Partially Verified</option>
          <option>Unverified</option>
          <option>Contradicted</option>
          <option>Insufficient Evidence</option>
        </Select>
      </div>

      {error && (
        <div className="rounded-md border border-red-500 bg-red-950/50 p-4 text-sm text-red-200">
          Could not load claims from StudioNet: {error}
        </div>
      )}
      {!claims && !error && (
        <div className="flex items-center justify-center gap-2 py-20 text-noir-200">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading claims from GenLayer…
        </div>
      )}
      {claims && filtered.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-20 text-noir-200">
          <SearchX className="h-10 w-10 text-noir-400" />
          <p>No verification cases match. Be the first to register one.</p>
          <Link href="/submit">
            <Button variant="secondary">Create Verification Case</Button>
          </Link>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => (
          <ClaimCard key={c.id} claim={c} />
        ))}
      </div>
    </div>
  );
}
