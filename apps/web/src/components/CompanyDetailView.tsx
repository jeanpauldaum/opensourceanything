import React, { useState } from 'react';
import type { AutomationHorizon, CompanyTearDown, SupplyChainStage } from '@osa/shared';
import { ExternalLink, Lock, Unlock, Copy, Check } from 'lucide-react';
import { HomeGpuSimulator } from './HomeGpuSimulator';
import { cn, formatBillions, formatUsd } from '../lib/utils';

interface CompanyDetailViewProps {
  company: CompanyTearDown;
  onBack: () => void;
  onSelectPrimitive: (slug: string) => void;
}

const STAGE_LABELS: Record<SupplyChainStage, string> = {
  RAW_INPUTS: 'Stage 1: Raw materials and parts sourcing',
  MANUFACTURING_PROCESSING: 'Stage 2: Workshop, factory, and processing',
  LOGISTICS_DISTRIBUTION: 'Stage 3: Warehouses, cold storage, and staging',
  LAST_MILE_FIELD: 'Stage 4: Delivery trucks and field equipment'
};

const HORIZON_BADGE: Record<AutomationHorizon, { label: string; classes: string }> = {
  AUTOMATABLE_TODAY: {
    label: 'Ready today with off-the-shelf parts',
    classes: 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
  },
  EXPIRED_PATENT_UNLOCK: {
    label: 'Free to build (expired patent)',
    classes: 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
  },
  ROBOTICS_FRONTIER_1_3YR: {
    label: '1 to 3 year robotics upgrade',
    classes: 'border border-[var(--line-divider)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
  },
  HARD_ATOMS_OR_PATENT_LOCKED: {
    label: 'Heavy factory or active patent',
    classes: 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
  }
};

const PLAIN_CAPABILITY_LAYER: Record<string, string> = {
  DATA_MODEL: 'Database & records',
  DATA_SCHEMA: 'Database & records',
  SOFTWARE_LOGIC: 'Core software rules',
  WORKFLOW_ENGINE: 'Daily business workflows',
  WORKFLOW_ORCHESTRATION: 'Daily business workflows',
  COMPLIANCE_REGULATORY: 'Public tax & legal rules',
  REGULATORY_RESIDUAL: 'Heavy equipment, credit, or licenses',
  API_INTEGRATION: 'Connections & data feeds',
  PHYSICAL_ROBOTICS: 'Physical machines & automation',
  PHYSICAL_AUTOMATION: 'Physical machines & automation',
  NETWORK_LIQUIDITY: 'Marketplace & shared network'
};

function formatPlainLayer(layer: string): string {
  if (PLAIN_CAPABILITY_LAYER[layer]) return PLAIN_CAPABILITY_LAYER[layer];
  const lower = layer.replace(/_/g, ' ').toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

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

  const openAndBuildablePct = company.moatSplit.alreadyOpenPct + company.moatSplit.cleanRoomGapPct;

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      {/* Top Navigation Row: No arrow on internal back button; external link icon ONLY on external sec.gov link */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 self-start rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-4 text-[13.5px] font-medium text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-elevated)]"
        >
          Back to all 500 companies
        </button>

        <a
          href={company.edgar10kUrl}
          target="_blank"
          rel="noreferrer"
          className="min-h-11 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--blue-deep)] underline-offset-4 hover:underline"
        >
          <span>View public SEC 10-K financial report (ID {company.cik})</span>
          <ExternalLink strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
        </a>
      </div>

      {/* Company Overview Surface (flat OKLCH atmosphere band) */}
      <section className="rounded-[20px] border border-[var(--line-divider)] atmosphere-band p-6 sm:p-7">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="rounded-[6px] border border-[var(--line-divider)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[12px] font-semibold text-[var(--blue-deep)]">
                {company.ticker}
              </span>
              <span className="text-[var(--ink-body)]">
                {company.sector}, {company.subIndustry}
              </span>
              <span
                className={cn(
                  'rounded-[6px] px-2.5 py-0.5 text-[12px] font-medium',
                  company.verificationTier === 'QUORUM_VERIFIED'
                    ? 'bg-[var(--bg-surface)] text-[var(--blue-deep)]'
                    : 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
                )}
              >
                {company.verificationTier === 'QUORUM_VERIFIED'
                  ? 'Hand-audited blueprint (verified by 2 computers)'
                  : 'Sector estimate from public SEC filings'}
              </span>
            </div>

            <h1 className="mt-3 text-3xl text-balance sm:text-[40px]">
              {company.legalName}
            </h1>
            <p className="mt-3 text-[15.5px] leading-[1.55] text-[var(--ink-body)]">
              {company.executiveXRay}
            </p>
          </div>

          {/* 4 Financial Figures separated by alpha hairlines */}
          <dl className="grid shrink-0 grid-cols-2 gap-x-6 gap-y-4 rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-4 sm:min-w-[300px]">
            <div>
              <dt className="text-[12.5px] text-[var(--ink-muted)]">Market value</dt>
              <dd className="mt-0.5 text-[20px] font-semibold tabular-nums text-[var(--ink-primary)]">
                {formatBillions(company.marketCapBillions)}
              </dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-[var(--ink-muted)]">Yearly sales</dt>
              <dd className="mt-0.5 text-[20px] font-semibold tabular-nums text-[var(--ink-primary)]">
                {formatBillions(company.annualRevenueBillions)}
              </dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-[var(--ink-muted)]">Profit margin</dt>
              <dd className="mt-0.5 text-[20px] font-semibold tabular-nums text-[var(--ink-primary)]">
                {company.operatingMarginPct}%
              </dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-[var(--ink-muted)]">Est. yearly markup</dt>
              <dd className="mt-0.5 text-[20px] font-semibold tabular-nums text-[var(--rose-deep)]">
                {formatBillions(company.estimatedAnnualRentBillions)}/yr
              </dd>
            </div>
          </dl>
        </div>

        {/* Chart + 1-sentence summary + accessible table of the same data */}
        <div className="mt-6 rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-[18px]">
            How much of {company.legalName} can be replaced with open tools
          </h2>
          <p className="mt-1 text-[14px] text-[var(--ink-body)]">
            Roughly {openAndBuildablePct}% of this business model is covered by free open-source software that already exists today or missing software that home computers can write, while {company.moatSplit.hardAtomsAndPatentsPct}% involves physical equipment, active patents, or government charters.
          </p>

          <div
            aria-hidden="true"
            className="mt-3.5 flex h-3.5 w-full overflow-hidden rounded-[6px] border border-[var(--line-divider)] bg-[var(--bg-mist)]"
          >
            <div
              style={{
                width: `${company.moatSplit.alreadyOpenPct}%`,
                background: 'var(--bar-open-gradient)'
              }}
            />
            <div
              style={{
                width: `${company.moatSplit.cleanRoomGapPct}%`,
                background: 'var(--bar-build-gradient)'
              }}
            />
            <div
              style={{ width: `${company.moatSplit.hardAtomsAndPatentsPct}%` }}
              className="bg-[var(--line-control)] opacity-35"
            />
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--line-divider)] text-[var(--ink-muted)]">
                  <th className="py-2 pr-3 font-medium">Part of the business</th>
                  <th className="py-2 px-3 font-medium">What it means in plain English</th>
                  <th className="py-2 pl-3 text-right font-medium">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-divider)] tabular-nums">
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--blue-deep)]">Free open-source today</td>
                  <td className="py-2 px-3 text-[var(--ink-body)]">
                    Already available as free MIT or Apache-2.0 software anyone can download
                  </td>
                  <td className="py-2 pl-3 text-right font-semibold text-[var(--blue-deep)]">
                    {company.moatSplit.alreadyOpenPct}%
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--rose-deep)]">Missing software to write</td>
                  <td className="py-2 px-3 text-[var(--ink-body)]">
                    Estimated at {company.homeGpuHoursToReplicate.toLocaleString()} hours of home computer time ({formatUsd(company.electricityCostUsd)} of electricity)
                  </td>
                  <td className="py-2 pl-3 text-right font-semibold text-[var(--rose-deep)]">
                    {company.moatSplit.cleanRoomGapPct}%
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-medium text-[var(--ink-primary)]">Physical equipment or licenses</td>
                  <td className="py-2 px-3 text-[var(--ink-body)]">
                    Trucks, warehouses, machines, active 20-year patents, or government licenses
                  </td>
                  <td className="py-2 pl-3 text-right font-semibold text-[var(--ink-primary)]">
                    {company.moatSplit.hardAtomsAndPatentsPct}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-5 border-t border-[var(--line-divider)] pt-4 text-[13.5px] leading-[1.5] md:grid-cols-2">
            <div>
              <h3 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                How customers get locked in today
              </h3>
              <p className="mt-1 text-[var(--ink-body)]">{company.rentExtractionMechanism}</p>
            </div>
            <div>
              <h3 className="text-[14px] font-semibold text-[var(--ink-primary)]">
                What still requires physical equipment or licenses
              </h3>
              <p className="mt-1 text-[var(--ink-body)]">{company.residualMoatAnalysis}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Small Local Team Blueprint */}
      {company.minimumViableLocalScale && (
        <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-6">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div>
              <h2 className="text-[22px] sm:text-[24px]">
                What it costs a small local team: {company.minimumViableLocalScale.headline}
              </h2>
              <p className="mt-2 text-[14.5px] leading-[1.5] text-[var(--ink-body)]">
                {company.minimumViableLocalScale.regionalUnitDescription}
              </p>
            </div>

            <dl className="grid shrink-0 grid-cols-3 gap-4 rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-sky-soft)] px-4 py-3 text-left">
              <div>
                <dt className="text-[12px] text-[var(--ink-muted)]">Team size</dt>
                <dd className="mt-0.5 text-[18px] font-semibold tabular-nums text-[var(--ink-primary)]">
                  {company.minimumViableLocalScale.teamSize}{' '}
                  {company.minimumViableLocalScale.teamSize === 1 ? 'person' : 'people'}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--ink-muted)]">Startup equipment</dt>
                <dd className="mt-0.5 text-[18px] font-semibold tabular-nums text-[var(--blue-deep)]">
                  {formatUsd(company.minimumViableLocalScale.totalCapexUsd)}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] text-[var(--ink-muted)]">Est. payback</dt>
                <dd className="mt-0.5 text-[18px] font-semibold tabular-nums text-[var(--ink-primary)]">
                  {company.minimumViableLocalScale.estimatedPaybackMonths} months
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-mist)] px-4 py-3 text-[13.5px] text-[var(--ink-primary)]">
            <strong className="font-semibold">Expected local output and savings:</strong>{' '}
            {company.minimumViableLocalScale.annualThroughputDescription}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[13px] font-medium text-[var(--ink-muted)]">Free software used:</span>
            {company.minimumViableLocalScale.openStackSummary.map((item) => (
              <span
                key={item}
                className="rounded-[7px] border border-[var(--line-divider)] bg-[var(--bg-mist)] px-2.5 py-1 text-[12px] font-medium text-[var(--ink-primary)]"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {company.minimumViableLocalScale.equipmentBreakdown.map((eq) => (
              <div
                key={eq.label}
                className="rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[14.5px] font-semibold text-[var(--ink-primary)]">{eq.label}</h3>
                  <span className="font-semibold tabular-nums text-[var(--blue-deep)]">
                    {formatUsd(eq.costUsd)}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-[1.45] text-[var(--ink-body)]">{eq.notes}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <HomeGpuSimulator
        heading={`How fast home computers could write the missing software for ${company.legalName}`}
        baseGpuHours={company.homeGpuHoursToReplicate}
        annualRentBillions={company.estimatedAnnualRentBillions}
        compact
      />

      {/* Capability Breakdown: 1 separate module per card */}
      <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-[22px]">
          Free open-source tools that already cover parts of {company.legalName}
        </h2>
        <p className="mt-1.5 text-[14px] text-[var(--ink-body)]">
          Each block below shows an existing open-source project you can download today, plus any expired or active patents on that part of the business.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {company.capabilities.map((cap) => (
            <div
              key={cap.id}
              className="flex flex-col justify-between rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                  <span className="font-medium text-[var(--blue-deep)]">
                    {formatPlainLayer(cap.layer)}
                  </span>
                  <span className="tabular-nums text-[var(--ink-muted)]">
                    {cap.incumbentRevenueSharePct}% of company revenue
                  </span>
                </div>
                <h3 className="mt-1.5 text-[17px] text-[var(--ink-primary)]">{cap.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-[1.5] text-[var(--ink-body)]">{cap.description}</p>

                {cap.existingOss.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <div className="text-[12.5px] font-medium text-[var(--blue-deep)]">
                      Free open-source tools available today ({cap.alreadyOpenPct}% ready)
                    </div>
                    {cap.existingOss.map((oss) => (
                      <a
                        key={oss.name}
                        href={oss.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-11 flex items-center justify-between rounded-[8px] border border-[var(--line-divider)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-[13px] transition duration-150 hover:border-[var(--line-control)]"
                      >
                        <div>
                          <span className="font-semibold text-[var(--ink-primary)]">{oss.name}</span>{' '}
                          <span className="text-[12px] text-[var(--ink-muted)]">({oss.license} license)</span>
                          <div className="mt-0.5 text-[12.5px] text-[var(--ink-body)]">{oss.role}</div>
                        </div>
                        <ExternalLink
                          strokeWidth={1.75}
                          className="ml-2 size-4 shrink-0 text-[var(--blue-deep)]"
                          aria-hidden="true"
                        />
                      </a>
                    ))}
                  </div>
                )}

                {cap.patentLock && (
                  <div
                    className={cn(
                      'mt-3.5 rounded-[8px] border border-[var(--line-divider)] p-3.5 text-[13px]',
                      cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN'
                        ? 'bg-[var(--bg-sky-soft)] text-[var(--ink-primary)]'
                        : 'bg-[var(--bg-rose-soft)] text-[var(--ink-primary)]'
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2 font-medium">
                      {cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN' ? (
                        <Unlock strokeWidth={1.75} className="size-4 text-[var(--blue-deep)]" aria-hidden="true" />
                      ) : (
                        <Lock strokeWidth={1.75} className="size-4 text-[var(--rose-deep)]" aria-hidden="true" />
                      )}
                      <a
                        href={cap.patentLock.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 underline"
                      >
                        <span>Patent {cap.patentLock.patentNumber}</span>
                        <ExternalLink strokeWidth={1.75} className="size-3" aria-hidden="true" />
                      </a>
                      <span>
                        {cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN'
                          ? `Expired on ${cap.patentLock.expirationDate} (free for anyone to build)`
                          : `Active patent, off-limits until ${cap.patentLock.expirationDate}`}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] text-[var(--ink-body)]">{cap.patentLock.unlockImpact}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line-divider)] pt-3">
                <div className="text-[12.5px] tabular-nums text-[var(--ink-muted)]">
                  {cap.gpuHoursRequired > 0
                    ? `Missing code progress: ${cap.gpuHoursCompleted.toLocaleString()} of ${cap.gpuHoursRequired.toLocaleString()} computer-hours`
                    : 'Physical equipment or government license'}
                </div>
                {cap.targetPrimitiveSlug && (
                  <button
                    type="button"
                    onClick={() => onSelectPrimitive(cap.targetPrimitiveSlug!)}
                    className="min-h-11 rounded-[8px] bg-[var(--blue-action)] px-3.5 text-[13px] font-medium text-white transition duration-150 hover:opacity-95"
                  >
                    Inspect brand-free code module
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Step-by-Step Physical Supply Chain & Parts Price List */}
      {company.supplyChain.length > 0 && (
        <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="border-b border-[var(--line-divider)] pb-4">
            <h2 className="text-[22px]">
              Step-by-step physical supply chain and parts price list
            </h2>
            <p className="mt-1.5 text-[14px] text-[var(--ink-body)]">
              Where manual work slows things down today, how off-the-shelf sensors and open robotics automate each stage, and what every part costs.
            </p>
          </div>

          <div className="mt-5 space-y-4">
            {company.supplyChain.map((node) => {
              const badge = HORIZON_BADGE[node.horizon];
              return (
                <div
                  key={node.id}
                  className="rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-4 sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="text-[13px] font-medium text-[var(--blue-deep)]">
                      {STAGE_LABELS[node.stage]}
                    </div>
                    <span className={cn('self-start rounded-[6px] px-2.5 py-1 text-[12px] font-medium', badge.classes)}>
                      {badge.label}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-[18px] text-[var(--ink-primary)]">{node.title}</h3>

                  <div className="mt-3.5 grid grid-cols-1 gap-3.5 text-[13.5px] md:grid-cols-2">
                    <div className="rounded-[8px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-3.5">
                      <div className="text-[12.5px] font-semibold text-[var(--rose-deep)]">
                        Manual bottleneck today
                      </div>
                      <p className="mt-1 leading-[1.5] text-[var(--ink-body)]">
                        {node.currentLaborBottleneck}
                      </p>
                    </div>
                    <div className="rounded-[8px] border border-[var(--line-divider)] bg-[var(--bg-sky-soft)] p-3.5">
                      <div className="text-[12.5px] font-semibold text-[var(--blue-deep)]">
                        Open automation solution
                      </div>
                      <p className="mt-1 leading-[1.5] text-[var(--ink-primary)]">
                        {node.automationPath}
                      </p>
                    </div>
                  </div>

                  {node.ros2OrOpenStack.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <span className="text-[12.5px] font-medium text-[var(--ink-muted)]">
                        Open robotics &amp; control software:
                      </span>
                      {node.ros2OrOpenStack.map((pkg) => (
                        <span
                          key={pkg}
                          className="rounded-[6px] border border-[var(--line-divider)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono text-[12px] text-[var(--ink-primary)]"
                        >
                          {pkg}
                        </span>
                      ))}
                    </div>
                  )}

                  {node.bom.length > 0 && (
                    <div className="mt-4 overflow-x-auto rounded-[8px] border border-[var(--line-divider)] bg-[var(--bg-surface)]">
                      <table className="w-full border-collapse text-left text-[13px]">
                        <thead className="border-b border-[var(--line-divider)] bg-[var(--bg-mist)] text-[12px] text-[var(--ink-muted)]">
                          <tr>
                            <th className="px-3.5 py-2.5 font-medium">Part or equipment</th>
                            <th className="px-3.5 py-2.5 font-medium">Details</th>
                            <th className="px-3.5 py-2.5 font-medium">Availability</th>
                            <th className="px-3.5 py-2.5 text-right font-medium">Est. unit price</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--line-divider)]">
                          {node.bom.map((b) => (
                            <tr key={b.item}>
                              <td className="px-3.5 py-2.5 font-medium text-[var(--ink-primary)]">{b.item}</td>
                              <td className="px-3.5 py-2.5 text-[var(--ink-body)]">{b.spec}</td>
                              <td className="px-3.5 py-2.5 text-[var(--blue-deep)]">{b.openHardwareOrCots}</td>
                              <td className="px-3.5 py-2.5 text-right font-medium tabular-nums text-[var(--ink-primary)]">
                                {formatUsd(b.estimatedUnitCostUsd)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Help Verify This Company */}
      <section className="rounded-[20px] border border-[var(--line-divider)] subtle-band p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-[18px]">Help verify {company.legalName} on your computer</h2>
            <p className="mt-1 text-[13.5px] text-[var(--ink-body)]">
              Run this terminal command to check public SEC filings and test the brand-free open-source modules locally.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-[14px] border border-[var(--line-control)] bg-[var(--bg-surface)] p-1.5 pl-3.5">
            <code className="font-mono text-[12.5px] text-[var(--ink-primary)] select-all">{tickerCmd}</code>
            <button
              type="button"
              onClick={copyCmd}
              aria-label={copied ? 'Command copied' : 'Copy company verification command'}
              className="min-h-11 inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-mist)] px-3 text-[12.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
            >
              <span className="icon-swap-wrap" aria-hidden="true">
                <Check
                  strokeWidth={1.75}
                  className={cn(
                    'icon-swap-item size-4 text-[var(--blue-deep)]',
                    copied ? 'icon-swap-in' : 'icon-swap-out'
                  )}
                />
                <Copy
                  strokeWidth={1.75}
                  className={cn(
                    'icon-swap-item size-4 text-[var(--ink-body)]',
                    !copied ? 'icon-swap-in' : 'icon-swap-out'
                  )}
                />
              </span>
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Public Records & Patent Sources */}
      <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-[18px]">Public government filings and patent records cited</h2>
        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {company.citations.map((cit, i) => (
            <a
              key={`${cit.url}-${i}`}
              href={cit.url}
              target="_blank"
              rel="noreferrer"
              className="min-h-11 flex items-center justify-between rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-mist)] px-4 py-2.5 text-[13px] transition duration-150 hover:border-[var(--line-control)]"
            >
              <div className="min-w-0">
                <div className="text-[11.5px] font-medium text-[var(--blue-deep)]">
                  {cit.sourceType.replace(/_/g, ' ')}
                </div>
                <div className="truncate font-medium text-[var(--ink-primary)]">{cit.title}</div>
              </div>
              <ExternalLink
                strokeWidth={1.75}
                className="ml-3 size-4 shrink-0 text-[var(--blue-deep)]"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
