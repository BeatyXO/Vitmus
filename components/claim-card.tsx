import Link from "next/link";
import { FileSearch } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "./status-badge";
import { shortAddress } from "@/lib/utils";
import type { Claim } from "@/lib/types";

export function ClaimCard({ claim }: { claim: Claim }) {
  return (
    <Link href={`/claims/${claim.id}`} className="block transition-transform hover:-translate-y-0.5">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-noir-900">{claim.title}</CardTitle>
            <StatusBadge status={claim.status} />
          </div>
          <p className="text-sm font-semibold text-noir-700">{claim.organization}</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="line-clamp-2 text-sm text-noir-900/80">{claim.announcement}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-noir-700">
            <Badge variant="outline">{claim.category}</Badge>
            <span className="flex items-center gap-1">
              <FileSearch className="h-3.5 w-3.5" />
              {claim.evidence_count} evidence
            </span>
            <span>Case #{claim.id}</span>
            <span className="font-mono">{shortAddress(claim.owner)}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
