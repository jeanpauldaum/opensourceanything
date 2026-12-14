import React, { useState } from 'react';
import { GLOBE_PILLARS, type SP500IndexEntry } from '@osa/shared';
import { Search, ArrowUpRight, ArrowRight } from 'lucide-react';
import { CyberPuzzleGlobe, PILLAR_ACCENTS } from './CyberPuzzleGlobe';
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

// 5 Apple-Store × USAFacts Pastel Flagship Solution Shelf Cards
const FLAGSHIP_SHELF: {
  ticker: string;
  eyebrow: string;
  title: string;
  solutionTag: string;
  lightBg: string;
  accentInk: string;
}[] = [
  {
    ticker: 'CRM',
    eyebrow: 'ENTERPRISE SAAS',
    title: 'Multi-Tenant CRM & CPQ',
    solutionTag: '91% open/gap · $4.8k local host',
    lightBg: 'bg-[#d8edff]/75 dark:bg-[#0071e3]/15',
    accentInk: '#0071e3'
  },
  {
    ticker: 'ADP',
    eyebrow: 'PAYROLL & TAX RAILS',
    title: 'IRS 15-T & Direct ACH',
    solutionTag: '88% open/gap · Zero float toll',
    lightBg: 'bg-[#efe6fe]/85 dark:bg-[#7f2fc0]/15',
    accentInk: '#7f2fc0'
  },
  {
    ticker: 'MCO',
    eyebrow: 'CREDIT & RATINGS',
    title: 'Public XBRL Risk Engine',
    solutionTag: '83% open/gap · Free EDGAR feed',
    lightBg: 'bg-[#ffe3f0]/80 dark:bg-[#e1197a]/15',
    accentInk: '#c7156b'
  },
  {
    ticker: 'SYY',
    eyebrow: 'COLD-CHAIN LOGISTICS',
    title: '80-Kitchen Co-op Depot',
    solutionTag: '$221k capex · 6 mo payback',
    lightBg: 'bg-[#fff1db]/90 dark:bg-[#f69e00]/15',
    accentInk: '#b64400'
  },
  {
    ticker: 'DE',
    eyebrow: 'PRECISION AG & ROS2',
    title: 'Expired-Patent RTK Kit',
    solutionTag: '$2.2k kit vs. $28k OEM lock',
    lightBg: 'bg-[#dcf5ec]/85 dark:bg-[#00d892]/15',
    accentInk: '#015341'
  }
];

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
        {/* Apple Store Floating Card + USAFacts Marker-Highlighted Stats & Multi-Hue KPIs */}
        <div className="apple-card p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-soft)] pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-[#e1197a]/10 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-[0.04em] uppercase text-[#e1197a]">
                CIVIC ATLAS
              </span>
              <span className="ox-label text-[var(--ink-secondary)]">
                OPENSOURCEANYTHING.COM // S&amp;P 500 OPEN SOLUTIONS &amp; AUTOMATION
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.03em] uppercase tabular-nums text-[var(--ink-muted)]">
              <span className="text-[#091baa] dark:text-[#68a1ff]">500 SEC REGISTRANTS</span>
              <span>·</span>
              <span className="text-[var(--accent-green)]">{verifiedCount} QUORUM 2/2 VERIFIED</span>
              <span>·</span>
              <span>{gitCommits} LEDGER COMMITS</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <div className="text-[12.5px] font-semibold tracking-[0.01em] text-[#b64400] dark:text-[#f69e00]">
                Open Economic Infrastructure
              </div>
              <h1 className="mt-1 q-head-hero text-3xl text-balance text-[var(--ink-primary)] sm:text-[42px]">
                <span className="usa-marker-sky">There is no more moat.</span>{' '}
                <span className="text-[var(--ink-muted)]">
                  Open solutions for every S&amp;P 500 business.
                </span>
              </h1>
              <p className="mt-3 max-w-2xl text-[15px] leading-[23px] text-pretty text-[var(--ink-secondary)]">
                Audited SEC 10-K and USPTO patent research mapping{' '}
                <span className="usa-marker-rose font-medium text-[var(--ink-primary)]">
                  $2.20T/yr of corporate complexity rent
                </span>{' '}
                into permissive software you can deploy today, clean-room local-AI specs, and regional supply-chain bills of materials.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="#live-verification-console"
                  className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--accent-blue)] px-5 text-[13px] font-medium text-white transition duration-150 hover:bg-[var(--accent-blue-hover)]"
                >
                  <span>Commit Local Compute</span>
                </a>
                <button
                  type="button"
                  onClick={onOpenThesis}
                  className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--line-strong)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium text-[var(--accent-blue)] transition duration-150 hover:bg-[var(--bg-well)]"
                >
                  <span>Read the Open-Weight Thesis</span>
                  <ArrowUpRight className="size-3.5" />
                </button>
              </div>
            </div>

            {/* 4 USAFacts × Apple Store Categorical Accent KPI Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[14px] bg-[#d8edff]/70 dark:bg-[#0071e3]/15 p-4">
                <div className="ox-label text-[#091baa] dark:text-[#68a1ff]">S&amp;P 500 AUDITED</div>
                <div className="mt-1 q-head text-2xl tabular-nums text-[#091baa] dark:text-white">$54.38T</div>
                <div className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">11 GICS Sectors Indexed</div>
              </div>

              <div className="rounded-[14px] bg-[#dcf5ec]/80 dark:bg-[#00d892]/15 p-4">
                <div className="ox-label text-[#015341] dark:text-[#00d892]">OPEN SOLUTION DELTA</div>
                <div className="mt-1 q-head text-2xl tabular-nums text-[#015341] dark:text-[#00d892]">~$112K</div>
                <div className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">Home GPU power @ $0.16/kWh</div>
              </div>

              <div className="rounded-[14px] bg-[#ffe3f0]/80 dark:bg-[#e1197a]/15 p-4">
                <div className="ox-label text-[#a3004f] dark:text-[#ff7ab5]">INCUMBENT RENT / YR</div>
                <div className="mt-1 q-head text-2xl tabular-nums text-[#810831] dark:text-[#ff7ab5]">$2.20T/yr</div>
                <div className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">Replaceable margin pool</div>
              </div>

              <div className="rounded-[14px] bg-[#efe6fe]/85 dark:bg-[#7f2fc0]/15 p-4">
                <div className="ox-label text-[#7f2fc0] dark:text-[#c49bff]">CLEAN-ROOM FIREWALL</div>
                <div className="mt-1 q-head text-2xl tabular-nums text-[#5b1b91] dark:text-[#d7baff]">2-ROOM</div>
                <div className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">SEC/USPTO + Expired Patents</div>
              </div>
            </div>
          </div>
        </div>

        {/* Apple-Style Two-Tone Section Lead above Wikipedia CAD Commons Sphere */}
        <div className="mt-8 text-center">
          <h2 className="q-head text-[22px] sm:text-[26px]">
            <span className="text-[#810831] dark:text-[#ff7ab5]">The Open Commons Sphere.</span>{' '}
            <span className="text-[var(--ink-muted)]">Every industry rebuilt piece by piece.</span>
          </h2>
        </div>

        {/* Wikipedia-Style Radial CAD Sphere + 10 Color-Coded Industry Solution Stacks */}
        <div className="mt-5 grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_368px_1fr]">
          {/* Left Arc: Software, Financial & Data Solution Stacks */}
          <div className="order-2 flex flex-col gap-2.5 md:order-1">
            {leftPillars.map((pillar, idx) => {
              const stats = getPillarStats(pillar.id, pillar.sectorFilter);
              const accent = PILLAR_ACCENTS[idx];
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
                    'group flex flex-col items-start rounded-[14px] border border-[var(--line-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-left shadow-[var(--card-shadow)] transition duration-150 hover:-translate-y-0.5 hover:shadow-[var(--card-shadow-hover)] md:items-end md:text-right',
                    ARC_OFFSETS_LEFT[idx]
                  )}
                >
                  <div className="flex items-center gap-2 text-[13.5px] q-head text-[var(--ink-primary)]">
                    <span
                      style={{ backgroundColor: accent.dot }}
                      className="inline-block size-2 rounded-full shrink-0"
                    />
                    <span>{pillar.title}</span>
                    {pillar.flagshipTicker && (
                      <span
                        style={{
                          backgroundColor: isDark ? accent.fillDark : accent.fillLight,
                          color: accent.stroke
                        }}
                        className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                      >
                        {pillar.flagshipTicker}
                      </span>
                    )}
                    <span style={{ color: accent.stroke }} className="font-mono text-xs">
                      ›
                    </span>
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                    <span style={{ color: accent.stroke }} className="font-medium">
                      {stats.avgOpenable}% open
                    </span>
                    {' · '}
                    <span className="text-[var(--ink-secondary)]">{formatBillions(stats.totalCap)}</span>
                    {' · '}
                    <span>{pillar.glyph.replace(' // ', '/')}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center: Multi-Accent CAD Wikipedia Puzzle Globe */}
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
          <div className="order-3 flex flex-col gap-2.5">
            {rightPillars.map((pillar, idx) => {
              const stats = getPillarStats(pillar.id, pillar.sectorFilter);
              const globalIdx = idx + 5;
              const accent = PILLAR_ACCENTS[globalIdx];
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
                    'group flex flex-col items-start rounded-[14px] border border-[var(--line-soft)] bg-[var(--bg-surface)] px-4 py-2.5 text-left shadow-[var(--card-shadow)] transition duration-150 hover:-translate-y-0.5 hover:shadow-[var(--card-shadow-hover)]',
                    ARC_OFFSETS_RIGHT[idx]
                  )}
                >
                  <div className="flex items-center gap-2 text-[13.5px] q-head text-[var(--ink-primary)]">
                    <span
                      style={{ backgroundColor: accent.dot }}
                      className="inline-block size-2 rounded-full shrink-0"
                    />
                    <span>{pillar.title}</span>
                    {pillar.flagshipTicker && (
                      <span
                        style={{
                          backgroundColor: isDark ? accent.fillDark : accent.fillLight,
                          color: accent.stroke
                        }}
                        className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                      >
                        {pillar.flagshipTicker}
                      </span>
                    )}
                    <span style={{ color: accent.stroke }} className="font-mono text-xs">
                      ›
                    </span>
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                    <span style={{ color: accent.stroke }} className="font-medium">
                      {stats.avgOpenable}% open
                    </span>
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

        {/* Unified Search Bar directly below Commons Sphere */}
        <div className="relative mx-auto mt-6 max-w-2xl">
          <div className="flex flex-col overflow-hidden rounded-full border border-[var(--line-strong)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] sm:flex-row">
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none ml-4 size-4 text-[var(--accent-blue)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search 500 tickers, open solution stacks, or supply chains (CRM, DE, SYY, ADP)..."
                aria-label="Search S&P 500 companies and open-source solutions"
                className="w-full bg-transparent px-3 py-3 text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
            </div>
            <div className="flex items-center border-t border-[var(--line-soft)] sm:border-t-0 sm:border-l">
              <select
                value={selectedSector}
                onChange={(e) => onSectorChange(e.target.value)}
                aria-label="Filter by GICS Sector"
                className="h-full w-full bg-[var(--bg-well)] px-4 py-2.5 font-mono text-[11px] tracking-[0.03em] uppercase text-[var(--ink-primary)] focus:outline-none sm:w-52"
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
            <div className="mt-2 rounded-[16px] border border-[var(--line-strong)] bg-[var(--bg-surface)] p-2 shadow-lg">
              <div className="px-2.5 py-1 ox-label text-[var(--ink-muted)]">
                MATCHED REGISTRANTS ({quickMatches.length})
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {quickMatches.map((m) => (
                  <button
                    key={m.ticker}
                    type="button"
                    onClick={() => onSelectCompany(m.ticker)}
                    className="flex items-center justify-between rounded-[10px] px-3 py-2 text-left transition duration-150 hover:bg-[var(--bg-well)]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[var(--accent-blue)]">
                          {m.ticker}
                        </span>
                        <span className="truncate text-xs q-head text-[var(--ink-primary)]">
                          {m.legalName}
                        </span>
                        {m.flagship && (
                          <span className="rounded-full bg-[var(--accent-green-bg)] px-2 py-0.5 font-mono text-[9.5px] text-[var(--accent-green)]">
                            BLUEPRINT
                          </span>
                        )}
                      </div>
                      <div className="truncate font-mono text-[10.5px] text-[var(--ink-muted)]">
                        {m.moatSplit.alreadyOpenPct}% Open OSS + {m.moatSplit.cleanRoomGapPct}% Spec ·{' '}
                        {m.homeGpuHoursToReplicate.toLocaleString()} GPU hrs
                      </div>
                    </div>
                    <ArrowUpRight className="ml-2 size-3.5 shrink-0 text-[var(--accent-blue)]" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Apple Store × USAFacts 5-Card Pastel Flagship Solution Shelf */}
        <div className="mt-9">
          <div className="mb-3.5 flex items-baseline justify-between">
            <h3 className="q-head text-[19px]">
              <span className="text-[var(--ink-primary)]">Flagship Solution Blueprints.</span>{' '}
              <span className="text-[var(--ink-muted)]">Five complete clean-room tear-downs ready to deploy.</span>
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {FLAGSHIP_SHELF.map((card) => (
              <button
                key={card.ticker}
                type="button"
                onClick={() => onSelectCompany(card.ticker)}
                className={cn(
                  'group flex flex-col justify-between rounded-[20px] p-4 text-left shadow-[var(--card-shadow)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[var(--card-shadow-hover)]',
                  card.lightBg
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      style={{ color: card.accentInk }}
                      className="font-mono text-[10px] font-semibold tracking-[0.05em] uppercase"
                    >
                      {card.eyebrow}
                    </span>
                    <span className="rounded-full bg-white/85 dark:bg-black/30 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#1d1d1f] dark:text-white">
                      {card.ticker}
                    </span>
                  </div>
                  <div className="mt-2 q-head text-[16px] leading-[1.24] text-[var(--ink-primary)]">
                    {card.title}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span className="font-mono text-[10.5px] text-[var(--ink-secondary)]">
                    {card.solutionTag}
                  </span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/90 dark:bg-white/15 text-[#1d1d1f] dark:text-white shadow-xs transition duration-150 group-hover:scale-105">
                    <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
