import React, { useMemo, useState } from 'react';
import type { SP500IndexEntry } from '@osa/shared';
import { ArrowUpDown } from 'lucide-react';
import { computeCompanyPieces } from '../lib/completion-game';
import { cn, formatBillions } from '../lib/utils';

interface Sp500AtlasTableProps {
  entries: SP500IndexEntry[];
  searchQuery: string;
  selectedSector: string;
  boostsByTicker?: Record<string, number>;
  onSelectCompany: (ticker: string) => void;
}

type SortField = 'alreadyOpen' | 'piecesLeft' | 'flagship' | 'annualRent' | 'marketCap';

export const Sp500AtlasTable: React.FC<Sp500AtlasTableProps> = ({
  entries,
  searchQuery,
  selectedSector,
  boostsByTicker = {},
  onSelectCompany
}) => {
  const [sortField, setSortField] = useState<SortField>('alreadyOpen');
  const [sortAsc, setSortAsc] = useState(false);
  const [visibleCount, setVisibleCount] = useState(35);
  const [onlyPhysical, setOnlyPhysical] = useState(false);

  const globalRankMap = useMemo(() => {
    const ranked = [...entries].sort((a, b) => {
      const openA = Math.min(100, a.moatSplit.alreadyOpenPct + (boostsByTicker[a.ticker] || 0));
      const openB = Math.min(100, b.moatSplit.alreadyOpenPct + (boostsByTicker[b.ticker] || 0));
      if (openB !== openA) return openB - openA;
      if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
      return b.marketCapBillions - a.marketCapBillions;
    });
    const map: Record<string, number> = {};
    ranked.forEach((item, idx) => {
      map[item.ticker] = idx + 1;
    });
    return map;
  }, [entries, boostsByTicker]);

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
        const piecesA = computeCompanyPieces(a, boostsByTicker[a.ticker] || 0);
        const piecesB = computeCompanyPieces(b, boostsByTicker[b.ticker] || 0);

        if (sortField === 'alreadyOpen') {
          if (piecesA.alreadyOpenPct !== piecesB.alreadyOpenPct) {
            return (piecesA.alreadyOpenPct - piecesB.alreadyOpenPct) * dir;
          }
          if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
          return b.marketCapBillions - a.marketCapBillions;
        }
        if (sortField === 'piecesLeft') {
          if (piecesA.totalPiecesLeft !== piecesB.totalPiecesLeft) {
            return (piecesB.totalPiecesLeft - piecesA.totalPiecesLeft) * dir;
          }
          return piecesB.alreadyOpenPct - piecesA.alreadyOpenPct;
        }
        if (sortField === 'flagship') {
          if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
          return piecesB.alreadyOpenPct - piecesA.alreadyOpenPct;
        }
        if (sortField === 'annualRent') {
          return (a.estimatedAnnualRentBillions - b.estimatedAnnualRentBillions) * dir;
        }
        return (a.marketCapBillions - b.marketCapBillions) * dir;
      });
  }, [entries, searchQuery, selectedSector, onlyPhysical, sortField, sortAsc, boostsByTicker]);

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
          <h2 className="text-[21px] sm:text-[25px]">
            Leaderboard: All {filtered.length} companies ranked by % already open
          </h2>
          <p className="mt-1.5 text-[14px] text-[var(--ink-body)]">
            Companies closest to 100% open sit at the top. Each progress bar shows what free open-source tools already automate today, how many software modules remain, and how many local equipment or patent guides finish the journey to 100%. Five companies have hand-audited blueprints; the other 495 are sector models from public SEC filings.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--blue-deep)]">
              <span
                aria-hidden="true"
                className="inline-block size-2.5 rounded-[3px]"
                style={{ background: 'var(--bar-open-gradient)' }}
              />
              Already automated &amp; open
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--rose-deep)]">
              <span
                aria-hidden="true"
                className="inline-block size-2.5 rounded-[3px]"
                style={{ background: 'var(--bar-build-gradient)' }}
              />
              Software modules left
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-body)]">
              <span
                aria-hidden="true"
                className="inline-block size-2.5 rounded-[3px] bg-[var(--line-control)] opacity-45"
              />
              Local gear &amp; patent guides left
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            aria-pressed={sortField === 'alreadyOpen' && !sortAsc}
            onClick={() => {
              setSortField('alreadyOpen');
              setSortAsc(false);
            }}
            className={cn(
              'min-h-11 rounded-[10px] border px-3.5 text-[13px] font-medium transition duration-150',
              sortField === 'alreadyOpen' && !sortAsc
                ? 'border-[var(--blue-action)] bg-[var(--blue-action)] text-white'
                : 'border-[var(--line-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
            )}
          >
            Closest to 100% first
          </button>

          <button
            type="button"
            aria-pressed={sortField === 'flagship'}
            onClick={() => {
              setSortField('flagship');
              setSortAsc(false);
            }}
            className={cn(
              'min-h-11 rounded-[10px] border px-3.5 text-[13px] font-medium transition duration-150',
              sortField === 'flagship'
                ? 'border-[var(--blue-action)] bg-[var(--blue-action)] text-white'
                : 'border-[var(--line-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
            )}
          >
            Hand-audited blueprints
          </button>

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
            {onlyPhysical ? 'Physical businesses only' : 'Filter: Physical work'}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-[var(--line-divider)] bg-[var(--bg-mist)] text-[12px] text-[var(--ink-muted)]">
              <th className="px-4 py-3 font-medium">Rank</th>
              <th className="px-3 py-3 font-medium">Company &amp; sector</th>
              <th className="min-w-[275px] px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('alreadyOpen')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Progress toward 100% open</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('piecesLeft')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Pieces left to 100%</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('annualRent')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Yearly markup at stake</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-5 py-3 text-right font-medium">Unlock pieces</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-divider)]">
            {filtered.slice(0, visibleCount).map((row) => {
              const bonus = boostsByTicker[row.ticker] || 0;
              const pieces = computeCompanyPieces(row, bonus);
              const openRank = globalRankMap[row.ticker] || 999;

              return (
                <tr
                  key={row.ticker}
                  className={cn(
                    'transition duration-150',
                    bonus > 0 ? 'bg-[var(--bg-sky-soft)]' : 'hover:bg-[var(--bg-elevated)]'
                  )}
                >
                  <td className="px-4 py-3.5 tabular-nums">
                    <span
                      className={cn(
                        'inline-flex min-w-[44px] items-center justify-center rounded-[7px] px-2 py-1 font-mono text-[12px] font-semibold',
                        openRank <= 15
                          ? 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                          : 'bg-[var(--bg-mist)] text-[var(--ink-body)]'
                      )}
                    >
                      #{openRank}
                    </span>
                  </td>

                  <td className="px-3 py-3.5">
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
                      {bonus > 0 && (
                        <span className="rounded-[6px] bg-[var(--blue-action)] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                          +{bonus}% unlocked
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[12px] text-[var(--ink-muted)]">
                      {row.sector}, {row.subIndustry}, {formatBillions(row.marketCapBillions)} market value
                    </div>
                  </td>

                  <td className="px-3 py-3.5">
                    <div className="flex items-center justify-between text-[12px] tabular-nums">
                      <span className="font-semibold text-[var(--blue-deep)]">
                        {pieces.alreadyOpenPct}% / 100% open
                      </span>
                      <span className="text-[11.5px] font-medium text-[var(--ink-muted)]">
                        {pieces.tierLabel}
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-1.5 flex h-3 w-full overflow-hidden rounded-[6px] border border-[var(--line-divider)] bg-[var(--bg-mist)]"
                    >
                      <div
                        style={{
                          width: `${pieces.alreadyOpenPct}%`,
                          background: 'var(--bar-open-gradient)'
                        }}
                      />
                      <div
                        style={{
                          width: `${pieces.softwareToBuildPct}%`,
                          background: 'var(--bar-build-gradient)'
                        }}
                      />
                      <div
                        style={{ width: `${pieces.physicalAndPatentsPct}%` }}
                        className="bg-[var(--line-control)] opacity-35"
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-[11.5px] tabular-nums">
                      <span className="font-medium text-[var(--blue-deep)]">
                        {pieces.alreadyOpenPct}% open
                      </span>
                      <span className="font-medium text-[var(--rose-deep)]">
                        +{pieces.softwareToBuildPct}% code
                      </span>
                      <span className="text-[var(--ink-muted)]">
                        +{pieces.physicalAndPatentsPct}% gear
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 tabular-nums">
                    <div className="text-[13px] font-semibold text-[var(--ink-primary)]">
                      {pieces.totalPiecesLeft === 0
                        ? 'All pieces open'
                        : `${pieces.totalPiecesLeft} ${pieces.totalPiecesLeft === 1 ? 'piece' : 'pieces'} left`}
                    </div>
                    <div className="text-[12px] text-[var(--ink-body)]">
                      {pieces.softwarePiecesLeft} code, {pieces.hardwarePiecesLeft} gear ({pieces.unlockedPieces}/{pieces.totalPieces} done)
                    </div>
                  </td>

                  <td className="px-3 py-3.5 font-medium tabular-nums text-[var(--rose-deep)]">
                    {formatBillions(row.estimatedAnnualRentBillions)}/yr
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectCompany(row.ticker)}
                      className={cn(
                        'min-h-9 inline-flex items-center rounded-[8px] px-3 py-1.5 text-[12px] font-medium transition duration-150',
                        row.flagship
                          ? 'bg-[var(--blue-action)] text-white hover:opacity-95'
                          : 'border border-[var(--line-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                      )}
                    >
                      {row.flagship ? 'Open blueprint' : 'View pieces'}
                    </button>
                  </td>
                </tr>
              );
            })}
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
            Show 50 more ranked companies ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </section>
  );
};
