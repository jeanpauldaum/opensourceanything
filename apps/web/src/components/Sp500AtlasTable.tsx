import React, { useMemo, useState } from 'react';
import type { SP500IndexEntry } from '@osa/shared';
import { ArrowUpDown } from 'lucide-react';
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
      className="overflow-hidden rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)]"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line-divider)] p-5 sm:p-6 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-[21px] sm:text-[23px]">
            All {filtered.length} U.S. public companies in this view
          </h2>
          <p className="mt-1.5 text-[14px] text-[var(--ink-body)]">
            Each horizontal bar splits a company into software that is already free today, missing software home computers can build, and physical factories or active patents. Five companies have hand-audited blueprints, while the remaining 495 are sector estimates from public SEC profit margins.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--blue-deep)]">
              <span
                aria-hidden="true"
                className="inline-block size-2.5 rounded-[3px]"
                style={{ background: 'var(--bar-open-gradient)' }}
              />
              Free open-source today
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--rose-deep)]">
              <span
                aria-hidden="true"
                className="inline-block size-2.5 rounded-[3px]"
                style={{ background: 'var(--bar-build-gradient)' }}
              />
              Software to build
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-body)]">
              <span
                aria-hidden="true"
                className="inline-block size-2.5 rounded-[3px] bg-[var(--line-control)] opacity-45"
              />
              Physical equipment or active patents
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            aria-pressed={onlyPhysical}
            onClick={() => setOnlyPhysical(!onlyPhysical)}
            className={cn(
              'min-h-11 rounded-[10px] border px-3.5 text-[13px] font-medium transition duration-150',
              onlyPhysical
                ? 'border-[var(--blue-action)] bg-[var(--blue-action)] text-white'
                : 'border-[var(--line-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
            )}
          >
            {onlyPhysical ? 'Showing physical businesses only' : 'Physical businesses only'}
          </button>
          <button
            type="button"
            aria-pressed={sortField === 'flagship'}
            onClick={() => toggleSort('flagship')}
            className={cn(
              'min-h-11 rounded-[10px] border px-3.5 text-[13px] font-medium transition duration-150',
              sortField === 'flagship'
                ? 'border-[var(--blue-action)] bg-[var(--blue-action)] text-white'
                : 'border-[var(--line-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
            )}
          >
            Complete blueprints first
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-[var(--line-divider)] bg-[var(--bg-mist)] text-[12px] text-[var(--ink-muted)]">
              <th className="px-5 py-3 font-medium">Company &amp; SEC filing ID</th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('marketCap')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Market value</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('annualRent')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Est. yearly markup</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="min-w-[260px] px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('openablePct')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Breakdown (free, to build, physical)</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('gpuHours')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Home computer time</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-5 py-3 text-right font-medium">Blueprint status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-divider)]">
            {filtered.slice(0, visibleCount).map((row) => (
              <tr
                key={row.ticker}
                className="transition duration-150 hover:bg-[var(--bg-elevated)]"
              >
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectCompany(row.ticker)}
                      className="min-h-9 inline-flex items-center gap-2 rounded-[8px] text-left font-semibold text-[var(--blue-deep)] underline-offset-4 hover:underline"
                    >
                      <span className="rounded-[6px] bg-[var(--bg-sky-soft)] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[var(--blue-deep)]">
                        {row.ticker}
                      </span>
                      <span className="text-[14px] text-[var(--ink-primary)]">{row.legalName}</span>
                    </button>
                    {row.flagship && (
                      <span className="rounded-[6px] bg-[var(--bg-sky-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--blue-deep)]">
                        Complete blueprint
                      </span>
                    )}
                    {row.isPhysicalHeavy && (
                      <span className="rounded-[6px] bg-[var(--bg-rose-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--rose-deep)]">
                        Includes equipment list
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-[12px] text-[var(--ink-muted)]">
                    {row.sector}, {row.subIndustry}, SEC ID {row.cik}
                  </div>
                </td>

                <td className="px-3 py-3.5 tabular-nums text-[var(--ink-primary)]">
                  {formatBillions(row.marketCapBillions)}
                </td>

                <td className="px-3 py-3.5 font-medium tabular-nums text-[var(--rose-deep)]">
                  {formatBillions(row.estimatedAnnualRentBillions)}/yr
                </td>

                <td className="px-3 py-3.5">
                  <div
                    aria-hidden="true"
                    className="flex h-2.5 w-full overflow-hidden rounded-[5px] bg-[var(--bg-mist)] border border-[var(--line-divider)]"
                  >
                    <div
                      style={{
                        width: `${row.moatSplit.alreadyOpenPct}%`,
                        background: 'var(--bar-open-gradient)'
                      }}
                    />
                    <div
                      style={{
                        width: `${row.moatSplit.cleanRoomGapPct}%`,
                        background: 'var(--bar-build-gradient)'
                      }}
                    />
                    <div
                      style={{ width: `${row.moatSplit.hardAtomsAndPatentsPct}%` }}
                      className="bg-[var(--line-control)] opacity-35"
                    />
                  </div>
                  <div className="mt-1 flex justify-between text-[11.5px] tabular-nums">
                    <span className="font-medium text-[var(--blue-deep)]">
                      {row.moatSplit.alreadyOpenPct}% free
                    </span>
                    <span className="font-medium text-[var(--rose-deep)]">
                      {row.moatSplit.cleanRoomGapPct}% to build
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      {row.moatSplit.hardAtomsAndPatentsPct}% physical
                    </span>
                  </div>
                </td>

                <td className="px-3 py-3.5 tabular-nums">
                  <div className="text-[13px] font-medium text-[var(--ink-primary)]">
                    {row.homeGpuHoursToReplicate.toLocaleString()} hrs
                  </div>
                  <div className="text-[12px] text-[var(--ink-muted)]">
                    {formatUsd(row.electricityCostUsd)} electricity
                  </div>
                </td>

                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onSelectCompany(row.ticker)}
                    className={cn(
                      'min-h-9 inline-flex items-center rounded-[8px] px-2.5 py-1 text-[12px] font-medium transition duration-150',
                      row.verificationTier === 'QUORUM_VERIFIED'
                        ? 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)] hover:opacity-90'
                        : row.verificationTier === 'PROVISIONAL'
                          ? 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)] hover:opacity-90'
                          : 'border border-[var(--line-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                    )}
                  >
                    {row.verificationTier === 'QUORUM_VERIFIED'
                      ? 'Hand-audited blueprint'
                      : row.verificationTier === 'PROVISIONAL'
                        ? 'Checked by 1 computer'
                        : 'Sector estimate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visibleCount < filtered.length && (
        <div className="border-t border-[var(--line-divider)] bg-[var(--bg-surface)] p-4 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 50)}
            className="min-h-11 rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-5 text-[13.5px] font-medium text-[var(--blue-deep)] transition duration-150 hover:bg-[var(--bg-elevated)]"
          >
            Show 50 more companies ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </section>
  );
};
