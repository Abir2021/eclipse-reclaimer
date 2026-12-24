"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { cn } from "@/lib/utils";
import { Flame } from "lucide-react";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/reclaim", label: "Reclaim" },
  { href: "/burn", label: "Burn Tokens" },
  { href: "/nfts", label: "NFTs" },
  { href: "/positions", label: "LP Positions" },
  { href: "/exit", label: "Exit Eclipse" },
  { href: "/support", label: "Support ❤️" },
];

export function Navbar() {
  const path = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/20 text-accent">
            <Flame size={18} />
          </span>
          <span className="hidden sm:inline">Eclipse Reclaimer</span>
        </Link>

        <nav className="hidden items-center gap-1 overflow-x-auto md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm transition-colors",
                path === item.href
                  ? "bg-accent/15 text-accent"
                  : "text-muted hover:text-white"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="https://x.com/DabidWm"
            target="_blank"
            rel="noreferrer"
            className="hidden text-xs text-muted hover:text-accent sm:inline"
          >
            @DabidWm
          </a>
          <WalletMultiButton
            style={{
              background: "#f59e0b",
              color: "#0b0f19",
              fontWeight: 600,
              borderRadius: 8,
              height: 40,
              fontSize: 14,
            }}
          />
        </div>
      </div>

      <div className="flex gap-1 overflow-x-auto border-t border-border px-2 py-2 md:hidden">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "whitespace-nowrap rounded-md px-3 py-1 text-xs",
              path === item.href ? "bg-accent/15 text-accent" : "text-muted"
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
