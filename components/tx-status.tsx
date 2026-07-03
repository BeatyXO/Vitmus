"use client";

import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import type { TxState } from "@/lib/types";
import { STUDIO_EXPLORER_URL } from "@/lib/config";

export function TxStatus({ tx }: { tx: TxState }) {
  if (tx.phase === "idle") return null;
  return (
    <div className="mt-3 rounded-md border border-noir-400 bg-noir-200 p-3 text-sm text-noir-900">
      {tx.phase === "signing" && (
        <p className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Awaiting wallet signature…
        </p>
      )}
      {tx.phase === "pending" && (
        <p className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Transaction submitted — waiting for
          GenLayer validator consensus…
        </p>
      )}
      {tx.phase === "success" && (
        <div className="flex items-center gap-2 text-emerald-800">
          <CheckCircle2 className="h-4 w-4" /> Transaction accepted on StudioNet.
          {tx.hash && (
            <a
              className="underline"
              href={STUDIO_EXPLORER_URL}
              target="_blank"
              rel="noreferrer"
              title={tx.hash}
            >
              View in GenLayer Studio
            </a>
          )}
        </div>
      )}
      {tx.phase === "error" && (
        <p className="flex items-center gap-2 text-red-800">
          <XCircle className="h-4 w-4 shrink-0" /> {tx.error ?? "Transaction failed."}
        </p>
      )}
    </div>
  );
}
