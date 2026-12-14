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
    <section
      id="sp500-atlas-table"
      className="overflow-hidden rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)]"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--line-soft)] bg-[var(--bg-page)] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="ox-label text-[var(--ink-muted)]">
            AUDITED PUBLIC-FILINGS COVERAGE // {filtered.length} CONSTITUENTS
          </div>
          <h2 className="mt-0.5 q-head text-[20px] text-[var(--ink-primary)]">
            S&amp;P 500 Open Solution &amp; Supply-Chain Ledger
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
            <span className="font-medium text-[var(--accent-green)]">■ Existing Permissive OSS</span>
            {' · '}
            <span className="font-medium text-[var(--accent-blue)]">■ Clean-Room Spec Delta</span>
            {' · '}
            <span className="text-[var(--ink-muted)]">■ Physical Capex / Active Patents</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyPhysical(!onlyPhysical)}
            className={cn(
              'rounded-[6px] border px-3 py-1.5 text-[12.5px] transition duration-150',
              onlyPhysical
                ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-ink)] q-head'
                : 'border-[var(--line-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-well)]'
            )}
          >
            {onlyPhysical ? 'Physical Supply Chains Only' : 'Filter: Physical Supply Chains'}
          </button>
          <button
            type="button"
            onClick={() => toggleSort('flagship')}
            className={cn(
              'rounded-[6px] border px-3 py-1.5 text-[12.5px] transition duration-150',
              sortField === 'flagship'
                ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-ink)] q-head'
                : 'border-[var(--line-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-well)]'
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
              <th className="px-5 py-3 font-normal">REGISTRANT / SEC CIK</th>
              <th className="px-3 py-3 font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort('marketCap')}
                  className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                >
                  MARKET CAP <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort('annualRent')}
                  className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                >
                  MARGIN POOL/YR <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="min-w-[240px] px-3 py-3 font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort('openablePct')}
                  className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                >
                  OPEN SOLUTION COVERAGE <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort('gpuHours')}
                  className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)]"
                >
                  LOCAL GPU DELTA <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-5 py-3 text-right font-normal">AUDIT STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-soft)]">
            {filtered.slice(0, visibleCount).map((row) => (
              <tr
                key={row.ticker}
                onClick={() => onSelectCompany(row.ticker)}
                className="cursor-pointer transition duration-150 hover:bg-[var(--bg-well)]"
              >
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex min-w-[46px] items-center justify-center rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-well)] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[var(--ink-primary)]">
                      {row.ticker}
                    </span>
                    <span className="q-head text-[14px] text-[var(--ink-primary)]">{row.legalName}</span>
                    {row.flagship && (
                      <span className="rounded-[4px] bg-[var(--accent-green-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-green)] ring-1 ring-inset ring-[var(--accent-green-ring)]">
                        FULL SOLUTION BLUEPRINT
                      </span>
                    )}
                    {row.isPhysicalHeavy && (
                      <span className="rounded-[4px] bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]">
                        SUPPLY-CHAIN BOM
                      </span>
                    )}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--ink-muted)]">
                    {row.sector} · {row.subIndustry} · CIK {row.cik}
                  </div>
                </td>

                <td className="px-3 py-3.5 font-mono text-[13px] tabular-nums text-[var(--ink-primary)]">
                  {formatBillions(row.marketCapBillions)}
                </td>

                <td className="px-3 py-3.5 font-mono text-[13px] tabular-nums text-[var(--ink-primary)]">
                  {formatBillions(row.estimatedAnnualRentBillions)}
                </td>

                <td className="px-3 py-3.5">
                  <div className="flex h-2 w-full overflow-hidden rounded-[2px] bg-[var(--bg-subtle)]">
                    <div
                      style={{ width: `${row.moatSplit.alreadyOpenPct}%` }}
                      className="bg-[var(--accent-green)]"
                    />
                    <div
                      style={{ width: `${row.moatSplit.cleanRoomGapPct}%` }}
                      className="bg-[var(--accent-blue)]"
                    />
                    <div
                      style={{ width: `${row.moatSplit.hardAtomsAndPatentsPct}%` }}
                      className="bg-[#c7c2b6]"
                    />
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-[10.5px] tabular-nums text-[var(--ink-secondary)]">
                    <span className="text-[var(--accent-green)]">{row.moatSplit.alreadyOpenPct}% OSS</span>
                    <span className="text-[var(--accent-blue)]">{row.moatSplit.cleanRoomGapPct}% Spec</span>
                    <span className="text-[var(--ink-muted)]">{row.moatSplit.hardAtomsAndPatentsPct}% Atoms</span>
                  </div>
                </td>

                <td className="px-3 py-3.5 font-mono tabular-nums">
                  <div className="text-[12.5px] text-[var(--ink-primary)]">
                    {row.homeGpuHoursToReplicate.toLocaleString()} hrs
                  </div>
                  <div className="text-[11px] text-[var(--accent-green)]">
                    {formatUsd(row.electricityCostUsd)} power
                  </div>
                </td>

                <td className="px-5 py-3.5 text-right">
                  {row.verificationTier === 'QUORUM_VERIFIED' ? (
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--bg-subtle)] px-2 py-1 font-mono text-[10.5px] text-[var(--ink-primary)]">
                      <span className="inline-block size-1.5 rounded-full bg-[var(--accent-green)]" />
                      2/2 VERIFIED
                    </span>
                  ) : row.verificationTier === 'PROVISIONAL' ? (
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--accent-amber-bg)] px-2 py-1 font-mono text-[10.5px] text-[var(--accent-amber)]">
                      <span className="inline-block size-1.5 rounded-full bg-[var(--accent-amber)]" />
                      1/2 PROVISIONAL
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ink-muted)]">
                      10-K QUEUED <ArrowUpRight className="size-3.5 text-[var(--accent-blue)]" />
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visibleCount < filtered.length && (
        <div className="border-t border-[var(--line-soft)] bg-[var(--bg-page)] p-3.5 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 50)}
            className="rounded-[6px] border border-[var(--line-strong)] bg-[var(--bg-surface)] px-4 py-2 text-[12.5px] q-head text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-well)]"
          >
            Show 50 More Registrants ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </section>
  );
};
