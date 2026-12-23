"use client";

import { OFFICIAL_LINKS, SHUTDOWN } from "@/lib/eclipse/constants";
import { ExternalLink, AlertTriangle, Clock } from "lucide-react";

const deadlines = [
  { date: "15 Jan 2027", label: "Bridge deposits close" },
  { date: "15 Feb 2027", label: "Last day to initiate ETH withdrawals" },
  { date: "28 Feb 2027", label: "Last day to claim pending withdrawals" },
  { date: "31 Mar 2027", label: "Mainnet stops processing transactions" },
];

export default function ExitPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold">Exit Eclipse</h1>
        <p className="text-sm text-muted">Official routes and hard deadlines for moving funds off Eclipse Mainnet.</p>
      </div>
      <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
        <AlertTriangle className="mt-0.5 shrink-0" size={18} />
        <div>
          <p className="font-medium">Keep enough ETH for fees</p>
          <p className="mt-1 opacity-90">Leave ETH on Eclipse for fees until everything is withdrawn. You will also need ETH on Ethereum to claim.</p>
        </div>
      </div>
      <section>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold"><Clock size={18} className="text-accent" /> Shutdown Deadlines (12:00 UTC)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {deadlines.map((d) => (
            <div key={d.date} className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-accent font-medium">{d.date}</p>
              <p className="mt-1 text-sm text-muted">{d.label}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Withdrawal & Bridge Options</h2>
        {[
          { href: OFFICIAL_LINKS.bridge, title: "Official Eclipse Bridge", desc: "Canonical ETH withdrawal · min 0.002 ETH · 24h wait" },
          { href: OFFICIAL_LINKS.bridgeInstant, title: "Instant (Relay)", desc: "For smaller balances · fees vary" },
          { href: OFFICIAL_LINKS.relay, title: "Relay.link", desc: "Cross-chain routes · third-party" },
          { href: OFFICIAL_LINKS.nexus, title: "Nexus / Hyperlane", desc: "Token bridge for non-ETH assets" },
        ].map((b) => (
          <a key={b.href} href={b.href} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 transition hover:border-accent/40">
            <div>
              <p className="font-semibold">{b.title}</p>
              <p className="text-sm text-muted">{b.desc}</p>
            </div>
            <ExternalLink size={18} className="text-muted" />
          </a>
        ))}
      </section>
    </div>
  );
}
