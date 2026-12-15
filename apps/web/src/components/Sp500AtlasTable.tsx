import React, { useMemo, useState } from 'react';
import type { SP500IndexEntry } from '@osa/shared';
import { ArrowUpDown } from 'lucide-react';
import {
  BARRIER_TYPE_LABELS,
  EROSION_HORIZON_LABELS,
  computeCompanyPieces,
  sortEntriesByUnlockScore
} from '../lib/completion-game';
import { cn, formatBillions } from '../lib/utils';

interface Sp500AtlasTableProps {
  entries: SP500IndexEntry[];
  searchQuery: string;
  selectedSector: string;
  boostsByTicker?: Record<string, number>;
  onSelectCompany: (ticker: string) => void;
}

type SortField = 'trueUnlock' | 'stickiness' | 'alreadyOpen' | 'annualRent';
type ViewLens = 'ALL_RANKED' | 'PAPER_MOATS' | 'IP_TRAPS' | 'LOCAL_CREW' | 'BLUEPRINTS';

export const Sp500AtlasTable: React.FC<Sp500AtlasTableProps> = ({
  entries,
  searchQuery,
  selectedSector,
  boostsByTicker = {},
  onSelectCompany
}) => {
  const [sortField, setSortField] = useState<SortField>('trueUnlock');
  const [sortAsc, setSortAsc] = useState(false);
  const [lens, setLens] = useState<ViewLens>('ALL_RANKED');
  const [visibleCount, setVisibleCount] = useState(35);

  const indexedRows = useMemo(() => {
    const ranked = sortEntriesByUnlockScore(entries, boostsByTicker);
    return ranked.map((entry, idx) => {
      const bonus = boostsByTicker[entry.ticker] || 0;
      const pieces = computeCompanyPieces(entry, bonus);
      return {
        entry,
        bonus,
        pieces,
        openRank: idx + 1,
        searchBlob: `${entry.ticker}\t${entry.legalName}\t${entry.subIndustry}\t${entry.sector}\t${pieces.barrierHeadline}`.toLowerCase()
      };
    });
  }, [entries, boostsByTicker]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const subset = indexedRows.filter(({ entry, pieces, searchBlob }) => {
      if (selectedSector !== 'ALL' && entry.sector !== selectedSector) return false;
      if (lens === 'PAPER_MOATS' && !pieces.isPaperMoat) return false;
      if (lens === 'IP_TRAPS' && !pieces.isIpTrap) return false;
      if (lens === 'LOCAL_CREW' && pieces.barrierType !== 'EXPIRED_PATENTS_LOCAL_FLEET') return false;
      if (lens === 'BLUEPRINTS' && !entry.flagship) return false;
      if (!q) return true;
      return searchBlob.includes(q);
    });

    if (sortField === 'trueUnlock' && !sortAsc) {
      return subset;
    }

    const dir = sortAsc ? 1 : -1;
    return subset.sort((ra, rb) => {
      const pa = ra.pieces;
      const pb = rb.pieces;
      if (sortField === 'trueUnlock') {
        if (pa.trueUnlockScore !== pb.trueUnlockScore) {
          return (pa.trueUnlockScore - pb.trueUnlockScore) * dir;
        }
        if (pa.stickinessScore !== pb.stickinessScore) {
          return (pb.stickinessScore - pa.stickinessScore) * dir;
        }
        return rb.entry.marketCapBillions - ra.entry.marketCapBillions;
      }
      if (sortField === 'stickiness') {
        if (pa.stickinessScore !== pb.stickinessScore) {
          return (pa.stickinessScore - pb.stickinessScore) * dir;
        }
        return pb.alreadyOpenPct - pa.alreadyOpenPct;
      }
      if (sortField === 'alreadyOpen') {
        if (pa.alreadyOpenPct !== pb.alreadyOpenPct) {
          return (pa.alreadyOpenPct - pb.alreadyOpenPct) * dir;
        }
        return pb.trueUnlockScore - pa.trueUnlockScore;
      }
      return (ra.entry.estimatedAnnualRentBillions - rb.entry.estimatedAnnualRentBillions) * dir;
    });
  }, [indexedRows, searchQuery, selectedSector, lens, sortField, sortAsc]);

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
      <div className="border-b border-[var(--line-divider)] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <h2 className="text-[21px] sm:text-[25px]">
              Leaderboard: {filtered.length} companies ranked by True 100% Unlock Score
            </h2>
            <p className="mt-1.5 text-[14px] text-[var(--ink-body)]">
              Raw software openness alone can mislead: 65% of a music streamer’s code may be open, yet major-label catalog contracts block the last 35%. Each company below is scored by combining its open software percentage with the penetrability of its last-mile IP, deal, network, or patent wall.
            </p>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter companies by moat and IP stickiness"
          className="mt-4 inline-flex flex-wrap gap-1 rounded-[14px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-1"
        >
          <button
            type="button"
            aria-pressed={lens === 'ALL_RANKED'}
            onClick={() => {
              setLens('ALL_RANKED');
              setSortField('trueUnlock');
              setSortAsc(false);
            }}
            className={cn(
              'min-h-11 rounded-[10px] px-3 text-[12.5px] font-medium transition duration-150',
              lens === 'ALL_RANKED'
                ? 'bg-[var(--blue-action)] text-white'
                : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
            )}
          >
            All 500 (True Unlock Rank)
          </button>

          <button
            type="button"
            aria-pressed={lens === 'PAPER_MOATS'}
            onClick={() => {
              setLens('PAPER_MOATS');
              setSortField('trueUnlock');
              setSortAsc(false);
            }}
            className={cn(
              'min-h-11 rounded-[10px] px-3 text-[12.5px] font-medium transition duration-150',
              lens === 'PAPER_MOATS'
                ? 'bg-[var(--blue-action)] text-white'
                : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
            )}
          >
            Paper moats (low IP lock)
          </button>

          <button
            type="button"
            aria-pressed={lens === 'IP_TRAPS'}
            onClick={() => {
              setLens('IP_TRAPS');
              setSortField('stickiness');
              setSortAsc(false);
            }}
            className={cn(
              'min-h-11 rounded-[10px] px-3 text-[12.5px] font-medium transition duration-150',
              lens === 'IP_TRAPS'
                ? 'bg-[var(--blue-action)] text-white'
                : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
            )}
          >
            70% open IP traps (Spotify, Disney)
          </button>

          <button
            type="button"
            aria-pressed={lens === 'LOCAL_CREW'}
            onClick={() => {
              setLens('LOCAL_CREW');
              setSortField('trueUnlock');
              setSortAsc(false);
            }}
            className={cn(
              'min-h-11 rounded-[10px] px-3 text-[12.5px] font-medium transition duration-150',
              lens === 'LOCAL_CREW'
                ? 'bg-[var(--blue-action)] text-white'
                : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
            )}
          >
            Local crew &amp; expired patents
          </button>

          <button
            type="button"
            aria-pressed={lens === 'BLUEPRINTS'}
            onClick={() => {
              setLens('BLUEPRINTS');
              setSortField('trueUnlock');
              setSortAsc(false);
            }}
            className={cn(
              'min-h-11 rounded-[10px] px-3 text-[12.5px] font-medium transition duration-150',
              lens === 'BLUEPRINTS'
                ? 'bg-[var(--blue-action)] text-white'
                : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
            )}
          >
            7 complete blueprints
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-[var(--line-divider)] bg-[var(--bg-mist)] text-[12px] text-[var(--ink-muted)]">
              <th className="px-4 py-3 font-medium">Rank</th>
              <th className="px-3 py-3 font-medium">Company &amp; sector</th>
              <th className="min-w-[235px] px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('trueUnlock')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>True 100% Unlock Score</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="min-w-[245px] px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('stickiness')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Last-mile IP &amp; deal stickiness</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('alreadyOpen')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Raw code open</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-3 py-3 font-medium">
                <button
                  type="button"
                  onClick={() => toggleSort('annualRent')}
                  className="min-h-9 inline-flex items-center gap-1 font-medium text-[var(--ink-primary)] hover:text-[var(--blue-deep)]"
                >
                  <span>Yearly markup</span>
                  <ArrowUpDown strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </button>
              </th>
              <th className="px-5 py-3 text-right font-medium">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line-divider)]">
            {filtered.slice(0, visibleCount).map(({ entry: row, bonus, pieces, openRank }) => {
              const barrierMeta = BARRIER_TYPE_LABELS[pieces.barrierType];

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
                        openRank <= 20
                          ? 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                          : openRank >= 350
                            ? 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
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
                      {pieces.isIpTrap && (
                        <span className="rounded-[6px] bg-[var(--bg-rose-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--rose-deep)]">
                          IP / deal fortress
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[12px] text-[var(--ink-muted)]">
                      {row.sector}, {row.subIndustry}, {formatBillions(row.marketCapBillions)}
                    </div>
                  </td>

                  <td className="px-3 py-3.5">
                    <div className="flex items-center justify-between text-[12px] tabular-nums">
                      <span
                        className={cn(
                          'font-semibold',
                          pieces.trueUnlockScore >= 65
                            ? 'text-[var(--blue-deep)]'
                            : pieces.trueUnlockScore <= 30
                              ? 'text-[var(--rose-deep)]'
                              : 'text-[var(--ink-primary)]'
                        )}
                      >
                        {pieces.trueUnlockScore} / 100 unlockable
                      </span>
                      <span className="text-[11.5px] text-[var(--ink-muted)]">
                        {pieces.totalPiecesLeft} pieces left
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-[5px] border border-[var(--line-divider)] bg-[var(--bg-mist)]"
                    >
                      <div
                        style={{
                          width: `${pieces.trueUnlockScore}%`,
                          background:
                            pieces.trueUnlockScore >= 50
                              ? 'var(--bar-open-gradient)'
                              : 'var(--bar-build-gradient)'
                        }}
                      />
                    </div>
                    <div className="mt-1 text-[11.5px] text-[var(--ink-body)]">
                      {EROSION_HORIZON_LABELS[pieces.erosionHorizon]}
                    </div>
                  </td>

                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          'rounded-[6px] px-2 py-0.5 font-mono text-[11.5px] font-semibold tabular-nums',
                          barrierMeta.tone === 'sky'
                            ? 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                            : barrierMeta.tone === 'rose'
                              ? 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
                              : 'bg-[var(--bg-mist)] text-[var(--ink-primary)]'
                        )}
                      >
                        {pieces.stickinessScore}/100 lock
                      </span>
                      <span className="text-[12px] font-medium text-[var(--ink-primary)]">
                        {pieces.barrierHeadline}
                      </span>
                    </div>
                    <div className="mt-1 text-[11.5px] text-[var(--ink-muted)]">
                      {barrierMeta.shortName}
                    </div>
                  </td>

                  <td className="px-3 py-3.5 tabular-nums">
                    <div className="text-[13px] font-semibold text-[var(--ink-primary)]">
                      {pieces.alreadyOpenPct}% open
                    </div>
                    <div className="text-[11.5px] text-[var(--ink-muted)]">
                      +{pieces.softwareToBuildPct}% code gap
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
                      {row.flagship ? 'Blueprint' : 'Inspect'}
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
