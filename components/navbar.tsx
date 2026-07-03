"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { WalletButton } from "./wallet-button";

const links = [
  { href: "/explorer", label: "Explorer" },
  { href: "/submit", label: "Submit Claim" },
  { href: "/evidence", label: "Evidence Registry" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/settings", label: "Settings" },
];

export function Navbar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-50 border-b border-noir-700 bg-noir-900/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-noir-400" />
          <span className="font-display text-xl font-bold tracking-wide text-noir-100">
            VITMUS
          </span>
          <span className="hidden rounded bg-noir-700 px-2 py-0.5 text-[10px] uppercase tracking-widest text-noir-200 sm:inline">
            StudioNet
          </span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm transition-colors hover:bg-noir-700",
                pathname === l.href ? "bg-noir-700 text-noir-100" : "text-noir-200"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <WalletButton />
      </div>
      <nav className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "whitespace-nowrap rounded-md px-3 py-1.5 text-xs",
              pathname === l.href ? "bg-noir-700 text-noir-100" : "text-noir-200"
            )}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
