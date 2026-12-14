import React, { useMemo, useState } from 'react';
import type { SP500IndexEntry } from '@osa/shared';
import { ArrowUpDown, ArrowUpRight } from 'lucide-react';
import { cn, formatBillions, formatUsd } from '../lib/utils';

interface Sp500AtlasTableProps {
  entries: SP500IndexEntry[];
  searchQuery: string;
  selectedSector: string;
  onSelectCompany: (ticker: string) => void;
}

type SortField = 'flagship' | 'marketCap' | 'annualRent' | 'openablePct' | 'gpuHours';

// USAFacts Categorical GICS Sector Dot Colors
const SECTOR_DOTS: Record<string, string> = {
  'Information Technology': '#0071e3',
  Financials: '#091baa',
  Industrials: '#015341',
  'Health Care': '#e1197a',
  'Consumer Staples': '#1b8a5a',
  'Consumer Discretionary': '#7f2fc0',
  'Communication Services': '#b64400',
  Energy: '#c25e00',
  Materials: '#810831',
  Utilities: '#2563eb',
  'Real Estate': '#6e6e73'
};

export const Sp500AtlasTable: React.FC<Sp500AtlasTableProps> = ({
  entries,
  searchQuery,
  selectedSector,
  onSelectCompany
}) => {
  const [sortField, setSortField] = useState<SortField>('flagship');
  const [sortAsc, setSortAsc] = useState(false);
  const [visibleCount, setVisibleCount] = useState(35);
  const [onlyPhysical, setOnlyPhysical] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries
      .filter((e) => {
        if (selectedSector !== 'ALL' && e.sector !== selectedSector) return false;
        if (onlyPhysical && !e.isPhysicalHeavy) return false;
        if (!q) return true;
        return (
          e.ticker.toLowerCase().includes(q) ||
          e.legalName.toLowerCase().includes(q) ||
          e.subIndustry.toLowerCase().includes(q) ||
          e.sector.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const dir = sortAsc ? 1 : -1;
        if (sortField === 'flagship') {
          if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
          return b.marketCapBillions - a.marketCapBillions;
        }
        if (sortField === 'marketCap') return (a.marketCapBillions - b.marketCapBillions) * dir;
        if (sortField === 'annualRent')
          return (a.estimatedAnnualRentBillions - b.estimatedAnnualRentBillions) * dir;
        if (sortField === 'openablePct') {
          const oa = a.moatSplit.alreadyOpenPct + a.moatSplit.cleanRoomGapPct;
          const ob = b.moatSplit.alreadyOpenPct + b.moatSplit.cleanRoomGapPct;
          return (oa - ob) * dir;
        }
        return (a.homeGpuHoursToReplicate - b.homeGpuHoursToReplicate) * dir;
      });
  }, [entries, searchQuery, selectedSector, onlyPhysical, sortField, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <section id="sp500-atlas-table" className="apple-card overflow-hidden">
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--line-soft)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="ox-label text-[#e1197a]">
            AUDITED PUBLIC-FILINGS COVERAGE // {filtered.length} CONSTITUENTS
          </div>
          <h2 className="mt-0.5 q-head text-[20px]">
            <span className="text-[var(--ink-primary)]">S&amp;P 500 Ledger.</span>{' '}
            <span className="text-[var(--ink-muted)]">Open solution &amp; supply-chain index.</span>
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-3 text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#015341] dark:text-[#00d892]">
              <span className="inline-block size-2.5 rounded-[2px] bg-[#1b8a5a]" />
              Existing Permissive OSS
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0071e3]">
              <span className="inline-block size-2.5 rounded-[2px] bg-[#68a1ff]" />
              Clean-Room Spec Delta
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#a3004f] dark:text-[#ff7ab5]">
              <span className="inline-block size-2.5 rounded-[2px] bg-[#e1197a]/75" />
              Physical Capex / Active Patents
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyPhysical(!onlyPhysical)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition duration-150',
              onlyPhysical
                ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                : 'border-[var(--line-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-page)]'
            )}
          >
            {onlyPhysical ? 'Physical Supply Chains Only' : 'Filter: Physical Supply Chains'}
          </button>
          <button
            type="button"
            onClick={() => toggleSort('flagship')}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition duration-150',
              sortField === 'flagship'
                ? 'border-[var(--accent-blue)] bg-[var(--accent-blue)] text-white'
                : 'border-[var(--line-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-page)]'
            )}
          >
            Solution Blueprints First
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--line-soft)] bg-[var(--bg-well)] font-mono text-[11px] uppercase tracking-[0.04em] text-[var(--ink-muted)]">
              <th className="px-5 py-3 font-medium">REGISTRANT / SEC CIK</th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('marketCap')}
                  className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                >
                  MARKET CAP <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('annualRent')}
                  className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                >
                  MARGIN POOL/YR <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="min-w-[240px] px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('openablePct')}
                  className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                >
                  OPEN SOLUTION COVERAGE <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('gpuHours')}
                  className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                >
                  LOCAL GPU DELTA <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-5 py-3 text-right font-medium">AUDIT STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-soft)]">
            {filtered.slice(0, visibleCount).map((row) => {
              const sectorDot = SECTOR_DOTS[row.sector] || '#0071e3';
              return (
                <tr
                  key={row.ticker}
                  onClick={() => onSelectCompany(row.ticker)}
                  className="cursor-pointer transition duration-150 hover:bg-[var(--bg-page)]"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        style={{ borderColor: `${sectorDot}33`, color: sectorDot }}
                        className="inline-flex min-w-[48px] items-center justify-center rounded-full border bg-[var(--bg-page)] px-2.5 py-0.5 font-mono text-[11.5px] font-semibold"
                      >
                        {row.ticker}
                      </span>
                      <span className="q-head text-[14px] text-[var(--ink-primary)]">{row.legalName}</span>
                      {row.flagship && (
                        <span className="rounded-full bg-[var(--accent-green-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-green)]">
                          FULL BLUEPRINT
                        </span>
                      )}
                      {row.isPhysicalHeavy && (
                        <span className="rounded-full bg-[#efe6fe]/80 dark:bg-[#7f2fc0]/20 px-2 py-0.5 font-mono text-[10px] font-medium text-[#7f2fc0] dark:text-[#c49bff]">
                          SUPPLY-CHAIN BOM
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-[var(--ink-muted)]">
                      <span
                        style={{ backgroundColor: sectorDot }}
                        className="inline-block size-1.5 rounded-full"
                      />
                      <span>
                        {row.sector} · {row.subIndustry} · CIK {row.cik}
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 font-mono text-[13px] tabular-nums text-[var(--ink-primary)]">
                    {formatBillions(row.marketCapBillions)}
                  </td>

                  <td className="px-3 py-3.5 font-mono text-[13px] font-medium tabular-nums text-[#810831] dark:text-[#ff7ab5]">
                    {formatBillions(row.estimatedAnnualRentBillions)}
                  </td>

                  <td className="px-3 py-3.5">
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        style={{ width: `${row.moatSplit.alreadyOpenPct}%` }}
                        className="bg-[#1b8a5a]"
                      />
                      <div
                        style={{ width: `${row.moatSplit.cleanRoomGapPct}%` }}
                        className="bg-[#68a1ff]"
                      />
                      <div
                        style={{ width: `${row.moatSplit.hardAtomsAndPatentsPct}%` }}
                        className="bg-[#e1197a]/70"
                      />
                    </div>
                    <div className="mt-1 flex justify-between font-mono text-[10.5px] tabular-nums">
                      <span className="font-medium text-[#015341] dark:text-[#00d892]">
                        {row.moatSplit.alreadyOpenPct}% OSS
                      </span>
                      <span className="font-medium text-[#0071e3]">
                        {row.moatSplit.cleanRoomGapPct}% Spec
                      </span>
                      <span className="text-[#a3004f] dark:text-[#ff7ab5]">
                        {row.moatSplit.hardAtomsAndPatentsPct}% Atoms
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 font-mono tabular-nums">
                    <div className="text-[12.5px] text-[var(--ink-primary)]">
                      {row.homeGpuHoursToReplicate.toLocaleString()} hrs
                    </div>
                    <div className="text-[11px] font-medium text-[var(--accent-green)]">
                      {formatUsd(row.electricityCostUsd)} power
                    </div>
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    {row.verificationTier === 'QUORUM_VERIFIED' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-green-bg)] px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[var(--accent-green)]">
                        <span className="inline-block size-1.5 rounded-full bg-[#1b8a5a]" />
                        2/2 VERIFIED
                      </span>
                    ) : row.verificationTier === 'PROVISIONAL' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-amber-bg)] px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[var(--accent-amber)]">
                        <span className="inline-block size-1.5 rounded-full bg-[var(--accent-amber)]" />
                        1/2 PROVISIONAL
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#0071e3]">
                        10-K QUEUED <ArrowUpRight className="size-3.5" />
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {visibleCount < filtered.length && (
        <div className="border-t border-[var(--line-soft)] bg-[var(--bg-surface)] p-4 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 50)}
            className="rounded-full border border-[var(--line-strong)] bg-[var(--bg-surface)] px-5 py-2 text-[13px] font-medium text-[var(--accent-blue)] transition duration-150 hover:bg-[var(--bg-page)]"
          >
            Show 50 More Registrants ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </section>
  );
};
