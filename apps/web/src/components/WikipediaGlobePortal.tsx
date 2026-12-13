import React, { useState } from 'react';
import { GLOBE_PILLARS, type SP500IndexEntry } from '@osa/shared';
import { Search, ArrowUpRight, Cpu, ShieldAlert, Zap, GitBranch } from 'lucide-react';
import { CyberPuzzleGlobe } from './CyberPuzzleGlobe';
import { cn, formatBillions } from '../lib/utils';

interface WikipediaGlobePortalProps {
  entries: SP500IndexEntry[];
  searchQuery: string;
  selectedSector: string;
  verifiedCount: number;
  localGpuHours: number;
  gitCommits: number;
  onSearchChange: (q: string) => void;
  onSectorChange: (s: string) => void;
  onSelectCompany: (ticker: string) => void;
  onOpenThesis: () => void;
}

const SECTORS = [
  'ALL',
  'Information Technology',
  'Financials',
  'Industrials',
  'Health Care',
  'Consumer Staples',
  'Consumer Discretionary',
  'Communication Services',
  'Energy',
  'Materials',
  'Utilities',
  'Real Estate'
];

const ARC_OFFSETS_LEFT = ['md:pr-3', 'md:pr-10', 'md:pr-14', 'md:pr-10', 'md:pr-3'];
const ARC_OFFSETS_RIGHT = ['md:pl-3', 'md:pl-10', 'md:pl-14', 'md:pl-10', 'md:pl-3'];

export const WikipediaGlobePortal: React.FC<WikipediaGlobePortalProps> = ({
  entries,
  searchQuery,
  selectedSector,
  verifiedCount,
  localGpuHours,
  gitCommits,
  onSearchChange,
  onSectorChange,
  onSelectCompany,
  onOpenThesis
}) => {
  const [hoveredPillarIdx, setHoveredPillarIdx] = useState<number | null>(null);

  const leftPillars = GLOBE_PILLARS.filter((p) => p.side === 'left').sort((a, b) => a.slot - b.slot);
  const rightPillars = GLOBE_PILLARS.filter((p) => p.side === 'right').sort((a, b) => a.slot - b.slot);

  const getPillarStats = (pillarId: string, sectorFilter?: string) => {
    const matched = entries.filter(
      (e) => e.globePillarId === pillarId || (sectorFilter && e.sector === sectorFilter)
    );
    if (matched.length === 0) return { avgOpenable: 78, totalCap: 1200 };
    const avgOpenable = Math.round(
      matched.reduce((s, e) => s + e.moatSplit.alreadyOpenPct + e.moatSplit.cleanRoomGapPct, 0) / matched.length
    );
    const totalCap = matched.reduce((s, e) => s + e.marketCapBillions, 0);
    return { avgOpenable, totalCap };
  };

  const quickMatches =
    searchQuery.trim().length > 0
      ? entries
          .filter(
            (e) =>
              e.ticker.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
              e.legalName.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
              e.subIndustry.toLowerCase().includes(searchQuery.trim().toLowerCase())
          )
          .slice(0, 6)
      : [];

  return (
    <section className="relative border-b border-slate-800/90 cyber-grid-bg pt-5 pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* COMMANDING THESIS VISUAL BANNER: "THERE IS NO MORE MOAT" */}
        <div className="mb-7 overflow-hidden rounded-2xl border border-cyan-400/40 bg-slate-950/95 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-900/90 px-4 py-2 font-mono text-[11px]">
            <div className="flex items-center gap-2 text-emerald-300">
              <span className="inline-block size-2 rounded-full bg-emerald-400" />
              <span>OPENSOURCEANYTHING.COM // SOVEREIGN LOCAL AI COMMONS</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 tabular-nums text-slate-300">
              <span className="text-cyan-300">500 S&amp;P REGISTRANTS INDEXED</span>
              <span className="text-slate-600">|</span>
              <span className="text-emerald-300">{verifiedCount} QUORUM 2/2 ARTIFACTS</span>
              <span className="text-slate-600">|</span>
              <span className="inline-flex items-center gap-1 text-slate-300">
                <GitBranch className="size-3 text-cyan-400" />
                {gitCommits} SIGNED LEDGER COMMITS
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-4 p-4 sm:p-5 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                <ShieldAlert className="size-3.5" />
                <span>WHY INCUMBENTS LOBBY AGAINST LOCAL OPEN-WEIGHT AI</span>
              </div>
              <h1 className="mt-2 font-display text-3xl font-bold text-balance text-slate-50 sm:text-4xl">
                THERE IS NO MORE MOAT.
              </h1>
              <p className="mt-1.5 text-sm text-pretty text-slate-300">
                $2.20 trillion/yr of S&amp;P 500 pricing power sits behind closed software workflows, statutory compliance forms, and dealer-locked machinery. Distributed local GPUs running open-weight models can clean-room specify, verify, and open-source those building blocks for the cost of household electricity.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <a
                  href="#live-verification-console"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-200 transition duration-150 hover:bg-emerald-500/25"
                >
                  <Zap className="size-3.5 text-emerald-400" />
                  <span>Commit Compute / Live Quorum Log</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenThesis}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-slate-900 px-3 py-1.5 font-mono text-xs text-cyan-200 transition duration-150 hover:border-cyan-400"
                >
                  <span>Read Full Open-Weight Thesis</span>
                  <ArrowUpRight className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Stark 4-Cell Macro Contrast Readout */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
                <div className="font-mono text-[10px] text-slate-400">S&amp;P 500 VALUATION</div>
                <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-slate-50">$54.38T</div>
                <div className="font-mono text-[10px] text-slate-500">11 GICS Sectors X-Rayed</div>
              </div>
              <div className="rounded-xl border border-amber-500/30 bg-slate-900/90 p-3">
                <div className="font-mono text-[10px] text-amber-300">COMPLEXITY RENT / YR</div>
                <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-amber-300">$2.20T/yr</div>
                <div className="font-mono text-[10px] text-slate-500">Gatekeeping &amp; SaaS tollbooths</div>
              </div>
              <div className="rounded-xl border border-emerald-500/35 bg-slate-900/90 p-3">
                <div className="font-mono text-[10px] text-emerald-300">HOME GPU ELECTRICITY</div>
                <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-emerald-300">~$112K</div>
                <div className="font-mono text-[10px] text-slate-500">Clean-room delta @ $0.16/kWh</div>
              </div>
              <div className="rounded-xl border border-cyan-500/35 bg-slate-900/90 p-3">
                <div className="font-mono text-[10px] text-cyan-300">LEGAL CLEAN-ROOM</div>
                <div className="mt-0.5 font-mono text-xl font-bold tabular-nums text-cyan-300">2-ROOM</div>
                <div className="font-mono text-[10px] text-slate-500">SEC/USPTO + Expired Patents</div>
              </div>
            </div>
          </div>
        </div>

        {/* Wikipedia-inspired Centered Portal Wordmark above Puzzle Sphere */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-slate-900/90 px-3 py-1 font-mono text-xs text-cyan-300">
            <Cpu className="size-3.5 text-emerald-400" />
            <span>THE FREE OPEN-ARCHITECTURE COMMONS</span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold text-balance text-slate-50 sm:text-4xl">
            OPENSOURCE<span className="text-cyan-400">ANYTHING</span>
          </h2>
          <p className="mx-auto mt-1 max-w-lg font-mono text-xs text-slate-400">
            Select an economic sector arc or drag the open-commons puzzle sphere below
          </p>
        </div>

        {/* Wikipedia Portal Radial Globe + 10 Symmetric Economic Pillars (5 Left, 5 Right) */}
        <div className="mt-5 grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_368px_1fr]">
          {/* Left Arc: Software, Financial & Data Moats */}
          <div className="order-2 flex flex-col gap-2.5 md:order-1">
            {leftPillars.map((pillar, idx) => {
              const stats = getPillarStats(pillar.id, pillar.sectorFilter);
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onMouseEnter={() => setHoveredPillarIdx(idx)}
                  onMouseLeave={() => setHoveredPillarIdx(null)}
                  onClick={() => {
                    if (pillar.flagshipTicker) {
                      onSelectCompany(pillar.flagshipTicker);
                    } else if (pillar.sectorFilter) {
                      onSectorChange(pillar.sectorFilter);
                      document.getElementById('sp500-atlas-table')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className={cn(
                    'group flex flex-col items-start rounded-lg border border-slate-800/90 bg-slate-900/75 px-3.5 py-2 text-left transition duration-150 hover:border-cyan-400/70 hover:bg-slate-900 md:items-end md:text-right',
                    ARC_OFFSETS_LEFT[idx]
                  )}
                >
                  <div className="flex items-center gap-1.5 font-display text-sm font-semibold text-cyan-300 group-hover:text-emerald-300">
                    <span>{pillar.title}</span>
                    {pillar.flagshipTicker && (
                      <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200">
                        {pillar.flagshipTicker}
                      </span>
                    )}
                    <ArrowUpRight className="size-3.5 opacity-60 group-hover:opacity-100" />
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[11px] tabular-nums text-slate-400">
                    <span className="text-emerald-400">{stats.avgOpenable}% open</span>
                    {' · '}
                    <span>{formatBillions(stats.totalCap)}</span>
                    {' · '}
                    <span className="text-slate-500">{pillar.glyph.replace(' // ', '/')}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center: Cyberpunk Incomplete Jigsaw Puzzle Globe */}
          <div className="order-1 flex flex-col items-center justify-center md:order-2">
            <CyberPuzzleGlobe
              highlightedPillarIndex={hoveredPillarIdx}
              size={360}
              verifiedCount={verifiedCount}
              localGpuHours={localGpuHours}
            />
          </div>

          {/* Right Arc: Physical Supply Chains, Expired Patents & Robotics */}
          <div className="order-3 flex flex-col gap-2.5">
            {rightPillars.map((pillar, idx) => {
              const stats = getPillarStats(pillar.id, pillar.sectorFilter);
              const globalIdx = idx + 5;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onMouseEnter={() => setHoveredPillarIdx(globalIdx)}
                  onMouseLeave={() => setHoveredPillarIdx(null)}
                  onClick={() => {
                    if (pillar.flagshipTicker) {
                      onSelectCompany(pillar.flagshipTicker);
                    } else if (pillar.sectorFilter) {
                      onSectorChange(pillar.sectorFilter);
                      document.getElementById('sp500-atlas-table')?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className={cn(
                    'group flex flex-col items-start rounded-lg border border-slate-800/90 bg-slate-900/75 px-3.5 py-2 text-left transition duration-150 hover:border-emerald-400/70 hover:bg-slate-900',
                    ARC_OFFSETS_RIGHT[idx]
                  )}
                >
                  <div className="flex items-center gap-1.5 font-display text-sm font-semibold text-emerald-300 group-hover:text-cyan-200">
                    <span>{pillar.title}</span>
                    {pillar.flagshipTicker && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200">
                        {pillar.flagshipTicker}
                      </span>
                    )}
                    <ArrowUpRight className="size-3.5 opacity-60 group-hover:opacity-100" />
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[11px] tabular-nums text-slate-400">
                    <span className="text-cyan-300">{stats.avgOpenable}% open</span>
                    {' · '}
                    <span>{formatBillions(stats.totalCap)}</span>
                    {' · '}
                    <span className="text-slate-500">{pillar.glyph.replace(' // ', '/')}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wikipedia-Style Centered Portal Search Bar & Sector Selector */}
        <div className="relative mx-auto mt-6 max-w-2xl">
          <div className="flex flex-col overflow-hidden rounded-xl border border-cyan-500/45 bg-slate-900/95 shadow-lg sm:flex-row">
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none ml-3.5 size-4 text-cyan-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Decompile any S&P 500 ticker, company, or supply chain (e.g. CRM, DE, SYY, ADP, NVDA)..."
                aria-label="Search S&P 500 companies and open-source capabilities"
                className="w-full bg-transparent px-3 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center border-t border-slate-800 sm:border-t-0 sm:border-l">
              <select
                value={selectedSector}
                onChange={(e) => onSectorChange(e.target.value)}
                aria-label="Filter by GICS Sector"
                className="h-full w-full bg-slate-950/80 px-3 py-2.5 font-mono text-xs text-cyan-300 focus:outline-none sm:w-48"
              >
                {SECTORS.map((s) => (
                  <option key={s} value={s}>
                    {s === 'ALL' ? 'All 500 Constituents' : s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {quickMatches.length > 0 && (
            <div className="mt-2 rounded-xl border border-slate-800 bg-slate-900/95 p-1.5 shadow-xl">
              <div className="px-2.5 py-1 font-mono text-[10px] text-slate-400">
                DIRECT X-RAY MATCHES ({quickMatches.length})
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {quickMatches.map((m) => (
                  <button
                    key={m.ticker}
                    type="button"
                    onClick={() => onSelectCompany(m.ticker)}
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 text-left transition duration-150 hover:bg-slate-800/90"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-cyan-300">{m.ticker}</span>
                        <span className="truncate text-xs font-medium text-slate-200">{m.legalName}</span>
                        {m.flagship && (
                          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
                            DEEP X-RAY
                          </span>
                        )}
                      </div>
                      <div className="truncate font-mono text-[10px] text-slate-400">
                        {m.moatSplit.alreadyOpenPct}% Open OSS + {m.moatSplit.cleanRoomGapPct}% Gap ·{' '}
                        {m.homeGpuHoursToReplicate.toLocaleString()} GPU hrs
                      </div>
                    </div>
                    <ArrowUpRight className="ml-2 size-3.5 shrink-0 text-cyan-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
            <span className="text-slate-500">Flagship Full Tear-Downs:</span>
            {(['CRM', 'ADP', 'MCO', 'SYY', 'DE'] as const).map((ticker) => (
              <button
                key={ticker}
                type="button"
                onClick={() => onSelectCompany(ticker)}
                className="rounded-md border border-slate-800 bg-slate-900/90 px-2.5 py-1 text-cyan-300 transition duration-150 hover:border-cyan-400/60 hover:text-emerald-300"
              >
                ${ticker}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
