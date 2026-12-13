import React, { useState } from 'react';
import type { AutomationHorizon, CompanyTearDown, SupplyChainStage } from '@osa/shared';
import {
  ArrowLeft,
  ExternalLink,
  Lock,
  Unlock,
  Terminal,
  Copy,
  Check,
  Factory,
  Layers,
  Users,
  FileText
} from 'lucide-react';
import { HomeGpuSimulator } from './HomeGpuSimulator';
import { cn, formatBillions, formatUsd } from '../lib/utils';

interface CompanyDetailViewProps {
  company: CompanyTearDown;
  onBack: () => void;
  onSelectPrimitive: (slug: string) => void;
}

const STAGE_LABELS: Record<SupplyChainStage, string> = {
  RAW_INPUTS: '01 // RAW INPUTS & TIER-2 PROCUREMENT',
  MANUFACTURING_PROCESSING: '02 // MANUFACTURING, PROCESSING & WORKCELLS',
  LOGISTICS_DISTRIBUTION: '03 // WAREHOUSING, RETROFIT & STAGING',
  LAST_MILE_FIELD: '04 // LAST-MILE DELIVERY & FIELD AUTONOMY'
};

const HORIZON_BADGE: Record<AutomationHorizon, { label: string; classes: string }> = {
  AUTOMATABLE_TODAY: {
    label: 'AUTOMATABLE TODAY (COTS + OPEN AI)',
    classes: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
  },
  EXPIRED_PATENT_UNLOCK: {
    label: 'EXPIRED-PATENT PUBLIC DOMAIN UNLOCK',
    classes: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
  },
  ROBOTICS_FRONTIER_1_3YR: {
    label: 'ROBOTICS FRONTIER (1–3 YR DEXTERITY)',
    classes: 'border-sky-500/40 bg-sky-500/15 text-sky-200'
  },
  HARD_ATOMS_OR_PATENT_LOCKED: {
    label: 'QUARANTINED PATENT / HARD ATOMS',
    classes: 'border-amber-500/40 bg-amber-500/15 text-amber-300'
  }
};

export const CompanyDetailView: React.FC<CompanyDetailViewProps> = ({
  company,
  onBack,
  onSelectPrimitive
}) => {
  const [copied, setCopied] = useState(false);
  const tickerCmd = `npx osa contribute --ticker ${company.ticker} --accept-dco`;

  const copyCmd = () => {
    navigator.clipboard.writeText(tickerCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      {/* Top Navigation & Nominative Fair-Use Provenance Notice */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-mono text-xs text-cyan-300 transition duration-150 hover:border-cyan-400"
        >
          <ArrowLeft className="size-3.5" />
          BACK TO S&amp;P 500 GLOBE ATLAS
        </button>

        <a
          href={company.edgar10kUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400 hover:text-cyan-300"
        >
          <span>SEC EDGAR CIK {company.cik}</span>
          <ExternalLink className="size-3.5" />
        </a>
      </div>

      {/* Company Executive X-Ray Header */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-0.5 font-mono text-sm font-semibold text-cyan-300">
                ${company.ticker}
              </span>
              <span className="font-mono text-xs text-slate-400">
                {company.sector} · {company.subIndustry}
              </span>
              <span
                className={cn(
                  'rounded px-2 py-0.5 font-mono text-[10px]',
                  company.verificationTier === 'QUORUM_VERIFIED'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                )}
              >
                {company.verificationTier === 'QUORUM_VERIFIED' ? 'QUORUM VERIFIED (2/2)' : company.verificationTier}
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold text-balance text-slate-50 sm:text-3xl">
              {company.legalName}
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-pretty text-slate-300">{company.executiveXRay}</p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="font-mono text-[10px] text-slate-400">MARKET CAP</div>
              <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-100">
                {formatBillions(company.marketCapBillions)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="font-mono text-[10px] text-slate-400">ANNUAL REVENUE</div>
              <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-100">
                {formatBillions(company.annualRevenueBillions)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="font-mono text-[10px] text-slate-400">OP. MARGIN</div>
              <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-cyan-300">
                {company.operatingMarginPct}%
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <div className="font-mono text-[10px] text-slate-400">EST. ANNUAL RENT</div>
              <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-amber-300">
                {formatBillions(company.estimatedAnnualRentBillions)}/yr
              </div>
            </div>
          </div>
        </div>

        {/* Moat Decomposition Bar */}
        <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <span className="text-emerald-400">
              {company.moatSplit.alreadyOpenPct}% Already in Permissive Open Source
            </span>
            <span className="text-cyan-300">
              {company.moatSplit.cleanRoomGapPct}% Clean-Room Local-AI Gap ({company.homeGpuHoursToReplicate.toLocaleString()} GPU hrs)
            </span>
            <span className="text-amber-300">
              {company.moatSplit.hardAtomsAndPatentsPct}% Hard Atoms / Active Patents / Charters
            </span>
          </div>
          <div className="mt-2 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-900">
            <div style={{ width: `${company.moatSplit.alreadyOpenPct}%` }} className="bg-emerald-400" />
            <div style={{ width: `${company.moatSplit.cleanRoomGapPct}%` }} className="bg-cyan-400" />
            <div style={{ width: `${company.moatSplit.hardAtomsAndPatentsPct}%` }} className="bg-amber-400" />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-800/80 pt-3 text-xs md:grid-cols-2">
            <div>
              <span className="font-mono text-[11px] font-semibold text-amber-300">RENT EXTRACTION MECHANISM: </span>
              <span className="text-slate-300">{company.rentExtractionMechanism}</span>
            </div>
            <div>
              <span className="font-mono text-[11px] font-semibold text-cyan-300">TRUE RESIDUAL MOAT: </span>
              <span className="text-slate-300">{company.residualMoatAnalysis}</span>
            </div>
          </div>
        </div>

        {/* Direct Compute Contribution Callout */}
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-lg border border-cyan-500/30 bg-slate-950 px-4 py-3 sm:flex-row sm:items-center">
          <div className="text-xs text-slate-300">
            <span className="font-mono font-semibold text-emerald-300">COMMIT COMPUTE TO THIS GRAPH:</span>{' '}
            Run Room A public SEC/patent verification or Room B vendor-blind primitive builds locally.
          </div>
          <div className="flex items-center gap-2">
            <Terminal className="size-3.5 text-cyan-400" />
            <code className="font-mono text-xs text-cyan-200 select-all">{tickerCmd}</code>
            <button
              type="button"
              onClick={copyCmd}
              aria-label="Copy company contribute CLI command"
              className="rounded border border-slate-800 bg-slate-900 p-1.5 text-slate-300 hover:border-cyan-400"
            >
              {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
            </button>
          </div>
        </div>
      </section>

      {/* Per-Company Local GPU vs. Annual Rent Simulator */}
      <HomeGpuSimulator
        title={`How Fast Consumer GPUs Clean-Room Replicate ${company.ticker}'s Missing Stack`}
        baseGpuHours={company.homeGpuHoursToReplicate}
        annualRentBillions={company.estimatedAnnualRentBillions}
        compact
      />

      {/* Layer 1: Capability Dependency Graph (Existing OSS First + Clean-Room Gaps) */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-cyan-400" />
          <h2 className="font-display text-lg font-bold text-slate-100">
            Capability Dependency Graph (Existing Permissive OSS First → Clean-Room Gaps)
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          We never reinvent wheels that permissive open source already solved. Donated compute targets only the clean-room delta.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {company.capabilities.map((cap) => (
            <div key={cap.id} className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/85 p-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-cyan-400">{cap.layer}</span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-400">
                    {cap.incumbentRevenueSharePct}% of revenue weight
                  </span>
                </div>
                <h3 className="mt-1 font-display text-base font-semibold text-slate-100">{cap.title}</h3>
                <p className="mt-1 text-xs text-pretty text-slate-400">{cap.description}</p>

                {/* Existing Open-Source Projects Mapped */}
                {cap.existingOss.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    <div className="font-mono text-[10px] text-emerald-400">
                      EXISTING OPEN-SOURCE FOUNDATION ({cap.alreadyOpenPct}% COVERAGE):
                    </div>
                    {cap.existingOss.map((oss) => (
                      <a
                        key={oss.name}
                        href={oss.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-lg border border-slate-800/90 bg-slate-900/80 px-2.5 py-1.5 text-xs transition duration-150 hover:border-emerald-400/50"
                      >
                        <div>
                          <span className="font-medium text-emerald-300">{oss.name}</span>{' '}
                          <span className="font-mono text-[10px] text-slate-400">({oss.license})</span>
                          <div className="text-[11px] text-slate-400">{oss.role}</div>
                        </div>
                        <ExternalLink className="size-3.5 shrink-0 text-slate-500" />
                      </a>
                    ))}
                  </div>
                )}

                {/* Patent Lock / Expired Patent Callout */}
                {cap.patentLock && (
                  <div
                    className={cn(
                      'mt-3 rounded-lg border p-2.5 text-xs',
                      cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN'
                        ? 'border-emerald-500/35 bg-emerald-950/25 text-emerald-200'
                        : 'border-amber-500/40 bg-amber-950/25 text-amber-200'
                    )}
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold">
                      {cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN' ? (
                        <Unlock className="size-3.5 text-emerald-400" />
                      ) : (
                        <Lock className="size-3.5 text-amber-400" />
                      )}
                      <a href={cap.patentLock.url} target="_blank" rel="noreferrer" className="underline">
                        {cap.patentLock.patentNumber}
                      </a>
                      <span>
                        ·{' '}
                        {cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN'
                          ? `EXPIRED ${cap.patentLock.expirationDate} (PUBLIC DOMAIN)`
                          : `LOCKED UNTIL ${cap.patentLock.expirationDate}`}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] opacity-90">{cap.patentLock.unlockImpact}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
                <div className="font-mono text-[11px] tabular-nums text-slate-400">
                  {cap.gpuHoursRequired > 0
                    ? `Clean-room compute: ${cap.gpuHoursCompleted.toLocaleString()} / ${cap.gpuHoursRequired.toLocaleString()} GPU hrs`
                    : 'Non-software organizational / physical asset layer'}
                </div>
                {cap.targetPrimitiveSlug && (
                  <button
                    type="button"
                    onClick={() => onSelectPrimitive(cap.targetPrimitiveSlug!)}
                    className="rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] text-cyan-200 transition duration-150 hover:bg-cyan-500/25"
                  >
                    Inspect Clean-Room Primitive →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Layer 2: Physical Supply-Chain DAG & 4-Stage Path to Full Automation */}
      {company.supplyChain.length > 0 && (
        <section className="rounded-xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2">
            <Factory className="size-4 text-emerald-400" />
            <h2 className="font-display text-lg font-bold text-slate-100">
              Physical Supply-Chain DAG &amp; 4-Stage Path to Full Automation
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            End-to-end atoms value chain mapped from public filings, expired mechanical patents, and off-the-shelf ROS2 hardware BOMs.
          </p>

          <div className="mt-4 space-y-4">
            {company.supplyChain.map((node) => {
              const badge = HORIZON_BADGE[node.horizon];
              return (
                <div key={node.id} className="rounded-xl border border-slate-800 bg-slate-950/90 p-4">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="font-mono text-xs font-semibold text-cyan-400">{STAGE_LABELS[node.stage]}</div>
                    <span className={cn('self-start rounded border px-2 py-0.5 font-mono text-[10px]', badge.classes)}>
                      {badge.label}
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-base font-bold text-slate-100">{node.title}</h3>

                  <div className="mt-3 grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
                    <div className="rounded-lg border border-slate-800/80 bg-slate-900/60 p-3">
                      <div className="font-mono text-[10px] text-amber-300">CURRENT INCUMBENT / LABOR BOTTLENECK</div>
                      <p className="mt-1 text-slate-300">{node.currentLaborBottleneck}</p>
                    </div>
                    <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/15 p-3">
                      <div className="font-mono text-[10px] text-emerald-300">OPEN AUTOMATION PATH</div>
                      <p className="mt-1 text-slate-200">{node.automationPath}</p>
                    </div>
                  </div>

                  {/* ROS2 / Open Stack Pills */}
                  {node.ros2OrOpenStack.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[10px] text-slate-400">OPEN STACK:</span>
                      {node.ros2OrOpenStack.map((pkg) => (
                        <span
                          key={pkg}
                          className="rounded border border-slate-800 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-cyan-200"
                        >
                          {pkg}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Hardware Bill of Materials (BOM) */}
                  {node.bom.length > 0 && (
                    <div className="mt-3 overflow-x-auto rounded-lg border border-slate-800">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-800 bg-slate-900/90 font-mono text-[10px] text-slate-400">
                          <tr>
                            <th className="px-3 py-2">OPEN / COTS BOM COMPONENT</th>
                            <th className="px-3 py-2">ENGINEERING SPEC</th>
                            <th className="px-3 py-2">SOURCE CLASS</th>
                            <th className="px-3 py-2 text-right">EST. COST</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                          {node.bom.map((b) => (
                            <tr key={b.item}>
                              <td className="px-3 py-2 font-medium text-slate-200">{b.item}</td>
                              <td className="px-3 py-2 font-mono text-[11px] text-slate-400">{b.spec}</td>
                              <td className="px-3 py-2 text-emerald-300">{b.openHardwareOrCots}</td>
                              <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-100">
                                {formatUsd(b.estimatedUnitCostUsd)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {node.patentReference && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 font-mono text-[11px]">
                      <span className="text-slate-300">
                        Patent Check:{' '}
                        <a
                          href={node.patentReference.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-cyan-300 underline"
                        >
                          {node.patentReference.patentNumber}
                        </a>{' '}
                        — {node.patentReference.unlockImpact}
                      </span>
                      <span
                        className={cn(
                          'rounded px-1.5 py-0.5 text-[10px]',
                          node.patentReference.status === 'EXPIRED_PUBLIC_DOMAIN'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        )}
                      >
                        {node.patentReference.status}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Layer 3: Minimum Viable Local Scale (Decentralization Card) */}
      {company.minimumViableLocalScale && (
        <section className="rounded-xl border border-emerald-500/35 bg-slate-900/80 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-400">
                <Users className="size-4" />
                <span>MINIMUM VIABLE LOCAL SCALE (DECENTRALIZATION BLUEPRINT)</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-50">
                {company.minimumViableLocalScale.headline}
              </h2>
              <p className="mt-1 max-w-3xl text-sm text-slate-300">
                {company.minimumViableLocalScale.regionalUnitDescription}
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-3 gap-2.5">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <div className="font-mono text-[10px] text-slate-400">LOCAL TEAM</div>
                <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-emerald-300">
                  {company.minimumViableLocalScale.teamSize} {company.minimumViableLocalScale.teamSize === 1 ? 'operator' : 'people'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <div className="font-mono text-[10px] text-slate-400">TOTAL CAPEX</div>
                <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-cyan-300">
                  {formatUsd(company.minimumViableLocalScale.totalCapexUsd)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <div className="font-mono text-[10px] text-slate-400">EST. PAYBACK</div>
                <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-100">
                  {company.minimumViableLocalScale.estimatedPaybackMonths} mo
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 font-mono text-xs text-emerald-200">
            THROUGHPUT &amp; LOCAL SAVINGS: {company.minimumViableLocalScale.annualThroughputDescription}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {company.minimumViableLocalScale.equipmentBreakdown.map((eq) => (
              <div key={eq.label} className="rounded-lg border border-slate-800 bg-slate-950/75 p-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">{eq.label}</span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-cyan-300">
                    {formatUsd(eq.costUsd)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">{eq.notes}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Allowlisted Public Sources & Provenance Citations */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-300">
          <FileText className="size-3.5 text-cyan-400" />
          <span>ALLOWLISTED PUBLIC GOVERNMENT &amp; PATENT CITATIONS (CLEAN-ROOM ROOM A)</span>
        </div>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {company.citations.map((cit, i) => (
            <a
              key={`${cit.url}-${i}`}
              href={cit.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs hover:border-cyan-400/50"
            >
              <div className="min-w-0">
                <div className="font-mono text-[10px] text-cyan-400">{cit.sourceType}</div>
                <div className="truncate text-slate-200">{cit.title}</div>
              </div>
              <ExternalLink className="ml-2 size-3.5 shrink-0 text-slate-500" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
