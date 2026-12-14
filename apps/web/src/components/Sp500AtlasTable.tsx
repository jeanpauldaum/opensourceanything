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
      className="overflow-hidden rounded-[10px] border border-[rgba(9,10,11,0.12)] bg-[#ffffff]"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-[rgba(9,10,11,0.12)] bg-[#fbfcfc] p-5 sm:flex-row sm:items-center">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-[rgba(9,10,11,0.49)]">
            AUDITED PUBLIC-FILINGS COVERAGE // {filtered.length} CONSTITUENTS
          </div>
          <h2 className="mt-0.5 q-head text-[20px] text-[#111212]">
            S&amp;P 500 Open Solution &amp; Supply-Chain Ledger
          </h2>
          <p className="mt-0.5 text-[13px] text-[rgba(9,10,11,0.65)]">
            <span className="font-medium text-[#046c4e]">■ Existing Permissive OSS</span>
            {' · '}
            <span className="font-medium text-[#3c79a2]">■ Clean-Room Spec Delta</span>
            {' · '}
            <span className="text-[rgba(9,10,11,0.49)]">■ Physical Capex / Active Patents</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyPhysical(!onlyPhysical)}
            className={cn(
              'rounded-[6px] border px-3 py-1.5 text-[12.5px] transition duration-150',
              onlyPhysical
                ? 'border-[#0d0d0e] bg-[#0d0d0e] text-[#fcfdfd] q-head'
                : 'border-[rgba(9,10,11,0.14)] bg-[#ffffff] text-[#111212] hover:bg-[#f4f3f0]'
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
                ? 'border-[#0d0d0e] bg-[#0d0d0e] text-[#fcfdfd] q-head'
                : 'border-[rgba(9,10,11,0.14)] bg-[#ffffff] text-[#111212] hover:bg-[#f4f3f0]'
            )}
          >
            Solution Blueprints First
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[rgba(9,10,11,0.12)] bg-[#f4f3f0] font-mono text-[11px] uppercase tracking-[0.04em] text-[rgba(9,10,11,0.49)]">
              <th className="px-5 py-3 font-normal">REGISTRANT / SEC CIK</th>
              <th className="px-3 py-3 font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort('marketCap')}
                  className="inline-flex items-center gap-1 hover:text-[#111212]"
                >
                  MARKET CAP <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort('annualRent')}
                  className="inline-flex items-center gap-1 hover:text-[#111212]"
                >
                  MARGIN POOL/YR <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="min-w-[240px] px-3 py-3 font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort('openablePct')}
                  className="inline-flex items-center gap-1 hover:text-[#111212]"
                >
                  OPEN SOLUTION COVERAGE <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-3 py-3 font-normal">
                <button
                  type="button"
                  onClick={() => toggleSort('gpuHours')}
                  className="inline-flex items-center gap-1 hover:text-[#111212]"
                >
                  LOCAL GPU DELTA <ArrowUpDown className="size-3" />
                </button>
              </th>
              <th className="px-5 py-3 text-right font-normal">AUDIT STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[rgba(9,10,11,0.08)]">
            {filtered.slice(0, visibleCount).map((row) => (
              <tr
                key={row.ticker}
                onClick={() => onSelectCompany(row.ticker)}
                className="cursor-pointer transition duration-150 hover:bg-[#f4f3f0]/75"
              >
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex min-w-[46px] items-center justify-center rounded-[4px] bg-[#0d0d0e] px-2 py-0.5 font-mono text-[11.5px] text-[#fcfdfd]">
                      {row.ticker}
                    </span>
                    <span className="q-head text-[14px] text-[#111212]">{row.legalName}</span>
                    {row.flagship && (
                      <span className="rounded-[4px] border border-[#046c4e]/25 bg-[#046c4e]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#046c4e]">
                        FULL SOLUTION BLUEPRINT
                      </span>
                    )}
                    {row.isPhysicalHeavy && (
                      <span className="rounded-[4px] bg-[#eef0f2] px-1.5 py-0.5 font-mono text-[10px] text-[rgba(9,10,11,0.65)]">
                        SUPPLY-CHAIN BOM
                      </span>
                    )}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[rgba(9,10,11,0.49)]">
                    {row.sector} · {row.subIndustry} · CIK {row.cik}
                  </div>
                </td>

                <td className="px-3 py-3.5 font-mono text-[13px] tabular-nums text-[#111212]">
                  {formatBillions(row.marketCapBillions)}
                </td>

                <td className="px-3 py-3.5 font-mono text-[13px] tabular-nums text-[#111212]">
                  {formatBillions(row.estimatedAnnualRentBillions)}
                </td>

                <td className="px-3 py-3.5">
                  <div className="flex h-2 w-full overflow-hidden rounded-[2px] bg-[#eef0f2]">
                    <div
                      style={{ width: `${row.moatSplit.alreadyOpenPct}%` }}
                      className="bg-[#046c4e]"
                      title={`Existing Permissive OSS: ${row.moatSplit.alreadyOpenPct}%`}
                    />
                    <div
                      style={{ width: `${row.moatSplit.cleanRoomGapPct}%` }}
                      className="bg-[#3c79a2]"
                      title={`Clean-Room Spec Delta: ${row.moatSplit.cleanRoomGapPct}%`}
                    />
                    <div
                      style={{ width: `${row.moatSplit.hardAtomsAndPatentsPct}%` }}
                      className="bg-[#cfc9bc]"
                      title={`Physical Capex / Active Patents: ${row.moatSplit.hardAtomsAndPatentsPct}%`}
                    />
                  </div>
                  <div className="mt-1 flex justify-between font-mono text-[10.5px] tabular-nums text-[rgba(9,10,11,0.65)]">
                    <span className="text-[#046c4e]">{row.moatSplit.alreadyOpenPct}% OSS</span>
                    <span className="text-[#3c79a2]">{row.moatSplit.cleanRoomGapPct}% Spec</span>
                    <span className="text-[rgba(9,10,11,0.49)]">{row.moatSplit.hardAtomsAndPatentsPct}% Atoms</span>
                  </div>
                </td>

                <td className="px-3 py-3.5 font-mono tabular-nums">
                  <div className="text-[12.5px] text-[#111212]">
                    {row.homeGpuHoursToReplicate.toLocaleString()} hrs
                  </div>
                  <div className="text-[11px] text-[#046c4e]">{formatUsd(row.electricityCostUsd)} power</div>
                </td>

                <td className="px-5 py-3.5 text-right">
                  {row.verificationTier === 'QUORUM_VERIFIED' ? (
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#eef0f2] px-2 py-1 font-mono text-[10.5px] text-[#111212]">
                      <span className="inline-block size-1.5 rounded-full bg-[#046c4e]" />
                      2/2 VERIFIED
                    </span>
                  ) : row.verificationTier === 'PROVISIONAL' ? (
                    <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#f4f3f0] px-2 py-1 font-mono text-[10.5px] text-[#111212]">
                      <span className="inline-block size-1.5 rounded-full bg-[#d98200]" />
                      1/2 PROVISIONAL
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[rgba(9,10,11,0.49)]">
                      10-K QUEUED <ArrowUpRight className="size-3.5 text-[#3c79a2]" />
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visibleCount < filtered.length && (
        <div className="border-t border-[rgba(9,10,11,0.12)] bg-[#fbfcfc] p-3.5 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 50)}
            className="rounded-[6px] border border-[rgba(9,10,11,0.16)] bg-[#ffffff] px-4 py-2 text-[12.5px] q-head text-[#111212] transition duration-150 hover:bg-[#f4f3f0]"
          >
            Show 50 More Registrants ({filtered.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </section>
  );
};
