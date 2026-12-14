import React, { useState } from 'react';
import type { AutomationHorizon, CompanyTearDown, SupplyChainStage } from '@osa/shared';
import { ArrowLeft, ExternalLink, Lock, Unlock, Copy, Check } from 'lucide-react';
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
    label: 'READY TODAY · COTS + OPEN AI',
    classes: 'bg-[var(--accent-green-bg)] text-[var(--accent-green)] ring-1 ring-inset ring-[var(--accent-green-ring)]'
  },
  EXPIRED_PATENT_UNLOCK: {
    label: 'PUBLIC DOMAIN · EXPIRED PATENT',
    classes: 'bg-[var(--accent-green-bg)] text-[var(--accent-green)] ring-1 ring-inset ring-[var(--accent-green-ring)]'
  },
  ROBOTICS_FRONTIER_1_3YR: {
    label: '1–3 YR DEXTERITY FRONTIER',
    classes: 'border border-[var(--line-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
  },
  HARD_ATOMS_OR_PATENT_LOCKED: {
    label: 'QUARANTINED PATENT / HARD CAPEX',
    classes: 'bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]'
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
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 self-start rounded-[6px] border border-[var(--line-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-[12.5px] q-head text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-well)]"
        >
          <ArrowLeft className="size-3.5" />
          Back to S&amp;P 500 Solutions Ledger
        </button>

        <a
          href={company.edgar10kUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <span className="inline-block size-1.5 rounded-full bg-[var(--accent-blue)]" />
          <span>SEC EDGAR PRIMARY FILINGS · CIK {company.cik}</span>
          <ExternalLink className="size-3.5" />
        </a>
      </div>

      {/* Executive Summary Card */}
      <section className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-well)] px-2.5 py-0.5 font-mono text-xs font-medium text-[var(--ink-primary)]">
                {company.ticker}
              </span>
              <span className="text-[13px] text-[var(--ink-secondary)]">
                {company.sector} · {company.subIndustry}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--ink-primary)]">
                <span
                  className={cn(
                    'inline-block size-1.5 rounded-full',
                    company.verificationTier === 'QUORUM_VERIFIED'
                      ? 'bg-[var(--accent-green)]'
                      : 'bg-[var(--accent-amber)]'
                  )}
                />
                {company.verificationTier === 'QUORUM_VERIFIED' ? 'QUORUM VERIFIED (2/2)' : company.verificationTier}
              </span>
            </div>
            <h1 className="mt-2.5 q-head-hero text-3xl text-balance text-[var(--ink-primary)] sm:text-[38px]">
              {company.legalName}
            </h1>
            <p className="mt-3 max-w-3xl text-[15px] leading-[1.5] text-pretty text-[var(--ink-secondary)]">
              {company.executiveXRay}
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3.5">
              <div className="ox-label text-[var(--ink-muted)]">MARKET CAP</div>
              <div className="mt-1 q-head text-[20px] tabular-nums text-[var(--ink-primary)]">
                {formatBillions(company.marketCapBillions)}
              </div>
            </div>
            <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3.5">
              <div className="ox-label text-[var(--ink-muted)]">ANNUAL REVENUE</div>
              <div className="mt-1 q-head text-[20px] tabular-nums text-[var(--ink-primary)]">
                {formatBillions(company.annualRevenueBillions)}
              </div>
            </div>
            <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3.5">
              <div className="ox-label text-[var(--ink-muted)]">OP. MARGIN</div>
              <div className="mt-1 q-head text-[20px] tabular-nums text-[var(--ink-primary)]">
                {company.operatingMarginPct}%
              </div>
            </div>
            <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-subtle)] p-3.5">
              <div className="ox-label text-[var(--accent-blue)]">MARGIN POOL</div>
              <div className="mt-1 q-head text-[20px] tabular-nums text-[var(--ink-primary)]">
                {formatBillions(company.estimatedAnnualRentBillions)}/yr
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-[8px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px]">
            <span className="text-[var(--accent-green)]">
              ■ {company.moatSplit.alreadyOpenPct}% Deployable Permissive Open Source Today
            </span>
            <span className="text-[var(--accent-blue)]">
              ■ {company.moatSplit.cleanRoomGapPct}% Clean-Room Spec Delta ({company.homeGpuHoursToReplicate.toLocaleString()} GPU hrs)
            </span>
            <span className="text-[var(--ink-secondary)]">
              ■ {company.moatSplit.hardAtomsAndPatentsPct}% Physical Capex / Active Patents / Charters
            </span>
          </div>
          <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-[2px] bg-[var(--bg-subtle)]">
            <div style={{ width: `${company.moatSplit.alreadyOpenPct}%` }} className="bg-[var(--accent-green)]" />
            <div style={{ width: `${company.moatSplit.cleanRoomGapPct}%` }} className="bg-[var(--accent-blue)]" />
            <div style={{ width: `${company.moatSplit.hardAtomsAndPatentsPct}%` }} className="bg-[#c7c2b6]" />
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-4 border-t border-[var(--line-soft)] pt-3.5 text-[13px] leading-[1.45] md:grid-cols-2">
            <div>
              <div className="ox-label text-[var(--ink-muted)]">INCUMBENT TOLLBOOTH MECHANISM</div>
              <p className="mt-1 text-[var(--ink-primary)]">{company.rentExtractionMechanism}</p>
            </div>
            <div>
              <div className="ox-label text-[var(--ink-muted)]">RESIDUAL NON-CODE BARRIER</div>
              <p className="mt-1 text-[var(--ink-primary)]">{company.residualMoatAnalysis}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Deployable Open Solution Blueprint (Minimum Viable Local Scale) */}
      {company.minimumViableLocalScale && (
        <section className="rounded-[10px] border border-[var(--accent-green-ring)] bg-[var(--bg-surface)] p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div>
              <div className="inline-flex items-center gap-2 rounded-[4px] bg-[var(--accent-green-bg)] px-2.5 py-1 ox-label text-[var(--accent-green)]">
                <span>DEPLOYABLE OPEN SOLUTION // MINIMUM VIABLE LOCAL SCALE</span>
              </div>
              <h2 className="mt-2 q-head text-[24px] text-[var(--ink-primary)]">
                {company.minimumViableLocalScale.headline}
              </h2>
              <p className="mt-1 max-w-3xl text-[14px] leading-[1.45] text-[var(--ink-secondary)]">
                {company.minimumViableLocalScale.regionalUnitDescription}
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-3 gap-2.5">
              <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3">
                <div className="ox-label text-[var(--ink-muted)]">TEAM</div>
                <div className="mt-0.5 q-head text-[18px] tabular-nums text-[var(--ink-primary)]">
                  {company.minimumViableLocalScale.teamSize}{' '}
                  {company.minimumViableLocalScale.teamSize === 1 ? 'person' : 'people'}
                </div>
              </div>
              <div className="rounded-[6px] border border-[var(--accent-green-ring)] bg-[var(--accent-green-bg)] p-3">
                <div className="ox-label text-[var(--accent-green)]">TOTAL CAPEX</div>
                <div className="mt-0.5 q-head text-[18px] tabular-nums text-[var(--accent-green)]">
                  {formatUsd(company.minimumViableLocalScale.totalCapexUsd)}
                </div>
              </div>
              <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3">
                <div className="ox-label text-[var(--ink-muted)]">PAYBACK</div>
                <div className="mt-0.5 q-head text-[18px] tabular-nums text-[var(--ink-primary)]">
                  {company.minimumViableLocalScale.estimatedPaybackMonths} mo
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-[6px] bg-[var(--bg-subtle)] px-4 py-3 text-[13px] text-[var(--ink-primary)]">
            <strong className="q-head">Regional Output &amp; Savings:</strong>{' '}
            {company.minimumViableLocalScale.annualThroughputDescription}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            <span className="ox-label text-[var(--ink-muted)]">READY OPEN STACK:</span>
            {company.minimumViableLocalScale.openStackSummary.map((item) => (
              <span
                key={item}
                className="rounded-[4px] border border-[var(--line-soft)] bg-[var(--bg-page)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-primary)]"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {company.minimumViableLocalScale.equipmentBreakdown.map((eq) => (
              <div
                key={eq.label}
                className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-page)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="q-head text-[13px] text-[var(--ink-primary)]">{eq.label}</span>
                  <span className="font-mono text-[12.5px] tabular-nums text-[var(--accent-green)]">
                    {formatUsd(eq.costUsd)}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-[1.4] text-[var(--ink-secondary)]">{eq.notes}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <HomeGpuSimulator
        title={`Consumer GPU Time to Clean-Room Replicate ${company.ticker}'s Software & Spec Delta`}
        baseGpuHours={company.homeGpuHoursToReplicate}
        annualRentBillions={company.estimatedAnnualRentBillions}
        compact
      />

      {/* Capability Dependency Graph */}
      <section className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-6">
        <div className="ox-label text-[var(--ink-muted)]">
          OPEN ARCHITECTURE MAPPING // EXISTING PERMISSIVE REPOS FIRST
        </div>
        <h2 className="mt-0.5 q-head text-[20px] text-[var(--ink-primary)]">
          Capability Dependency Graph &amp; Deployable Open Alternatives
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {company.capabilities.map((cap) => (
            <div
              key={cap.id}
              className="flex flex-col justify-between rounded-[8px] border border-[var(--line-soft)] bg-[var(--bg-page)] p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-[var(--accent-blue)]">{cap.layer}</span>
                  <span className="tabular-nums text-[var(--ink-muted)]">
                    {cap.incumbentRevenueSharePct}% revenue share
                  </span>
                </div>
                <h3 className="mt-1 q-head text-[16px] text-[var(--ink-primary)]">{cap.title}</h3>
                <p className="mt-1 text-[13px] leading-[1.45] text-[var(--ink-secondary)]">{cap.description}</p>

                {cap.existingOss.length > 0 && (
                  <div className="mt-3.5 space-y-1.5">
                    <div className="ox-label text-[var(--accent-green)]">
                      DEPLOYABLE OPEN-SOURCE FOUNDATION ({cap.alreadyOpenPct}% COVERAGE)
                    </div>
                    {cap.existingOss.map((oss) => (
                      <a
                        key={oss.name}
                        href={oss.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-surface)] px-3 py-2 text-xs transition duration-150 hover:border-[var(--line-strong)]"
                      >
                        <div>
                          <span className="q-head text-[var(--ink-primary)]">{oss.name}</span>{' '}
                          <span className="font-mono text-[10.5px] text-[var(--ink-muted)]">({oss.license})</span>
                          <div className="mt-0.5 text-[11.5px] text-[var(--ink-secondary)]">{oss.role}</div>
                        </div>
                        <ExternalLink className="size-3.5 shrink-0 text-[var(--ink-muted)]" />
                      </a>
                    ))}
                  </div>
                )}

                {cap.patentLock && (
                  <div
                    className={cn(
                      'mt-3 rounded-[6px] border p-3 text-xs',
                      cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN'
                        ? 'border-[var(--accent-green-ring)] bg-[var(--accent-green-bg)] text-[var(--ink-primary)]'
                        : 'border-[var(--accent-amber)]/30 bg-[var(--accent-amber-bg)] text-[var(--ink-primary)]'
                    )}
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                      {cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN' ? (
                        <Unlock className="size-3.5 text-[var(--accent-green)]" />
                      ) : (
                        <Lock className="size-3.5 text-[var(--accent-amber)]" />
                      )}
                      <a href={cap.patentLock.url} target="_blank" rel="noreferrer" className="underline">
                        {cap.patentLock.patentNumber}
                      </a>
                      <span>
                        ·{' '}
                        {cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN'
                          ? `EXPIRED ${cap.patentLock.expirationDate} (PUBLIC DOMAIN)`
                          : `QUARANTINED UNTIL ${cap.patentLock.expirationDate}`}
                      </span>
                    </div>
                    <p className="mt-1 text-[11.5px] text-[var(--ink-secondary)]">{cap.patentLock.unlockImpact}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line-soft)] pt-3">
                <div className="font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                  {cap.gpuHoursRequired > 0
                    ? `Clean-room spec: ${cap.gpuHoursCompleted.toLocaleString()} / ${cap.gpuHoursRequired.toLocaleString()} GPU hrs`
                    : 'Non-software physical or statutory charter layer'}
                </div>
                {cap.targetPrimitiveSlug && (
                  <button
                    type="button"
                    onClick={() => onSelectPrimitive(cap.targetPrimitiveSlug!)}
                    className="rounded-[6px] bg-[var(--cta-bg)] px-3 py-1.5 text-[12px] q-head text-[var(--cta-ink)] transition duration-150 hover:opacity-90"
                  >
                    Open Clean-Room Spec ▸
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Physical Supply-Chain DAG & Hardware BOMs in Light Technical Schematic Style */}
      {company.supplyChain.length > 0 && (
        <section className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-soft)] pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="ox-fig-tag">FIG. 03</span>
                <span className="ox-label text-[var(--ink-secondary)]">
                  PHYSICAL SUPPLY-CHAIN DAG &amp; PATH TO FULL AUTOMATION
                </span>
              </div>
              <h2 className="mt-1.5 q-head text-[20px] text-[var(--ink-primary)]">
                Hardware Bills of Materials, Expired Patents &amp; ROS2 Workcells
              </h2>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {company.supplyChain.map((node) => {
              const badge = HORIZON_BADGE[node.horizon];
              return (
                <div
                  key={node.id}
                  className="rounded-[8px] border border-[var(--line-soft)] bg-[var(--bg-page)] p-4"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="ox-label text-[var(--ink-muted)]">{STAGE_LABELS[node.stage]}</div>
                    <span className={cn('self-start rounded-[4px] px-2 py-0.5 font-mono text-[10px]', badge.classes)}>
                      {badge.label}
                    </span>
                  </div>

                  <h3 className="mt-1.5 q-head text-[17px] text-[var(--ink-primary)]">{node.title}</h3>

                  <div className="mt-3 grid grid-cols-1 gap-3 text-[13px] md:grid-cols-2">
                    <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3">
                      <div className="ox-label text-[var(--ink-muted)]">INCUMBENT / LABOR BOTTLENECK</div>
                      <p className="mt-1 leading-[19px] text-[var(--ink-secondary)]">{node.currentLaborBottleneck}</p>
                    </div>
                    <div className="rounded-[6px] border border-[var(--accent-green-ring)] bg-[var(--accent-green-bg)] p-3">
                      <div className="ox-label text-[var(--accent-green)]">DEPLOYABLE AUTOMATION SOLUTION</div>
                      <p className="mt-1 leading-[19px] text-[var(--ink-primary)]">{node.automationPath}</p>
                    </div>
                  </div>

                  {node.ros2OrOpenStack.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="ox-label text-[var(--ink-muted)]">OPEN STACK:</span>
                      {node.ros2OrOpenStack.map((pkg) => (
                        <span
                          key={pkg}
                          className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-primary)]"
                        >
                          {pkg}
                        </span>
                      ))}
                    </div>
                  )}

                  {node.bom.length > 0 && (
                    <div className="mt-3 overflow-x-auto rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-surface)]">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[var(--line-soft)] bg-[var(--bg-well)] font-mono text-[10.5px] uppercase tracking-[0.04em] text-[var(--ink-muted)]">
                          <tr>
                            <th className="px-3.5 py-2 font-normal">BOM COMPONENT</th>
                            <th className="px-3.5 py-2 font-normal">ENGINEERING SPEC</th>
                            <th className="px-3.5 py-2 font-normal">PROCUREMENT CLASS</th>
                            <th className="px-3.5 py-2 text-right font-normal">UNIT COST</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--line-soft)]">
                          {node.bom.map((b) => (
                            <tr key={b.item}>
                              <td className="px-3.5 py-2.5 q-head text-[var(--ink-primary)]">{b.item}</td>
                              <td className="px-3.5 py-2.5 font-mono text-[11px] text-[var(--ink-secondary)]">
                                {b.spec}
                              </td>
                              <td className="px-3.5 py-2.5 font-mono text-[11px] text-[var(--accent-green)]">
                                {b.openHardwareOrCots}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[var(--ink-primary)]">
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

      <section className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="text-xs text-[var(--ink-secondary)]">
            <span className="ox-label text-[var(--accent-green)]">CONTRIBUTE VERIFICATION COMPUTE: </span>
            Audit public SEC 10-K disclosures or run Room B blind primitive assertions locally.
          </div>
          <div className="flex items-center gap-2 rounded-[6px] border border-[var(--line-strong)] bg-[var(--bg-surface)] px-3 py-1.5">
            <span className="font-mono text-xs text-[var(--accent-green)]">~&gt;</span>
            <code className="font-mono text-xs text-[var(--ink-primary)] select-all">{tickerCmd}</code>
            <button
              type="button"
              onClick={copyCmd}
              aria-label="Copy company contribute CLI command"
              className="rounded-[4px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-1 text-[var(--ink-secondary)] hover:text-[var(--accent-green)]"
            >
              {copied ? <Check className="size-3.5 text-[var(--accent-green)]" /> : <Copy className="size-3.5" />}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-5">
        <div className="ox-label text-[var(--ink-muted)]">
          PRIMARY REGULATORY &amp; PATENT PROVENANCE (CLEAN-ROOM ROOM A)
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {company.citations.map((cit, i) => (
            <a
              key={`${cit.url}-${i}`}
              href={cit.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] px-3.5 py-2.5 text-xs transition duration-150 hover:border-[var(--line-strong)]"
            >
              <div className="min-w-0">
                <div className="font-mono text-[10px] text-[var(--accent-blue)]">{cit.sourceType}</div>
                <div className="truncate q-head text-[var(--ink-primary)]">{cit.title}</div>
              </div>
              <ExternalLink className="ml-2 size-3.5 shrink-0 text-[var(--ink-muted)]" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
