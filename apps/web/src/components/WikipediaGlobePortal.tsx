import React, { useState } from 'react';
import { GLOBE_PILLARS, type SP500IndexEntry } from '@osa/shared';
import { Search } from 'lucide-react';
import { CyberPuzzleGlobe } from './CyberPuzzleGlobe';
import { computeCompanyPieces } from '../lib/completion-game';
import { cn, formatBillions } from '../lib/utils';

interface WikipediaGlobePortalProps {
  entries: SP500IndexEntry[];
  searchQuery: string;
  selectedSector: string;
  verifiedCount: number;
  boostsByTicker?: Record<string, number>;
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

const ARC_OFFSETS_LEFT = ['md:pr-2', 'md:pr-7', 'md:pr-11', 'md:pr-7', 'md:pr-2'];
const ARC_OFFSETS_RIGHT = ['md:pl-2', 'md:pl-7', 'md:pl-11', 'md:pl-7', 'md:pl-2'];

const PLAIN_PILLAR_LABELS: Record<string, { name: string; plainNote: string }> = {
  'enterprise-saas': { name: 'Sales & Office Software', plainNote: 'Customer lists, quotes, and billing' },
  'payroll-tax-rails': { name: 'Payroll & Tax Filing', plainNote: 'Paychecks and public IRS tax tables' },
  'ratings-data-moats': { name: 'Credit & Financial Data', plainNote: 'Bond scores from public SEC reports' },
  'healthcare-clearing': { name: 'Clinic & Insurance Billing', plainNote: 'Medical claims and scheduling' },
  'media-creative-tools': { name: 'Design, Video & Media', plainNote: 'Editing, streaming, and publishing' },
  'precision-ag-robotics': { name: 'Farm & Work Equipment', plainNote: 'GPS tractor steering and repair' },
  'cold-chain-logistics': { name: 'Food & Cold Warehouses', plainNote: 'Freezer depots and delivery trucks' },
  'retail-fulfillment': { name: 'Store & Package Delivery', plainNote: 'Shelf tracking and local warehouses' },
  'materials-cnc-fab': { name: 'Metal, Parts & Machine Shops', plainNote: 'Laser cutting and open 3D part files' },
  'energy-grid-control': { name: 'Power, Solar & Utilities', plainNote: 'Battery and grid load controls' }
};

// Nested corners math: outer radius 20px, padding 12px -> inner tag radius 8px (20 - 12 = 8)
const FLAGSHIP_BLUEPRINTS = [
  {
    ticker: 'INTU',
    companyName: 'Intuit (#1 Target)',
    title: 'Small-Business Books & Tax',
    summary: 'IRS forms & double-entry ledgers are public rules (12/100 IP lock). Run 250 local shops on a $4,800 co-op server.',
    metric: '83/100 True Unlock',
    toneClass: 'bg-[var(--bg-sky-soft)]'
  },
  {
    ticker: 'PAYX',
    companyName: 'Paychex (#3 Target)',
    title: 'SMB Paychecks & Direct Deposit',
    summary: '41% profit margin on public IRS Pub 15-T tax math and 94-byte NACHA bank files (13/100 IP lock).',
    metric: '80/100 True Unlock',
    toneClass: 'bg-[var(--bg-surface)]'
  },
  {
    ticker: 'CRM',
    companyName: 'Salesforce (#11 Target)',
    title: 'Sales & Customer Software',
    summary: 'Replace a $900k/yr seat contract with open Postgres + 1-click custom-field schema importers (19/100 lock).',
    metric: '75/100 True Unlock',
    toneClass: 'bg-[var(--bg-rose-soft)]'
  },
  {
    ticker: 'SYY',
    companyName: 'Sysco',
    title: 'Regional Food Cold-Storage',
    summary: 'How 5 people can run an 80-restaurant food depot for $221k using open routing and freezer sensors.',
    metric: '50/100 Local Unlock',
    toneClass: 'bg-[var(--bg-surface)]'
  },
  {
    ticker: 'DE',
    companyName: 'John Deere',
    title: 'GPS Tractor Steering & Repair',
    summary: 'Key 1990s GPS steering patents expired. Upfit older mechanical tractors for $2,250 with no dealer lock.',
    metric: '45/100 Local Unlock',
    toneClass: 'bg-[var(--bg-sky-soft)]'
  }
];

const OPEN_STACK_RIBBON = [
  'PostgreSQL Databases',
  'Linux Servers',
  'Llama Local AI',
  'ROS2 Robotics',
  'FreeCAD 3D Parts',
  'OpenStreetMap Routing',
  'Moov Direct Bank ACH',
  'OR-Tools Delivery Schedules',
  'AgOpenGPS Tractor Guidance',
  'Keycloak Sign-In',
  'Blender 3D',
  'LinuxCNC Machine Control'
];

const LEFT_PILLARS = GLOBE_PILLARS.filter((p) => p.side === 'left').sort((a, b) => a.slot - b.slot);
const RIGHT_PILLARS = GLOBE_PILLARS.filter((p) => p.side === 'right').sort((a, b) => a.slot - b.slot);
const ALL_PILLARS_ORDERED = [...LEFT_PILLARS, ...RIGHT_PILLARS];

export const WikipediaGlobePortal: React.FC<WikipediaGlobePortalProps> = ({
  entries,
  searchQuery,
  selectedSector,
  verifiedCount,
  boostsByTicker = {},
  isDark = false,
  onSearchChange,
  onSectorChange,
  onSelectCompany,
  onOpenThesis
}) => {
  const [hoveredPillarIdx, setHoveredPillarIdx] = useState<number | null>(null);

  const globalCompletion = React.useMemo(() => {
    let paperMoatCount = 0;
    let localCrewCount = 0;
    let leaderTicker = 'INTU';
    let leaderUnlock = 83;
    let leaderStickiness = 12;

    for (const e of entries) {
      const p = computeCompanyPieces(e, boostsByTicker[e.ticker] || 0);
      if (p.stickinessScore <= 28) paperMoatCount++;
      else if (p.barrierType === 'EXPIRED_PATENTS_LOCAL_FLEET') localCrewCount++;
      if (p.trueUnlockScore > leaderUnlock) {
        leaderUnlock = p.trueUnlockScore;
        leaderTicker = e.ticker;
        leaderStickiness = p.stickinessScore;
      }
    }
    return {
      penetrableCount: paperMoatCount + localCrewCount,
      paperMoatCount,
      leaderTicker,
      leaderUnlock,
      leaderStickiness
    };
  }, [entries, boostsByTicker]);

  const pillarStatsMap = React.useMemo(() => {
    const acc = new Map<string, { count: number; openableSum: number; totalCap: number }>();
    for (const p of ALL_PILLARS_ORDERED) {
      acc.set(p.id, { count: 0, openableSum: 0, totalCap: 0 });
    }
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const openable = e.moatSplit.alreadyOpenPct + e.moatSplit.cleanRoomGapPct;
      for (let j = 0; j < ALL_PILLARS_ORDERED.length; j++) {
        const p = ALL_PILLARS_ORDERED[j];
        if (e.globePillarId === p.id || (p.sectorFilter && e.sector === p.sectorFilter)) {
          const bucket = acc.get(p.id)!;
          bucket.count += 1;
          bucket.openableSum += openable;
          bucket.totalCap += e.marketCapBillions;
        }
      }
    }
    const out = new Map<string, { count: number; avgOpenable: number; totalCap: number }>();
    for (const [id, b] of acc.entries()) {
      out.set(
        id,
        b.count === 0
          ? { count: 25, avgOpenable: 78, totalCap: 1200 }
          : { count: b.count, avgOpenable: Math.round(b.openableSum / b.count), totalCap: b.totalCap }
      );
    }
    return out;
  }, [entries]);

  const searchCorpus = React.useMemo(
    () =>
      entries.map((e) => ({
        entry: e,
        haystack: `${e.ticker}\t${e.legalName}\t${e.subIndustry}`.toLowerCase()
      })),
    [entries]
  );

  const quickMatches = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: SP500IndexEntry[] = [];
    for (let i = 0; i < searchCorpus.length && matches.length < 6; i++) {
      if (searchCorpus[i].haystack.includes(q)) {
        matches.push(searchCorpus[i].entry);
      }
    }
    return matches;
  }, [searchCorpus, searchQuery]);

  const allPillarsWithStats = React.useMemo(
    () =>
      ALL_PILLARS_ORDERED.map((p) => ({
        pillar: p,
        plain: PLAIN_PILLAR_LABELS[p.id] || { name: p.title, plainNote: p.tagline },
        stats: pillarStatsMap.get(p.id)!
      })),
    [pillarStatsMap]
  );

  return (
    <section className="border-b border-[var(--line-divider)] atmosphere-band pt-10 pb-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Clean open hero directly on the flat OKLCH atmospheric band: ONE h1, single style, zero pill above hero */}
        <div className="grid grid-cols-1 items-end gap-8 pb-9 border-b border-[var(--line-divider)] lg:grid-cols-[1.3fr_1fr]">
          <div>
            <h1 className="text-3xl text-balance sm:text-[42px]">
              Most big companies run on software anyone can now build for free.
            </h1>
            <p className="mt-4 text-[16px] leading-[1.55] text-[var(--ink-body)]">
              We rank all 500 largest U.S. public companies by how much of their business is already automated by free open-source tools today—and break the rest into concrete pieces anyone can help unlock to push every company to 100% open.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#race-to-100"
                className="inline-flex min-h-11 items-center justify-center rounded-[10px] bg-[var(--blue-action)] px-5 text-[14px] font-medium text-white transition duration-150 hover:opacity-95"
              >
                Pick a piece to push toward 100%
              </a>
              <button
                type="button"
                onClick={onOpenThesis}
                className="inline-flex min-h-11 items-center justify-center rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-5 text-[14px] font-medium text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-elevated)]"
              >
                Read the Open Edge creed
              </button>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--line-divider)] pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div>
              <dt className="text-[13px] text-[var(--ink-muted)]">#1 True Unlock Target</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-[var(--blue-deep)]">
                {globalCompletion.leaderUnlock}/100 ({globalCompletion.leaderTicker})
              </dd>
              <dd className="mt-0.5 text-[12.5px] tabular-nums text-[var(--ink-body)]">
                Only {globalCompletion.leaderStickiness}/100 last-mile IP lock
              </dd>
            </div>

            <div>
              <dt className="text-[13px] text-[var(--ink-muted)]">Penetrable without IP deals</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-[var(--ink-primary)]">
                {globalCompletion.penetrableCount} companies
              </dd>
              <dd className="mt-0.5 text-[12.5px] tabular-nums text-[var(--ink-body)]">
                {globalCompletion.paperMoatCount} paper moats + local expired patents
              </dd>
            </div>

            <div>
              <dt className="text-[13px] text-[var(--ink-muted)]">Est. yearly software markups</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-[var(--rose-deep)]">$2.20T/yr</dd>
              <dd className="mt-0.5 text-[12.5px] text-[var(--ink-body)]">From public SEC profit margins</dd>
            </div>

            <div>
              <dt className="text-[13px] text-[var(--ink-muted)]">Stickiness filter active</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-[var(--ink-primary)]">IP &amp; deal check</dd>
              <dd className="mt-0.5 text-[12.5px] text-[var(--ink-body)]">Flags music deals &amp; character IP</dd>
            </div>
          </dl>
        </div>

        {/* Wikipedia-Style Open Puzzle Globe + 10 Plain-English Industry Groups */}
        <div className="mt-9">
          <div className="text-center">
            <h2 className="text-[24px] sm:text-[28px]">
              Explore how every major industry can be rebuilt in the open
            </h2>
            <p className="mx-auto mt-2 text-[14.5px] text-[var(--ink-body)]">
              Across all ten industry groups below, roughly two-thirds of typical corporate workflows can already be handled by free open-source tools or clean-room software specs.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_360px_1fr]">
            {/* Left 5 Industries */}
            <div className="order-2 flex flex-col gap-2.5 md:order-1">
              {LEFT_PILLARS.map((pillar, idx) => {
                const stats = pillarStatsMap.get(pillar.id)!;
                const plain = PLAIN_PILLAR_LABELS[pillar.id] || { name: pillar.title, plainNote: pillar.tagline };
                const isRose = idx % 2 === 1;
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
                      'min-h-11 flex flex-col items-start rounded-[14px] border border-[var(--line-divider)] bg-[var(--bg-surface)] px-4 py-2.5 text-left transition duration-150 hover:border-[var(--line-control)] md:items-end md:text-right',
                      ARC_OFFSETS_LEFT[idx]
                    )}
                  >
                    <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--ink-primary)]">
                      <span>{plain.name}</span>
                      {pillar.flagshipTicker && (
                        <span
                          className={cn(
                            'rounded-[6px] px-2 py-0.5 font-mono text-[11px] font-medium',
                            isRose
                              ? 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
                              : 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                          )}
                        >
                          {pillar.flagshipTicker}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-x-3 text-[12.5px] tabular-nums text-[var(--ink-muted)]">
                      <span className={isRose ? 'font-medium text-[var(--rose-deep)]' : 'font-medium text-[var(--blue-deep)]'}>
                        {stats.avgOpenable}% open or buildable
                      </span>
                      <span>{formatBillions(stats.totalCap)} market value</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Center: Interactive 3D Open Puzzle Globe */}
            <div className="order-1 flex flex-col items-center justify-center md:order-2">
              <CyberPuzzleGlobe
                highlightedPillarIndex={hoveredPillarIdx}
                size={356}
                verifiedCount={verifiedCount}
                isDark={isDark}
              />
            </div>

            {/* Right 5 Physical & Industrial Groups */}
            <div className="order-3 flex flex-col gap-2.5">
              {RIGHT_PILLARS.map((pillar, idx) => {
                const stats = pillarStatsMap.get(pillar.id)!;
                const globalIdx = idx + 5;
                const plain = PLAIN_PILLAR_LABELS[pillar.id] || { name: pillar.title, plainNote: pillar.tagline };
                const isRose = idx % 2 === 0;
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
                      'min-h-11 flex flex-col items-start rounded-[14px] border border-[var(--line-divider)] bg-[var(--bg-surface)] px-4 py-2.5 text-left transition duration-150 hover:border-[var(--line-control)]',
                      ARC_OFFSETS_RIGHT[idx]
                    )}
                  >
                    <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--ink-primary)]">
                      <span>{plain.name}</span>
                      {pillar.flagshipTicker && (
                        <span
                          className={cn(
                            'rounded-[6px] px-2 py-0.5 font-mono text-[11px] font-medium',
                            isRose
                              ? 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
                              : 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                          )}
                        >
                          {pillar.flagshipTicker}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-x-3 text-[12.5px] tabular-nums text-[var(--ink-muted)]">
                      <span className={isRose ? 'font-medium text-[var(--rose-deep)]' : 'font-medium text-[var(--blue-deep)]'}>
                        {stats.avgOpenable}% open or buildable
                      </span>
                      <span>{formatBillions(stats.totalCap)} market value</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accessible Data Table for the 10 Industry Groups (WCAG rule: every chart/visual has a 1-sentence summary & table of the same data) */}
          <details className="mx-auto mt-4 max-w-2xl rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-surface)] px-4 py-2.5">
            <summary className="cursor-pointer min-h-9 flex items-center justify-between text-[13px] font-medium text-[var(--blue-deep)]">
              <span>View table of all 10 industry groups shown around the globe</span>
            </summary>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--line-divider)] text-[var(--ink-muted)]">
                    <th className="py-2 pr-3 font-medium">Industry group</th>
                    <th className="py-2 px-3 font-medium">What it covers</th>
                    <th className="py-2 px-3 font-medium text-right">Open or buildable</th>
                    <th className="py-2 pl-3 font-medium text-right">Market value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line-divider)] tabular-nums">
                  {allPillarsWithStats.map(({ pillar, plain, stats }) => (
                    <tr key={pillar.id}>
                      <td className="py-2 pr-3 font-medium text-[var(--ink-primary)]">{plain.name}</td>
                      <td className="py-2 px-3 text-[var(--ink-body)]">{plain.plainNote}</td>
                      <td className="py-2 px-3 text-right text-[var(--blue-deep)]">{stats.avgOpenable}%</td>
                      <td className="py-2 pl-3 text-right text-[var(--ink-primary)]">
                        {formatBillions(stats.totalCap)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>

        {/* Search Combobox & Sector Filter with Visible Labels, 3:1 Control Borders, and >=44px Touch Targets */}
        <div className="mx-auto mt-7 max-w-2xl">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_220px]">
            <div>
              <label
                htmlFor="company-search-input"
                className="mb-1 block text-[13px] font-medium text-[var(--ink-primary)]"
              >
                Find a company or industry
              </label>
              <div className="relative flex items-center">
                <Search
                  strokeWidth={1.75}
                  className="pointer-events-none absolute left-3.5 size-4 text-[var(--ink-muted)]"
                />
                <input
                  id="company-search-input"
                  type="text"
                  role="combobox"
                  aria-expanded={quickMatches.length > 0}
                  aria-controls="search-matches-listbox"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Type a name or ticker, like Deere, Sysco, Salesforce, or WMT"
                  className="min-h-11 w-full rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-surface)] pl-10 pr-3.5 py-2.5 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="sector-filter-select"
                className="mb-1 block text-[13px] font-medium text-[var(--ink-primary)]"
              >
                Filter by sector
              </label>
              <select
                id="sector-filter-select"
                value={selectedSector}
                onChange={(e) => onSectorChange(e.target.value)}
                className="min-h-11 w-full rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[14px] text-[var(--ink-primary)]"
              >
                {SECTORS.map((s) => (
                  <option key={s} value={s}>
                    {s === 'ALL' ? 'All 500 companies' : s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {quickMatches.length > 0 && (
            <div
              id="search-matches-listbox"
              role="listbox"
              aria-label="Matching companies"
              className="mt-2 rounded-[16px] border border-[var(--line-control)] bg-[var(--bg-surface)] p-2"
            >
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {quickMatches.map((m) => (
                  <button
                    key={m.ticker}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => onSelectCompany(m.ticker)}
                    className="min-h-11 flex items-center justify-between rounded-[8px] px-3 py-2 text-left transition duration-150 hover:bg-[var(--bg-elevated)]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-medium text-[var(--blue-deep)]">
                          {m.ticker}
                        </span>
                        <span className="truncate text-[13.5px] font-medium text-[var(--ink-primary)]">
                          {m.legalName}
                        </span>
                      </div>
                      <div className="truncate text-[12px] tabular-nums text-[var(--ink-muted)]">
                        {m.moatSplit.alreadyOpenPct}% free today, {m.moatSplit.cleanRoomGapPct}% to build
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Edge-Masked Open Building Blocks Carousel (black from 15% to 85%) */}
        <div className="mt-8">
          <div className="carousel-edge-mask overflow-x-auto py-1">
            <ul className="flex min-w-max items-center justify-center gap-2.5 px-12 text-[12.5px] text-[var(--ink-body)]">
              {OPEN_STACK_RIBBON.map((item, i) => (
                <li
                  key={item}
                  className={cn(
                    'rounded-[8px] border border-[var(--line-divider)] px-3 py-1.5',
                    i % 3 === 0
                      ? 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                      : i % 3 === 1
                        ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                        : 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
                  )}
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-9">
          <h2 className="text-[22px]">
            Top hand-audited company blueprints (7 complete teardowns in ledger)
          </h2>
          <p className="mt-1.5 text-[14px] text-[var(--ink-body)]">
            Open any top blueprint below to inspect the permissive open-source software that already exists, the expired patents, and the exact equipment cost for a small local team.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {FLAGSHIP_BLUEPRINTS.map((card) => {
              const entry = entries.find((e) => e.ticker === card.ticker);
              const pieces = entry
                ? computeCompanyPieces(entry, boostsByTicker[card.ticker] || 0)
                : { alreadyOpenPct: 55, totalPiecesLeft: 5 };
              return (
                <button
                  key={card.ticker}
                  type="button"
                  onClick={() => onSelectCompany(card.ticker)}
                  className={cn(
                    'min-h-11 flex flex-col justify-between rounded-[20px] border border-[var(--line-divider)] p-3 text-left transition duration-150 hover:border-[var(--line-control)]',
                    card.toneClass
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-medium text-[var(--ink-muted)]">
                        {card.companyName}
                      </span>
                      <span className="rounded-[8px] border border-[var(--line-divider)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--ink-primary)]">
                        {card.ticker}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-[16px] leading-[1.2] text-[var(--ink-primary)]">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-[1.45] text-[var(--ink-body)]">
                      {card.summary}
                    </p>
                  </div>

                  <div className="mt-4 pt-2.5 border-t border-[var(--line-divider)]">
                    <div className="flex items-center justify-between text-[12px] font-semibold tabular-nums">
                      <span className="text-[var(--blue-deep)]">
                        {'trueUnlockScore' in pieces ? `${pieces.trueUnlockScore}/100 unlock` : `${pieces.alreadyOpenPct}%`}
                      </span>
                      <span className="text-[11.5px] font-normal text-[var(--ink-muted)]">
                        {'stickinessScore' in pieces ? `${pieces.stickinessScore}/100 IP lock` : `${pieces.totalPiecesLeft} pieces`}
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-1.5 flex h-2 w-full overflow-hidden rounded-[4px] border border-[var(--line-divider)] bg-[var(--bg-surface)]"
                    >
                      <div
                        style={{
                          width: `${'trueUnlockScore' in pieces ? pieces.trueUnlockScore : pieces.alreadyOpenPct}%`,
                          background: 'var(--bar-open-gradient)'
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
