import React, { useState } from 'react';
import { GLOBE_PILLARS, type SP500IndexEntry } from '@osa/shared';
import { Search, ArrowUpRight } from 'lucide-react';
import { CyberPuzzleGlobe } from './CyberPuzzleGlobe';
import { cn, formatBillions } from '../lib/utils';

interface WikipediaGlobePortalProps {
  entries: SP500IndexEntry[];
  searchQuery: string;
  selectedSector: string;
  verifiedCount: number;
  localGpuHours: number;
  gitCommits: number;
  isDark?: boolean;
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

const ARC_OFFSETS_LEFT = ['md:pr-2', 'md:pr-8', 'md:pr-12', 'md:pr-8', 'md:pr-2'];
const ARC_OFFSETS_RIGHT = ['md:pl-2', 'md:pl-8', 'md:pl-12', 'md:pl-8', 'md:pl-2'];

export const WikipediaGlobePortal: React.FC<WikipediaGlobePortalProps> = ({
  entries,
  searchQuery,
  selectedSector,
  verifiedCount,
  localGpuHours,
  gitCommits,
  isDark = false,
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
    <section className="border-b border-[var(--line-soft)] bg-[var(--bg-page)] text-[var(--ink-primary)] cad-paper-grid pt-7 pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Institutional Thesis & Solution Masthead Card */}
        <div className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-soft)] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="ox-fig-tag">FIG. 01</span>
              <span className="ox-label text-[var(--ink-secondary)]">
                OPENSOURCEANYTHING.COM // S&amp;P 500 OPEN SOLUTIONS &amp; AUTOMATION ATLAS
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.04em] uppercase tabular-nums text-[var(--ink-muted)]">
              <span>500 SEC REGISTRANTS</span>
              <span>/</span>
              <span className="text-[var(--accent-green)]">{verifiedCount} QUORUM 2/2 VERIFIED</span>
              <span>/</span>
              <span>{gitCommits} LEDGER COMMITS</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <h1 className="q-head-hero text-3xl text-balance text-[var(--ink-primary)] sm:text-[42px]">
                There is no more moat.{' '}
                <span className="text-[var(--ink-muted)]">
                  Deployable open solutions for every S&amp;P 500 business model.
                </span>
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-[22px] text-pretty text-[var(--ink-secondary)]">
                An audited public-filings research terminal mapping $54.38T of corporate market cap into permissive software you can run today, clean-room local-AI specifications, expired public-domain utility patents, and regional supply-chain bills of materials.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <a
                  href="#live-verification-console"
                  className="inline-flex h-9 items-center gap-2 rounded-[6px] bg-[var(--cta-bg)] px-4 font-mono text-xs tracking-[0.04em] uppercase text-[var(--cta-ink)] transition duration-150 hover:opacity-90"
                >
                  <span>~&gt; Commit Local Compute</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenThesis}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border border-[var(--line-strong)] bg-[var(--bg-surface)] px-4 text-[13px] q-head text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-well)]"
                >
                  <span>Read Economic Research Brief</span>
                  <ArrowUpRight className="size-3.5 text-[var(--ink-muted)]" />
                </button>
              </div>
            </div>

            {/* 4 Institutional Spec Cells */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3.5">
                <div className="ox-label text-[var(--ink-muted)]">S&amp;P 500 COVERAGE</div>
                <div className="mt-1 q-head text-2xl tabular-nums text-[var(--ink-primary)]">$54.38T</div>
                <div className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">11 GICS Sectors Audited</div>
              </div>
              <div className="rounded-[6px] border border-[var(--accent-green-ring)] bg-[var(--accent-green-bg)] p-3.5">
                <div className="ox-label text-[var(--accent-green)]">OPEN SOLUTION DELTA</div>
                <div className="mt-1 q-head text-2xl tabular-nums text-[var(--accent-green)]">~$112K</div>
                <div className="mt-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
                  Home GPU power @ $0.16/kWh
                </div>
              </div>
              <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3.5">
                <div className="ox-label text-[var(--ink-muted)]">INCUMBENT RENT / YR</div>
                <div className="mt-1 q-head text-2xl tabular-nums text-[var(--ink-primary)]">$2.20T/yr</div>
                <div className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">Replaceable margin pool</div>
              </div>
              <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3.5">
                <div className="ox-label text-[var(--ink-muted)]">CLEAN-ROOM PROTOCOL</div>
                <div className="mt-1 q-head text-2xl tabular-nums text-[var(--ink-primary)]">2-ROOM</div>
                <div className="mt-0.5 font-mono text-[11px] text-[var(--ink-muted)]">SEC/USPTO + Expired Patents</div>
              </div>
            </div>
          </div>
        </div>

        {/* Centered Portal Sub-Masthead above Architectural CAD Wikipedia Puzzle Sphere */}
        <div className="mt-7 text-center">
          <div className="inline-flex items-center gap-2">
            <span className="ox-fig-tag">COMMONS INDEX</span>
            <span className="ox-label text-[var(--ink-muted)]">10 INDUSTRY SOLUTION STACKS</span>
          </div>
        </div>

        {/* Wikipedia-Style Radial CAD Sphere + 10 Symmetric Solution Stacks */}
        <div className="mt-4 grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_368px_1fr]">
          {/* Left Arc: Software, Financial & Data Solution Stacks */}
          <div className="order-2 flex flex-col gap-2 md:order-1">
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
                    'group flex flex-col items-start rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-left transition duration-150 hover:border-[var(--line-strong)] hover:bg-[var(--bg-well)] md:items-end md:text-right',
                    ARC_OFFSETS_LEFT[idx]
                  )}
                >
                  <div className="flex items-center gap-2 text-[13.5px] q-head text-[var(--ink-primary)] group-hover:text-[var(--accent-green)]">
                    <span>{pillar.title}</span>
                    {pillar.flagshipTicker && (
                      <span className="ox-fig-tag text-[var(--ink-primary)]">{pillar.flagshipTicker}</span>
                    )}
                    <span className="font-mono text-xs text-[var(--ink-muted)] group-hover:text-[var(--accent-green)]">
                      ▸
                    </span>
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                    <span className="text-[var(--accent-green)]">{stats.avgOpenable}% open</span>
                    {' · '}
                    <span className="text-[var(--ink-secondary)]">{formatBillions(stats.totalCap)}</span>
                    {' · '}
                    <span>{pillar.glyph.replace(' // ', '/')}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center: Architectural CAD Wikipedia Puzzle Globe */}
          <div className="order-1 flex flex-col items-center justify-center md:order-2">
            <CyberPuzzleGlobe
              highlightedPillarIndex={hoveredPillarIdx}
              size={360}
              verifiedCount={verifiedCount}
              localGpuHours={localGpuHours}
              isDark={isDark}
            />
          </div>

          {/* Right Arc: Physical Supply Chains, Expired Patents & Robotics Solutions */}
          <div className="order-3 flex flex-col gap-2">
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
                    'group flex flex-col items-start rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-left transition duration-150 hover:border-[var(--line-strong)] hover:bg-[var(--bg-well)]',
                    ARC_OFFSETS_RIGHT[idx]
                  )}
                >
                  <div className="flex items-center gap-2 text-[13.5px] q-head text-[var(--ink-primary)] group-hover:text-[var(--accent-green)]">
                    <span>{pillar.title}</span>
                    {pillar.flagshipTicker && (
                      <span className="ox-fig-tag text-[var(--ink-primary)]">{pillar.flagshipTicker}</span>
                    )}
                    <span className="font-mono text-xs text-[var(--ink-muted)] group-hover:text-[var(--accent-green)]">
                      ▸
                    </span>
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                    <span className="text-[var(--accent-green)]">{stats.avgOpenable}% open</span>
                    {' · '}
                    <span className="text-[var(--ink-secondary)]">{formatBillions(stats.totalCap)}</span>
                    {' · '}
                    <span>{pillar.glyph.replace(' // ', '/')}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified Portal Search & Sector Selector underneath Sphere */}
        <div className="relative mx-auto mt-6 max-w-2xl">
          <div className="flex flex-col overflow-hidden rounded-[8px] border border-[var(--line-strong)] bg-[var(--bg-surface)] sm:flex-row">
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none ml-3.5 size-4 text-[var(--ink-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search 500 tickers, open solution stacks, or supply chains (CRM, DE, SYY, ADP)..."
                aria-label="Search S&P 500 companies and open-source solutions"
                className="w-full bg-transparent px-3 py-2.5 text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
            </div>
            <div className="flex items-center border-t border-[var(--line-soft)] sm:border-t-0 sm:border-l">
              <select
                value={selectedSector}
                onChange={(e) => onSectorChange(e.target.value)}
                aria-label="Filter by GICS Sector"
                className="h-full w-full bg-[var(--bg-well)] px-3 py-2.5 font-mono text-[11px] tracking-[0.04em] uppercase text-[var(--ink-primary)] focus:outline-none sm:w-52"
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
            <div className="mt-1.5 rounded-[8px] border border-[var(--line-strong)] bg-[var(--bg-surface)] p-1.5">
              <div className="px-2.5 py-1 ox-label text-[var(--ink-muted)]">
                MATCHED REGISTRANTS ({quickMatches.length})
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {quickMatches.map((m) => (
                  <button
                    key={m.ticker}
                    type="button"
                    onClick={() => onSelectCompany(m.ticker)}
                    className="flex items-center justify-between rounded-[6px] px-2.5 py-2 text-left transition duration-150 hover:bg-[var(--bg-well)]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-medium text-[var(--accent-green)]">{m.ticker}</span>
                        <span className="truncate text-xs q-head text-[var(--ink-primary)]">{m.legalName}</span>
                        {m.flagship && (
                          <span className="rounded-[4px] bg-[var(--accent-green-bg)] px-1.5 py-0.5 font-mono text-[9.5px] text-[var(--accent-green)]">
                            BLUEPRINT
                          </span>
                        )}
                      </div>
                      <div className="truncate font-mono text-[10.5px] text-[var(--ink-muted)]">
                        {m.moatSplit.alreadyOpenPct}% Open OSS + {m.moatSplit.cleanRoomGapPct}% Spec ·{' '}
                        {m.homeGpuHoursToReplicate.toLocaleString()} GPU hrs
                      </div>
                    </div>
                    <ArrowUpRight className="ml-2 size-3.5 shrink-0 text-[var(--ink-muted)]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
            <span className="ox-label text-[var(--ink-muted)]">Flagship Solution Blueprints:</span>
            {(['CRM', 'ADP', 'MCO', 'SYY', 'DE'] as const).map((ticker) => (
              <button
                key={ticker}
                type="button"
                onClick={() => onSelectCompany(ticker)}
                className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[var(--ink-primary)] transition duration-150 hover:border-[var(--accent-green)] hover:bg-[var(--accent-green-bg)] hover:text-[var(--accent-green)]"
              >
                {ticker} ▸
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
