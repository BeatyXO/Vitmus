"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { TxStatus } from "@/components/tx-status";
import { useWallet } from "@/lib/wallet";
import { createClaim } from "@/lib/genlayer";
import { CLAIM_CATEGORIES } from "@/lib/config";
import type { TxState } from "@/lib/types";

export default function SubmitClaimPage() {
  const { address, connect } = useWallet();
  const router = useRouter();
  const [tx, setTx] = useState<TxState>({ phase: "idle" });
  const [form, setForm] = useState({
    title: "",
    organization: "",
    category: "launch",
    announcement: "",
    description: "",
    claimedDate: "",
    evidenceSummary: "",
  });

  const set = (k: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) {
      await connect();
      return;
    }
    setTx({ phase: "signing" });
    try {
      setTx({ phase: "pending" });
      const hash = await createClaim(address, form);
      setTx({ phase: "success", hash });
      setTimeout(() => router.push("/explorer"), 1500);
    } catch (err) {
      setTx({ phase: "error", error: err instanceof Error ? err.message : String(err) });
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-noir-900">Create Verification Case</CardTitle>
          <CardDescription>
            Register a public claim on-chain. Your wallet address becomes the case owner.
            Evidence URLs are added in the next step.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Claim title *</Label>
              <Input id="title" required placeholder='e.g. "Mainnet is live"' value={form.title} onChange={set("title")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="org">Organization / Project *</Label>
                <Input id="org" required placeholder="Acme Protocol" value={form.organization} onChange={set("organization")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category">Claim category</Label>
                <Select id="category" value={form.category} onChange={set("category")}>
                  {CLAIM_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="announcement">Public announcement *</Label>
              <Textarea id="announcement" required placeholder="Quote or link the exact public announcement being verified" value={form.announcement} onChange={set("announcement")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Claim description</Label>
              <Textarea id="description" placeholder="Context: what exactly is being claimed and why it matters" value={form.description} onChange={set("description")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="date">Claimed date</Label>
                <Input id="date" type="date" value={form.claimedDate} onChange={set("claimedDate")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="summary">Evidence summary</Label>
                <Input id="summary" placeholder="Short summary of available evidence" value={form.evidenceSummary} onChange={set("evidenceSummary")} />
              </div>
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={tx.phase === "signing" || tx.phase === "pending"}
            >
              {address ? "Create Verification Case" : "Connect Wallet to Continue"}
            </Button>
            <TxStatus tx={tx} />
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
