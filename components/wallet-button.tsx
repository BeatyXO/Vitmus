"use client";

import { Wallet, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWallet } from "@/lib/wallet";
import { shortAddress } from "@/lib/utils";

export function WalletButton() {
  const { address, connecting, hasProvider, connect, disconnect } = useWallet();

  if (address) {
    return (
      <div className="flex items-center gap-2">
        <span className="rounded-md bg-noir-700 px-3 py-1.5 font-mono text-xs text-noir-100">
          {shortAddress(address)}
        </span>
        <Button variant="ghost" size="sm" onClick={disconnect} title="Disconnect">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <Button onClick={connect} disabled={connecting} size="sm">
      <Wallet className="h-4 w-4" />
      {connecting ? "Connecting…" : hasProvider ? "Connect Wallet" : "Install Wallet"}
    </Button>
  );
}
