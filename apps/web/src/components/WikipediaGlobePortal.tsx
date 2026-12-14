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
    <section className="border-b border-[#1f2124] bg-[#0b0e12] text-[#dedede] ox-dot-matrix pt-7 pb-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Oxide Machined Institutional Thesis & Solution Masthead */}
        <div className="rounded-[4px] border border-[#1f2124] bg-[#131519] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f2124] pb-3">
            <div className="flex items-center gap-2.5">
              <span className="ox-fig-tag">FIG. 01</span>
              <span className="ox-label text-[#a3a4a5]">
                OPENSOURCEANYTHING.COM // S&amp;P 500 OPEN SOLUTIONS &amp; AUTOMATION ATLAS
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.04em] uppercase tabular-nums text-[#818284]">
              <span>500 SEC REGISTRANTS</span>
              <span className="text-[#303235]">/</span>
              <span className="text-[#00d892]">{verifiedCount} QUORUM 2/2 VERIFIED</span>
              <span className="text-[#303235]">/</span>
              <span>{gitCommits} LEDGER COMMITS</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <h1 className="ox-display text-3xl text-balance text-[#dedede] sm:text-[42px]">
                There is no more moat.{' '}
                <span className="text-[#818284]">
                  Deployable open solutions for every S&amp;P 500 business model.
                </span>
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-[22px] tracking-[0.01em] text-pretty text-[#a3a4a5]">
                An audited public-filings research terminal mapping $54.38T of corporate market cap into permissive software you can run today, clean-room local-AI specifications, expired public-domain utility patents, and regional supply-chain bills of materials.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <a
                  href="#live-verification-console"
                  className="ox-btn-phosphor inline-flex items-center gap-2 px-3.5"
                >
                  <span>~&gt; Commit Local Compute</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenThesis}
                  className="ox-btn-ghost inline-flex items-center gap-1.5 px-3.5"
                >
                  <span>Read Economic Research Brief</span>
                  <ArrowUpRight className="size-3.5 text-[#818284]" />
                </button>
              </div>
            </div>

            {/* 4 Machined Oxide Spec Cells (4px radius, 1px #1f2124 hairlines, zero drop shadow) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[4px] border border-[#1f2124] bg-[#181a1d] p-3.5">
                <div className="ox-label text-[#818284]">S&amp;P 500 COVERAGE</div>
                <div className="mt-1 font-mono text-2xl font-normal tabular-nums text-[#dedede]">$54.38T</div>
                <div className="mt-0.5 font-mono text-[11px] text-[#818284]">11 GICS Sectors Audited</div>
              </div>
              <div className="rounded-[4px] border border-[#1f2124] bg-[#181a1d] p-3.5">
                <div className="ox-label text-[#00d892]">OPEN SOLUTION DELTA</div>
                <div className="mt-1 font-mono text-2xl font-normal tabular-nums text-[#00d892]">~$112K</div>
                <div className="mt-0.5 font-mono text-[11px] text-[#818284]">Home GPU power @ $0.16/kWh</div>
              </div>
              <div className="rounded-[4px] border border-[#1f2124] bg-[#181a1d] p-3.5">
                <div className="ox-label text-[#818284]">INCUMBENT RENT / YR</div>
                <div className="mt-1 font-mono text-2xl font-normal tabular-nums text-[#dedede]">$2.20T/yr</div>
                <div className="mt-0.5 font-mono text-[11px] text-[#818284]">Replaceable margin pool</div>
              </div>
              <div className="rounded-[4px] border border-[#1f2124] bg-[#181a1d] p-3.5">
                <div className="ox-label text-[#818284]">CLEAN-ROOM PROTOCOL</div>
                <div className="mt-1 font-mono text-2xl font-normal tabular-nums text-[#dedede]">2-ROOM</div>
                <div className="mt-0.5 font-mono text-[11px] text-[#818284]">SEC/USPTO + Expired Patents</div>
              </div>
            </div>
          </div>
        </div>

        {/* Centered Portal Sub-Masthead above CAD Wikipedia Puzzle Sphere */}
        <div className="mt-7 text-center">
          <div className="inline-flex items-center gap-2">
            <span className="ox-fig-tag">COMMONS INDEX</span>
            <span className="ox-label text-[#818284]">10 INDUSTRY SOLUTION STACKS</span>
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
                    'group flex flex-col items-start rounded-[4px] border border-[#1f2124] bg-[#131519] px-3.5 py-2.5 text-left transition duration-150 hover:border-[#303235] hover:bg-[#181a1d] md:items-end md:text-right',
                    ARC_OFFSETS_LEFT[idx]
                  )}
                >
                  <div className="flex items-center gap-2 text-[13.5px] font-normal text-[#dedede] group-hover:text-[#00d892]">
                    <span>{pillar.title}</span>
                    {pillar.flagshipTicker && (
                      <span className="ox-fig-tag text-[#dedede]">{pillar.flagshipTicker}</span>
                    )}
                    <span className="font-mono text-xs text-[#818284] group-hover:text-[#00d892]">▸</span>
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] tabular-nums text-[#818284]">
                    <span className="text-[#00d892]">{stats.avgOpenable}% open</span>
                    {' · '}
                    <span className="text-[#a3a4a5]">{formatBillions(stats.totalCap)}</span>
                    {' · '}
                    <span>{pillar.glyph.replace(' // ', '/')}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center: Machined Monochrome CAD Wikipedia Puzzle Globe */}
          <div className="order-1 flex flex-col items-center justify-center md:order-2">
            <CyberPuzzleGlobe
              highlightedPillarIndex={hoveredPillarIdx}
              size={360}
              verifiedCount={verifiedCount}
              localGpuHours={localGpuHours}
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
                    'group flex flex-col items-start rounded-[4px] border border-[#1f2124] bg-[#131519] px-3.5 py-2.5 text-left transition duration-150 hover:border-[#303235] hover:bg-[#181a1d]',
                    ARC_OFFSETS_RIGHT[idx]
                  )}
                >
                  <div className="flex items-center gap-2 text-[13.5px] font-normal text-[#dedede] group-hover:text-[#00d892]">
                    <span>{pillar.title}</span>
                    {pillar.flagshipTicker && (
                      <span className="ox-fig-tag text-[#dedede]">{pillar.flagshipTicker}</span>
                    )}
                    <span className="font-mono text-xs text-[#818284] group-hover:text-[#00d892]">▸</span>
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] tabular-nums text-[#818284]">
                    <span className="text-[#00d892]">{stats.avgOpenable}% open</span>
                    {' · '}
                    <span className="text-[#a3a4a5]">{formatBillions(stats.totalCap)}</span>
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
          <div className="flex flex-col overflow-hidden rounded-[4px] border border-[#303235] bg-[#131519] sm:flex-row">
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none ml-3.5 size-4 text-[#818284]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search 500 tickers, open solution stacks, or supply chains (CRM, DE, SYY, ADP)..."
                aria-label="Search S&P 500 companies and open-source solutions"
                className="w-full bg-transparent px-3 py-2.5 text-[13.5px] text-[#dedede] placeholder:text-[#818284] focus:outline-none"
              />
            </div>
            <div className="flex items-center border-t border-[#1f2124] sm:border-t-0 sm:border-l">
              <select
                value={selectedSector}
                onChange={(e) => onSectorChange(e.target.value)}
                aria-label="Filter by GICS Sector"
                className="h-full w-full bg-[#181a1d] px-3 py-2.5 font-mono text-[11px] tracking-[0.04em] uppercase text-[#dedede] focus:outline-none sm:w-52"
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
            <div className="mt-1.5 rounded-[4px] border border-[#303235] bg-[#131519] p-1.5">
              <div className="px-2.5 py-1 ox-label text-[#818284]">
                MATCHED REGISTRANTS ({quickMatches.length})
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {quickMatches.map((m) => (
                  <button
                    key={m.ticker}
                    type="button"
                    onClick={() => onSelectCompany(m.ticker)}
                    className="flex items-center justify-between rounded-[2px] px-2.5 py-2 text-left transition duration-150 hover:bg-[#181a1d]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#00d892]">{m.ticker}</span>
                        <span className="truncate text-xs text-[#dedede]">{m.legalName}</span>
                        {m.flagship && (
                          <span className="rounded-[1px] bg-[#002923] px-1.5 py-0.5 font-mono text-[9.5px] text-[#00d892]">
                            SOLUTION BLUEPRINT
                          </span>
                        )}
                      </div>
                      <div className="truncate font-mono text-[10.5px] text-[#818284]">
                        {m.moatSplit.alreadyOpenPct}% Open OSS + {m.moatSplit.cleanRoomGapPct}% Spec ·{' '}
                        {m.homeGpuHoursToReplicate.toLocaleString()} GPU hrs
                      </div>
                    </div>
                    <ArrowUpRight className="ml-2 size-3.5 shrink-0 text-[#818284]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-[11px]">
            <span className="ox-label text-[#818284]">Flagship Solution Blueprints:</span>
            {(['CRM', 'ADP', 'MCO', 'SYY', 'DE'] as const).map((ticker) => (
              <button
                key={ticker}
                type="button"
                onClick={() => onSelectCompany(ticker)}
                className="rounded-[2px] border border-[#303235] bg-[#131519] px-2.5 py-1 text-[#dedede] transition duration-150 hover:border-[#00d892] hover:bg-[#002923] hover:text-[#00d892]"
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
