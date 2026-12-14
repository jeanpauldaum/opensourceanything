import React, { useState } from 'react';
import type { AutomationHorizon, CompanyTearDown, SupplyChainStage } from '@osa/shared';
import {
  ArrowLeft,
  ExternalLink,
  Lock,
  Unlock,
  Copy,
  Check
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
    label: 'READY TODAY · COTS + OPEN AI',
    classes: 'bg-[#002923] text-[#00d892] ring-1 ring-inset ring-[#00d892]/30'
  },
  EXPIRED_PATENT_UNLOCK: {
    label: 'PUBLIC DOMAIN · EXPIRED PATENT',
    classes: 'bg-[#002923] text-[#00d892] ring-1 ring-inset ring-[#00d892]/30'
  },
  ROBOTICS_FRONTIER_1_3YR: {
    label: '1–3 YR DEXTERITY FRONTIER',
    classes: 'border border-[#303235] bg-[#181a1d] text-[#dedede]'
  },
  HARD_ATOMS_OR_PATENT_LOCKED: {
    label: 'QUARANTINED PATENT / HARD CAPEX',
    classes: 'border border-[#f69e00]/35 bg-[#261a05] text-[#f69e00]'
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
      {/* Top Breadcrumb & Audited SEC Filing Link */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 self-start rounded-[6px] border border-[rgba(9,10,11,0.14)] bg-[#ffffff] px-3.5 py-1.5 text-[12.5px] q-head text-[#111212] transition duration-150 hover:bg-[#f4f3f0]"
        >
          <ArrowLeft className="size-3.5" />
          Back to S&amp;P 500 Solutions Ledger
        </button>

        <a
          href={company.edgar10kUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[rgba(9,10,11,0.65)] hover:text-[#111212]"
        >
          <span className="inline-block size-1.5 rounded-full bg-[#3c79a2]" />
          <span>SEC EDGAR PRIMARY FILINGS · CIK {company.cik}</span>
          <ExternalLink className="size-3.5" />
        </a>
      </div>

      {/* Quartr Institutional Filing & Open-Solution Summary Card */}
      <section className="rounded-[10px] border border-[rgba(9,10,11,0.12)] bg-[#ffffff] p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[4px] bg-[#0d0d0e] px-2.5 py-0.5 font-mono text-xs text-[#fcfdfd]">
                {company.ticker}
              </span>
              <span className="text-[13px] text-[rgba(9,10,11,0.65)]">
                {company.sector} · {company.subIndustry}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#eef0f2] px-2 py-0.5 font-mono text-[10.5px] text-[#111212]">
                <span
                  className={cn(
                    'inline-block size-1.5 rounded-full',
                    company.verificationTier === 'QUORUM_VERIFIED' ? 'bg-[#046c4e]' : 'bg-[#d98200]'
                  )}
                />
                {company.verificationTier === 'QUORUM_VERIFIED' ? 'QUORUM VERIFIED (2/2)' : company.verificationTier}
              </span>
            </div>
            <h1 className="mt-2.5 q-head-hero text-3xl text-balance text-[#111212] sm:text-[38px]">
              {company.legalName}
            </h1>
            <p className="mt-3 max-w-3xl text-[15px] leading-[1.5] text-pretty text-[rgba(9,10,11,0.65)]">
              {company.executiveXRay}
            </p>
          </div>

          <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
            <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-3.5">
              <div className="font-mono text-[10.5px] uppercase text-[rgba(9,10,11,0.49)]">MARKET CAP</div>
              <div className="mt-1 q-head text-[20px] tabular-nums text-[#111212]">
                {formatBillions(company.marketCapBillions)}
              </div>
            </div>
            <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-3.5">
              <div className="font-mono text-[10.5px] uppercase text-[rgba(9,10,11,0.49)]">ANNUAL REVENUE</div>
              <div className="mt-1 q-head text-[20px] tabular-nums text-[#111212]">
                {formatBillions(company.annualRevenueBillions)}
              </div>
            </div>
            <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-3.5">
              <div className="font-mono text-[10.5px] uppercase text-[rgba(9,10,11,0.49)]">OP. MARGIN</div>
              <div className="mt-1 q-head text-[20px] tabular-nums text-[#111212]">
                {company.operatingMarginPct}%
              </div>
            </div>
            <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#eef0f2] p-3.5">
              <div className="font-mono text-[10.5px] uppercase text-[#3c79a2]">MARGIN POOL</div>
              <div className="mt-1 q-head text-[20px] tabular-nums text-[#111212]">
                {formatBillions(company.estimatedAnnualRentBillions)}/yr
              </div>
            </div>
          </div>
        </div>

        {/* Quartr Warm-Clay Filing Takeaway Well */}
        <div className="mt-5 rounded-[8px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11.5px]">
            <span className="text-[#046c4e]">
              ■ {company.moatSplit.alreadyOpenPct}% Deployable Permissive Open Source Today
            </span>
            <span className="text-[#3c79a2]">
              ■ {company.moatSplit.cleanRoomGapPct}% Clean-Room Spec Delta ({company.homeGpuHoursToReplicate.toLocaleString()} GPU hrs)
            </span>
            <span className="text-[rgba(9,10,11,0.65)]">
              ■ {company.moatSplit.hardAtomsAndPatentsPct}% Physical Capex / Active Patents / Charters
            </span>
          </div>
          <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-[2px] bg-[#eef0f2]">
            <div style={{ width: `${company.moatSplit.alreadyOpenPct}%` }} className="bg-[#046c4e]" />
            <div style={{ width: `${company.moatSplit.cleanRoomGapPct}%` }} className="bg-[#3c79a2]" />
            <div style={{ width: `${company.moatSplit.hardAtomsAndPatentsPct}%` }} className="bg-[#cfc9bc]" />
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-4 border-t border-[rgba(9,10,11,0.10)] pt-3.5 text-[13px] leading-[1.45] md:grid-cols-2">
            <div>
              <div className="font-mono text-[10.5px] uppercase tracking-[0.04em] text-[rgba(9,10,11,0.49)]">
                INCUMBENT TOLLBOOTH MECHANISM
              </div>
              <p className="mt-1 text-[#111212]">{company.rentExtractionMechanism}</p>
            </div>
            <div>
              <div className="font-mono text-[10.5px] uppercase tracking-[0.04em] text-[rgba(9,10,11,0.49)]">
                RESIDUAL NON-CODE BARRIER
              </div>
              <p className="mt-1 text-[#111212]">{company.residualMoatAnalysis}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SOLUTION FIRST: Minimum Viable Local Scale (Deployable Regional Solution Blueprint) */}
      {company.minimumViableLocalScale && (
        <section className="rounded-[10px] border border-[#046c4e]/30 bg-[#ffffff] p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div>
              <div className="inline-flex items-center gap-2 rounded-[4px] bg-[#046c4e]/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.04em] text-[#046c4e]">
                <span>DEPLOYABLE OPEN SOLUTION // MINIMUM VIABLE LOCAL SCALE</span>
              </div>
              <h2 className="mt-2 q-head text-[24px] text-[#111212]">
                {company.minimumViableLocalScale.headline}
              </h2>
              <p className="mt-1 max-w-3xl text-[14px] leading-[1.45] text-[rgba(9,10,11,0.65)]">
                {company.minimumViableLocalScale.regionalUnitDescription}
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-3 gap-2.5">
              <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-3">
                <div className="font-mono text-[10px] uppercase text-[rgba(9,10,11,0.49)]">OPERATOR TEAM</div>
                <div className="mt-0.5 q-head text-[18px] tabular-nums text-[#111212]">
                  {company.minimumViableLocalScale.teamSize}{' '}
                  {company.minimumViableLocalScale.teamSize === 1 ? 'person' : 'people'}
                </div>
              </div>
              <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-3">
                <div className="font-mono text-[10px] uppercase text-[rgba(9,10,11,0.49)]">TOTAL CAPEX</div>
                <div className="mt-0.5 q-head text-[18px] tabular-nums text-[#046c4e]">
                  {formatUsd(company.minimumViableLocalScale.totalCapexUsd)}
                </div>
              </div>
              <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-3">
                <div className="font-mono text-[10px] uppercase text-[rgba(9,10,11,0.49)]">PAYBACK</div>
                <div className="mt-0.5 q-head text-[18px] tabular-nums text-[#111212]">
                  {company.minimumViableLocalScale.estimatedPaybackMonths} mo
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-[6px] bg-[#eef0f2] px-4 py-3 text-[13px] text-[#111212]">
            <strong className="q-head">Regional Output &amp; Savings:</strong>{' '}
            {company.minimumViableLocalScale.annualThroughputDescription}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10.5px] uppercase text-[rgba(9,10,11,0.49)]">READY OPEN STACK:</span>
            {company.minimumViableLocalScale.openStackSummary.map((item) => (
              <span
                key={item}
                className="rounded-[4px] border border-[rgba(9,10,11,0.12)] bg-[#fbfcfc] px-2.5 py-0.5 font-mono text-[11px] text-[#111212]"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {company.minimumViableLocalScale.equipmentBreakdown.map((eq) => (
              <div
                key={eq.label}
                className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#fbfcfc] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="q-head text-[13px] text-[#111212]">{eq.label}</span>
                  <span className="font-mono text-[12.5px] tabular-nums text-[#046c4e]">
                    {formatUsd(eq.costUsd)}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-[1.4] text-[rgba(9,10,11,0.65)]">{eq.notes}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Per-Company Consumer GPU Equivalence */}
      <HomeGpuSimulator
        title={`Consumer GPU Time to Clean-Room Replicate ${company.ticker}'s Software & Spec Delta`}
        baseGpuHours={company.homeGpuHoursToReplicate}
        annualRentBillions={company.estimatedAnnualRentBillions}
        compact
      />

      {/* Capability Dependency Graph (Existing Permissive OSS First -> Clean-Room Primitives) */}
      <section className="rounded-[10px] border border-[rgba(9,10,11,0.12)] bg-[#ffffff] p-6">
        <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-[rgba(9,10,11,0.49)]">
          OPEN ARCHITECTURE MAPPING // EXISTING PERMISSIVE REPOS FIRST
        </div>
        <h2 className="mt-0.5 q-head text-[20px] text-[#111212]">
          Capability Dependency Graph &amp; Deployable Open Alternatives
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {company.capabilities.map((cap) => (
            <div
              key={cap.id}
              className="flex flex-col justify-between rounded-[8px] border border-[rgba(9,10,11,0.12)] bg-[#fbfcfc] p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-[#3c79a2]">{cap.layer}</span>
                  <span className="tabular-nums text-[rgba(9,10,11,0.49)]">
                    {cap.incumbentRevenueSharePct}% revenue share
                  </span>
                </div>
                <h3 className="mt-1 q-head text-[16px] text-[#111212]">{cap.title}</h3>
                <p className="mt-1 text-[13px] leading-[1.45] text-[rgba(9,10,11,0.65)]">{cap.description}</p>

                {cap.existingOss.length > 0 && (
                  <div className="mt-3.5 space-y-1.5">
                    <div className="font-mono text-[10.5px] uppercase text-[#046c4e]">
                      DEPLOYABLE OPEN-SOURCE FOUNDATION ({cap.alreadyOpenPct}% COVERAGE)
                    </div>
                    {cap.existingOss.map((oss) => (
                      <a
                        key={oss.name}
                        href={oss.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#ffffff] px-3 py-2 text-xs transition duration-150 hover:border-[#111212]"
                      >
                        <div>
                          <span className="q-head text-[#111212]">{oss.name}</span>{' '}
                          <span className="font-mono text-[10.5px] text-[rgba(9,10,11,0.49)]">
                            ({oss.license})
                          </span>
                          <div className="mt-0.5 text-[11.5px] text-[rgba(9,10,11,0.65)]">{oss.role}</div>
                        </div>
                        <ExternalLink className="size-3.5 shrink-0 text-[rgba(9,10,11,0.49)]" />
                      </a>
                    ))}
                  </div>
                )}

                {cap.patentLock && (
                  <div
                    className={cn(
                      'mt-3 rounded-[6px] border p-3 text-xs',
                      cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN'
                        ? 'border-[#046c4e]/25 bg-[#046c4e]/5 text-[#111212]'
                        : 'border-[#d98200]/35 bg-[#d98200]/10 text-[#111212]'
                    )}
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[11px]">
                      {cap.patentLock.status === 'EXPIRED_PUBLIC_DOMAIN' ? (
                        <Unlock className="size-3.5 text-[#046c4e]" />
                      ) : (
                        <Lock className="size-3.5 text-[#d98200]" />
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
                    <p className="mt-1 text-[11.5px] text-[rgba(9,10,11,0.75)]">{cap.patentLock.unlockImpact}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(9,10,11,0.10)] pt-3">
                <div className="font-mono text-[11px] tabular-nums text-[rgba(9,10,11,0.49)]">
                  {cap.gpuHoursRequired > 0
                    ? `Clean-room spec: ${cap.gpuHoursCompleted.toLocaleString()} / ${cap.gpuHoursRequired.toLocaleString()} GPU hrs`
                    : 'Non-software physical or statutory charter layer'}
                </div>
                {cap.targetPrimitiveSlug && (
                  <button
                    type="button"
                    onClick={() => onSelectPrimitive(cap.targetPrimitiveSlug!)}
                    className="rounded-[6px] bg-[#0d0d0e] px-3 py-1.5 text-[12px] q-head text-[#fcfdfd] transition duration-150 hover:bg-[#222426]"
                  >
                    Open Clean-Room Spec ▸
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Oxide Machined Hardware & Supply-Chain Automation Schematic Panel ([FIG. 03]) */}
      {company.supplyChain.length > 0 && (
        <section className="rounded-[4px] border border-[#1f2124] bg-[#0b0e12] p-5 text-[#dedede] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f2124] pb-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="ox-fig-tag">FIG. 03</span>
                <span className="ox-label text-[#a3a4a5]">
                  PHYSICAL SUPPLY-CHAIN DAG &amp; PATH TO FULL AUTOMATION
                </span>
              </div>
              <h2 className="mt-2 text-[22px] font-normal tracking-[-0.02em] text-[#dedede]">
                Hardware Bills of Materials, Expired Patents &amp; ROS2 Workcells
              </h2>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {company.supplyChain.map((node) => {
              const badge = HORIZON_BADGE[node.horizon];
              return (
                <div key={node.id} className="rounded-[4px] border border-[#1f2124] bg-[#131519] p-4">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <div className="ox-label text-[#818284]">{STAGE_LABELS[node.stage]}</div>
                    <span className={cn('self-start rounded-[2px] px-2 py-0.5 font-mono text-[10px]', badge.classes)}>
                      {badge.label}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-[17px] font-normal tracking-[-0.015em] text-[#dedede]">
                    {node.title}
                  </h3>

                  <div className="mt-3 grid grid-cols-1 gap-3 text-[13px] md:grid-cols-2">
                    <div className="rounded-[4px] border border-[#1f2124] bg-[#181a1d] p-3">
                      <div className="ox-label text-[#818284]">INCUMBENT / LABOR BOTTLENECK</div>
                      <p className="mt-1 leading-[19px] text-[#a3a4a5]">{node.currentLaborBottleneck}</p>
                    </div>
                    <div className="rounded-[4px] border border-[#00d892]/25 bg-[#002923]/45 p-3">
                      <div className="ox-label text-[#00d892]">DEPLOYABLE AUTOMATION SOLUTION</div>
                      <p className="mt-1 leading-[19px] text-[#dedede]">{node.automationPath}</p>
                    </div>
                  </div>

                  {node.ros2OrOpenStack.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="ox-label text-[#818284]">OPEN STACK:</span>
                      {node.ros2OrOpenStack.map((pkg) => (
                        <span
                          key={pkg}
                          className="rounded-[2px] border border-[#303235] bg-[#181a1d] px-2 py-0.5 font-mono text-[11px] text-[#dedede]"
                        >
                          {pkg}
                        </span>
                      ))}
                    </div>
                  )}

                  {node.bom.length > 0 && (
                    <div className="mt-3 overflow-x-auto rounded-[4px] border border-[#1f2124] bg-[#0b0e12]">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-[#1f2124] bg-[#181a1d] font-mono text-[10.5px] uppercase tracking-[0.04em] text-[#818284]">
                          <tr>
                            <th className="px-3.5 py-2 font-normal">BOM COMPONENT</th>
                            <th className="px-3.5 py-2 font-normal">ENGINEERING SPEC</th>
                            <th className="px-3.5 py-2 font-normal">PROCUREMENT CLASS</th>
                            <th className="px-3.5 py-2 text-right font-normal">UNIT COST</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1f2124]">
                          {node.bom.map((b) => (
                            <tr key={b.item}>
                              <td className="px-3.5 py-2.5 text-[#dedede]">{b.item}</td>
                              <td className="px-3.5 py-2.5 font-mono text-[11px] text-[#a3a4a5]">{b.spec}</td>
                              <td className="px-3.5 py-2.5 font-mono text-[11px] text-[#00d892]">
                                {b.openHardwareOrCots}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#dedede]">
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

      {/* Oxide CLI Compute Bar + Audited Public Filing Citations */}
      <section className="rounded-[4px] border border-[#1f2124] bg-[#0b0e12] p-4 text-[#dedede]">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="text-xs text-[#a3a4a5]">
            <span className="ox-label text-[#00d892]">CONTRIBUTE VERIFICATION COMPUTE: </span>
            Audit public SEC 10-K disclosures or run Room B blind primitive assertions locally.
          </div>
          <div className="flex items-center gap-2 rounded-[4px] border border-[#303235] bg-[#181a1d] px-3 py-1.5">
            <span className="font-mono text-xs text-[#00d892]">~&gt;</span>
            <code className="font-mono text-xs text-[#dedede] select-all">{tickerCmd}</code>
            <button
              type="button"
              onClick={copyCmd}
              aria-label="Copy company contribute CLI command"
              className="rounded-[2px] border border-[#303235] bg-[#131519] p-1 text-[#a3a4a5] hover:text-[#00d892]"
            >
              {copied ? <Check className="size-3.5 text-[#00d892]" /> : <Copy className="size-3.5" />}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-[10px] border border-[rgba(9,10,11,0.12)] bg-[#ffffff] p-5">
        <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-[rgba(9,10,11,0.49)]">
          PRIMARY REGULATORY &amp; PATENT PROVENANCE (CLEAN-ROOM ROOM A)
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {company.citations.map((cit, i) => (
            <a
              key={`${cit.url}-${i}`}
              href={cit.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] px-3.5 py-2.5 text-xs transition duration-150 hover:border-[#111212]"
            >
              <div className="min-w-0">
                <div className="font-mono text-[10px] text-[#3c79a2]">{cit.sourceType}</div>
                <div className="truncate q-head text-[#111212]">{cit.title}</div>
              </div>
              <ExternalLink className="ml-2 size-3.5 shrink-0 text-[rgba(9,10,11,0.49)]" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
