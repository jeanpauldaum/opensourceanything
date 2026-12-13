import React from 'react';
import { Shield, Cpu, Scale, Factory } from 'lucide-react';

interface ThesisReportViewProps {
  totalMarketCapT: number;
  totalAnnualRentT: number;
  totalGpuHours: number;
}

export const ThesisReportView: React.FC<ThesisReportViewProps> = ({
  totalMarketCapT,
  totalAnnualRentT,
  totalGpuHours
}) => {
  const totalElectricityUsd = Math.round(((totalGpuHours * 350) / 1000) * 0.16);

  return (
    <article className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <header className="border-b border-slate-800 pb-6">
        <div className="font-mono text-xs text-cyan-400">OPEN ECONOMIC RESEARCH BRIEF // PUBLIC-INTEREST ANALYSIS</div>
        <h1 className="mt-2 font-display text-3xl font-bold text-balance text-slate-50 sm:text-4xl">
          Why Open-Weight Local AI Threatens ${totalAnnualRentT.toFixed(2)} Trillion/Year in Incumbent Complexity Rent
        </h1>
        <p className="mt-3 text-base text-pretty text-slate-300">
          When anyone with a consumer GPU can specify, verify, and operate enterprise software and industrial automation locally, artificial complexity stops functioning as a corporate moat.
        </p>
      </header>

      {/* Macro Summary Numbers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="font-mono text-[11px] text-slate-400">S&amp;P 500 ANALYZED</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-50">${totalMarketCapT}T</div>
          <div className="mt-0.5 text-xs text-slate-400">500 public corporations across 11 GICS sectors</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="font-mono text-[11px] text-slate-400">ESTIMATED COMPLEXITY RENT</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-300">${totalAnnualRentT}T / yr</div>
          <div className="mt-0.5 text-xs text-slate-400">Recurring tollbooths on software, compliance &amp; routing</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="font-mono text-[11px] text-slate-400">CLEAN-ROOM HOME ELECTRICITY</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-300">
            ${totalElectricityUsd.toLocaleString()}
          </div>
          <div className="mt-0.5 text-xs text-slate-400">
            {totalGpuHours.toLocaleString()} consumer GPU hours @ $0.16/kWh
          </div>
        </div>
      </div>

      <section className="space-y-4 text-sm leading-relaxed text-slate-300">
        <div className="flex items-center gap-2 font-display text-xl font-bold text-slate-100">
          <Cpu className="size-5 text-cyan-400" />
          <h2>1. The Collapse of the Complexity Tollbooth</h2>
        </div>
        <p className="text-pretty">
          For forty years, much of the S&amp;P 500’s highest-margin valuation rested on a quiet assumption: coordinating large relational schemas, statutory tax tables (such as IRS Publication 15-T), public XBRL credit disclosures, or multi-stop warehouse vehicle routing required thousands of specialized engineers and nine-figure overhead. Because small businesses, farms, and regional cooperatives could not afford to maintain those stacks independently, incumbents extracted 25%–75% margins in perpetual subscription and middleman rent.
        </p>
        <p className="text-pretty">
          Open-weight models running locally on consumer hardware break that asymmetry permanently. As the interactive atlas demonstrates, roughly half of a typical incumbent’s software stack <em>already exists</em> in permissive MIT and Apache-2.0 repositories (PostgreSQL, Temporal, Moov ACH, QuantLib, OR-Tools, ROS2). The remaining clean-room integration gap across an entire Fortune 500 vertical frequently costs less than <strong>$300 of home GPU electricity</strong> to specify, implement, and deterministically test.
        </p>
      </section>

      <section className="space-y-4 text-sm leading-relaxed text-slate-300">
        <div className="flex items-center gap-2 font-display text-xl font-bold text-slate-100">
          <Shield className="size-5 text-amber-400" />
          <h2>2. Why Regulatory Capture Targets Local Open-Weight AI</h2>
        </div>
        <p className="text-pretty">
          If AI capability remains locked exclusively behind three centralized, metered cloud APIs, incumbent rent extraction simply migrates from traditional SaaS vendors to API landlords: per-seat enterprise fees become per-token API tolls, subject to centralized acceptable-use filters and arbitrary price hikes.
        </p>
        <p className="text-pretty">
          By contrast, downloadable open-weight models executing on local GPUs—from a single desktop workstation to a county agricultural shop’s edge controller—have <strong>zero marginal subscription tax and zero kill-switch</strong>. When $2.20 trillion per year in incumbent pricing power is exposed to zero-marginal-cost local intelligence, lobbying for licensing gates on open weights, hardware compute caps, and mandatory cloud intermediation is a predictable economic defense mechanism—not a mystery.
        </p>
      </section>

      <section className="space-y-4 text-sm leading-relaxed text-slate-300">
        <div className="flex items-center gap-2 font-display text-xl font-bold text-slate-100">
          <Factory className="size-5 text-emerald-400" />
          <h2>3. Physical Abundance: Minimum Viable Local Scale</h2>
        </div>
        <p className="text-pretty">
          Critics often argue that open source stops at the edge of the screen: <em>“You cannot download a tractor or a cold-storage warehouse.”</em> Yet decomposing physical S&amp;P 500 giants reveals that their highest-margin lock-in rarely sits in raw steel or concrete—it sits in cryptographic part-pairing, dealer-locked diagnostics, opaque supplier rebate aggregation, and proprietary warehouse orchestration.
        </p>
        <p className="text-pretty">
          Furthermore, utility patents expire after twenty years. Under settled U.S. Supreme Court precedent (<em>TrafFix Devices</em>), expired utility patents—such as 1990s RTK-GPS vehicle guidance (`US6128574A`) and multi-zone warehouse flow-staging (`US6349880B1`)—belong unconditionally to the public domain. Combining expired mechanical patents with off-the-shelf industrial sensors, ROS2 navigation, and local edge AI drops the <strong>Minimum Viable Local Scale</strong> of a cold-chain food depot or precision-ag retrofit shop into the $130k–$225k range—accessible to a 4- or 5-person regional cooperative.
        </p>
      </section>

      <section className="rounded-xl border border-cyan-500/30 bg-slate-900/80 p-5 text-sm leading-relaxed text-slate-300">
        <div className="flex items-center gap-2 font-display text-lg font-bold text-slate-100">
          <Scale className="size-5 text-cyan-400" />
          <h2>4. Our Five-Firewall Clean-Room Methodology</h2>
        </div>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-xs text-slate-300">
          <li>
            <strong>First-Amendment Macroeconomic Index vs. Vendor-Blind Code:</strong> Company X-rays analyze public SEC filings using plain legal names and tickers only; all generated code and hardware BOMs live in neutral, brand-free repositories.
          </li>
          <li>
            <strong>Allowlisted Public Origins Only:</strong> Room A workers only ingest `sec.gov`, USPTO patent records, IRS/FDA/ISO standards, and BLS data—never scraping behind SaaS logins or clickwrap Terms of Service.
          </li>
          <li>
            <strong>Patent Quarantine:</strong> Expired patents (&gt;20 years) are marked green for public-domain replication; active unexpired patents are quarantined with exact expiration countdowns.
          </li>
          <li>
            <strong>Signed Ed25519 DCO &amp; 2-Node Subnet Quorum:</strong> Canonical Git ledger merges require two independent cryptographic node keys across distinct network subnets attesting under the Developer Certificate of Origin.
          </li>
        </ul>
      </section>
    </article>
  );
};
