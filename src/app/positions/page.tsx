"use client";
import { OFFICIAL_LINKS } from "@/lib/eclipse/constants";
import { ExternalLink } from "lucide-react";
export default function PositionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">LP & Protocol Positions</h1>
      <p className="text-sm text-muted">Exit positions via official protocol tools first.</p>
      <a href={OFFICIAL_LINKS.orcaClose} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 hover:border-accent/40">
        <div>
          <p className="font-semibold">Orca Whirlpool Position Closer</p>
          <p className="text-sm text-muted">Official tool to withdraw liquidity and close positions</p>
        </div>
        <ExternalLink size={18} className="text-muted" />
      </a>
      <a href={OFFICIAL_LINKS.reclaim} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 hover:border-accent/40">
        <div>
          <p className="font-semibold">Official Eclipse Reclaim</p>
          <p className="text-sm text-muted">Also checks Orca, Solar, Invariant, Save, AllDomains</p>
        </div>
        <ExternalLink size={18} className="text-muted" />
      </a>
    </div>
  );
}
