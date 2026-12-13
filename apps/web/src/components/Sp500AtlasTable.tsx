import React, { useMemo, useState } from 'react';
import type { SP500IndexEntry } from '@osa/shared';
import { ArrowUpDown, ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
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
          return (b.marketCapBillions - a.marketCapBillions);
        }
        if (sortField === 'marketCap') return (a.marketCapBillions - b.marketCapBillions) * dir;
        if (sortField === 'annualRent') return (a.estimatedAnnualRentBillions - b.estimatedAnnualRentBillions) * dir;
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
    <section id="sp500-atlas-table" className="rounded-xl border border-slate-800 bg-slate-900/70">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-100">
            S&amp;P 500 Moat Decomposition Index ({filtered.length} Constituents)
          </h2>
          <p className="text-xs text-slate-400">
            Every public company split into{' '}
            <span className="text-emerald-400">Already Permissive OSS</span> ·{' '}
            <span className="text-cyan-300">Clean-Room Local-AI Gap</span> ·{' '}
            <span className="text-amber-300">Hard Atoms / Active Patents / Charters</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyPhysical(!onlyPhysical)}
            className={cn(
              'rounded-lg border px-3 py-1.5 font-mono text-xs transition duration-150',
              onlyPhysical
                ? 'border-emerald-400 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
            )}
          >
            {onlyPhysical ? 'Showing Physical Supply Chains Only' : 'Filter: Physical Supply Chains'}
          </button>
          <button
            type="button"
            onClick={() => toggleSort('flagship')}
            className={cn(
              'rounded-lg border px-3 py-1.5 font-mono text-xs transition duration-150',
              sortField === 'flagship'
                ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                : 'border-slate-800 bg-slate-950 text-slate-300'
            )}
          >
            Flagships First
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/80 font-mono text-[11px] text-slate-400">
              <th className="px-4 py-3">TICKER / LEGAL ENTITY</th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('marketCap')}
                  className="inline-flex items-center gap-1 hover:text-cyan-300"
                >
                  MKT CAP <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('annualRent')}
                  className="inline-flex items-center gap-1 hover:text-cyan-300"
                >
                  EST. RENT/YR <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="min-w-[230px] px-3 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('openablePct')}
                  className="inline-flex items-center gap-1 hover:text-cyan-300"
                >
                  MOAT SPLIT (OSS / GAP / ATOMS) <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-3 py-3">
                <button
                  type="button"
                  onClick={() => toggleSort('gpuHours')}
                  className="inline-flex items-center gap-1 hover:text-cyan-300"
                >
                  HOME GPU EQUIV <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-4 py-3 text-right">STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filtered.slice(0, visibleCount).map((row) => (
              <tr
                key={row.ticker}
                onClick={() => onSelectCompany(row.ticker)}
                className="cursor-pointer transition duration-150 hover:bg-slate-800/65"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-cyan-300">{row.ticker}</span>
                    <span className="font-medium text-slate-100">{row.legalName}</span>
                    {row.flagship && (
                      <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                        FULL X-RAY
                      </span>
                    )}
                    {row.isPhysicalHeavy && (
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                        ATOMS+DAG
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {row.sector} · {row.subIndustry} · CIK {row.cik}
                  </div>
                </td>

                <td className="px-3 py-3 font-mono tabular-nums text-slate-200">
                  {formatBillions(row.marketCapBillions)}
                </td>

                <td className="px-3 py-3 font-mono tabular-nums text-amber-300">
                  {formatBillions(row.estimatedAnnualRentBillions)}
                </td>

                <td className="px-3 py-3">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-950">
                    <div
                      style={{ width: `${row.moatSplit.alreadyOpenPct}%` }}
                      className="bg-emerald-400"
                      title={`Already Permissive OSS: ${row.moatSplit.alreadyOpenPct}%`}
                    />
                    <div
                      style={{ width: `${row.moatSplit.cleanRoomGapPct}%` }}
                      className="bg-cyan-400"
                      title={`Clean-Room Local-AI Gap: ${row.moatSplit.cleanRoomGapPct}%`}
                    />
                    <div
                      style={{ width: `${row.moatSplit.hardAtomsAndPatentsPct}%` }}
                      className="bg-amber-400/85"
                      title={`Hard Atoms / Active Patents / Charters: ${row.moatSplit.hardAtomsAndPatentsPct}%`}
                    />
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-[10px] tabular-nums text-slate-400">
                    <span className="text-emerald-400">{row.moatSplit.alreadyOpenPct}% OSS</span>
                    <span className="text-cyan-300">{row.moatSplit.cleanRoomGapPct}% Gap</span>
                    <span className="text-amber-300">{row.moatSplit.hardAtomsAndPatentsPct}% Hard</span>
                  </div>
                </td>

                <td className="px-3 py-3 font-mono tabular-nums">
                  <div className="text-slate-200">{row.homeGpuHoursToReplicate.toLocaleString()} hrs</div>
                  <div className="text-[10px] text-emerald-400">{formatUsd(row.electricityCostUsd)} power</div>
                </td>

                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                    {row.verificationTier === 'QUORUM_VERIFIED' ? (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                        <CheckCircle2 className="size-3" /> 2/2 VERIFIED
                      </span>
                    ) : row.verificationTier === 'PROVISIONAL' ? (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-amber-300">
                        <Clock className="size-3" /> 1/2 PROVISIONAL
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-slate-300">
                        EDGAR QUEUED <ArrowUpRight className="size-3 text-cyan-400" />
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visibleCount < filtered.length && (
        <div className="border-t border-slate-800 p-3 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 50)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 font-mono text-xs text-cyan-300 transition duration-150 hover:border-cyan-400"
          >
            Load More Constituents ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </section>
  );
};
