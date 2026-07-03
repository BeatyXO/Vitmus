"use client";

import { ExternalLink } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/lib/wallet";
import { CONTRACT_ADDRESS, STUDIO_EXPLORER_URL } from "@/lib/config";

export default function SettingsPage() {
  const { address, hasProvider, connect, disconnect } = useWallet();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold text-noir-100">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-noir-900">Wallet</CardTitle>
          <CardDescription>
            Your wallet address is your identity on Vitmus. Injected wallets are supported
            (MetaMask, Rainbow, Zerion, and WalletConnect-compatible wallets).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-noir-900">
            Provider detected:{" "}
            <span className="font-semibold">{hasProvider ? "Yes" : "No injected wallet found"}</span>
          </p>
          <p className="break-all font-mono text-sm text-noir-900">
            {address ?? "Not connected"}
          </p>
          {address ? (
            <Button variant="secondary" onClick={disconnect}>Disconnect</Button>
          ) : (
            <Button onClick={connect}>Connect Wallet</Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-noir-900">Network & Contract</CardTitle>
          <CardDescription>Vitmus runs on GenLayer StudioNet with the GEN token.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-noir-900">
          <div>
            <p className="text-xs uppercase tracking-widest text-noir-700">Network</p>
            <p className="font-semibold">GenLayer StudioNet</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-noir-700">Intelligent Contract</p>
            <p className="break-all font-mono">
              {CONTRACT_ADDRESS || "Not configured — set NEXT_PUBLIC_VITMUS_CONTRACT_ADDRESS"}
            </p>
          </div>
          <a href={STUDIO_EXPLORER_URL} target="_blank" rel="noreferrer">
            <Button variant="outline" className="mt-2 text-noir-900">
              Open GenLayer Studio <ExternalLink className="h-4 w-4" />
            </Button>
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-noir-900">Data & Privacy</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-noir-900/90">
          Vitmus stores no private data and uploads no files. Only structured references to
          public evidence URLs and their hashes are recorded on-chain. The Intelligent
          Contract is the canonical source of truth — there is no backend or database.
        </CardContent>
      </Card>
    </div>
  );
}
