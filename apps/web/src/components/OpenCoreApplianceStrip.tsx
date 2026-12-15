import React, { useState } from 'react';
import type { EdgeCommercialOffer } from '@osa/shared';
import { ExternalLink } from 'lucide-react';
import { submitEdgeIntake } from '../lib/api';
import { cn, formatUsd } from '../lib/utils';

interface OpenCoreApplianceStripProps {
  ticker?: string;
  companyName?: string;
  annualMarkupBillions?: number;
  offer?: EdgeCommercialOffer;
}

const DEFAULT_OFFER: EdgeCommercialOffer = {
  openCoreApplianceUsd: 4800,
  fixedFeeExitRangeUsd: [25000, 45000],
  estimatedPaybackDays: 28,
  activeBountyUsd: 24200,
  bountyBackerCount: 31,
  eligibleForFastExit: true
};

export const OpenCoreApplianceStrip: React.FC<OpenCoreApplianceStripProps> = ({
  ticker = 'INTU',
  companyName,
  offer = DEFAULT_OFFER
}) => {
  const [selectedKind, setSelectedKind] = useState<'OPEN_CORE_BOX' | 'FIXED_FEE_EXIT'>('OPEN_CORE_BOX');
  const [contactInput, setContactInput] = useState('');
  const [orgSizeInput, setOrgSizeInput] = useState('45 people');
  const [receipt, setReceipt] = useState<{ intakeId: string; liveRecorded: boolean } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const targetLabel = companyName
    ? `${companyName} (${ticker})`
    : 'Intuit, Paychex, ADP, Workday, or Salesforce';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contactInput.trim().length < 3) {
      setErrorMsg('Enter a work email or builder handle so an Edge crew can reach you.');
      return;
    }
    setErrorMsg(null);
    const budget =
      selectedKind === 'OPEN_CORE_BOX'
        ? offer.openCoreApplianceUsd
        : offer.fixedFeeExitRangeUsd[0];
    const res = await submitEdgeIntake({
      kind: selectedKind,
      ticker,
      contactEmailOrHandle: contactInput.trim(),
      organizationSize: orgSizeInput.trim(),
      pledgeOrBudgetUsd: budget
    });
    setReceipt({ intakeId: res.intakeId, liveRecorded: res.liveRecorded });
  };

  const githubFallbackUrl = `https://github.com/jeanpauldaum/opensourceanything/issues/new?title=${encodeURIComponent(
    `[${selectedKind === 'OPEN_CORE_BOX' ? 'Batch 01 Open Core Box' : '14-Day Moat Exit'}] ${ticker}`
  )}&body=${encodeURIComponent(
    `- **Request:** ${selectedKind === 'OPEN_CORE_BOX' ? '$4,800 Open Core Box (Batch 01)' : '14-Day Fixed-Fee Paper Moat Exit'}\n- **Replacing:** ${targetLabel}\n- **Team Size:** ${orgSizeInput}\n- **Contact:** ${contactInput || '(add handle or email)'}`
  )}`;

  return (
    <section className="rounded-[20px] border border-[var(--line-divider)] atmosphere-band p-6 sm:p-7">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <h2 className="text-[22px] text-balance sm:text-[26px]">
            {companyName
              ? `Exit ${companyName} permanently: own the hardware, pay $0/month in seat rent`
              : 'Own the Core. Pay once to exit the pyramid—zero monthly seat rent.'}
          </h2>
          <p className="mt-2.5 text-[14.5px] leading-[1.55] text-[var(--ink-body)]">
            Every line of software in the OpenSourceAnything ledger stays free MIT or Apache-2.0 forever, with zero cloud kill-switches. Organizations that want turnkey hardware or guaranteed data migration fund the commons in two ways:
          </p>

          <dl className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-4">
              <dt className="text-[13px] font-semibold text-[var(--blue-deep)]">
                1. The {formatUsd(offer.openCoreApplianceUsd)} Open Core Box (Batch 01)
              </dt>
              <dd className="mt-1 text-[22px] font-semibold tabular-nums text-[var(--ink-primary)]">
                {formatUsd(offer.openCoreApplianceUsd)} one-time
              </dd>
              <dd className="mt-1 text-[12.5px] leading-[1.45] text-[var(--ink-body)]">
                Plug-and-play office server pre-flashed with Linux, PostgreSQL, Keycloak SSO, encrypted RAID backups, local open-weight AI, and Paper Moat stacks.
              </dd>
            </div>

            <div className="rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-4">
              <dt className="text-[13px] font-semibold text-[var(--rose-deep)]">
                2. 14-Day Fixed-Fee Paper Moat Exit
              </dt>
              <dd className="mt-1 text-[22px] font-semibold tabular-nums text-[var(--ink-primary)]">
                {formatUsd(offer.fixedFeeExitRangeUsd[0])}–{formatUsd(offer.fixedFeeExitRangeUsd[1])}
              </dd>
              <dd className="mt-1 text-[12.5px] leading-[1.45] text-[var(--ink-body)]">
                Vetted 2–4 person Edge Integrators migrate historical schemas, CSVs, and mid-year payroll caps off {targetLabel} (~{offer.estimatedPaybackDays}-day payback).
              </dd>
            </div>
          </dl>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col justify-between rounded-[14px] border border-[var(--line-control)] bg-[var(--bg-surface)] p-5"
        >
          <div>
            <div
              role="group"
              aria-label="Choose hardware reservation or fixed-fee migration"
              className="grid grid-cols-2 gap-1 rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-1"
            >
              <button
                type="button"
                aria-pressed={selectedKind === 'OPEN_CORE_BOX'}
                onClick={() => {
                  setSelectedKind('OPEN_CORE_BOX');
                  setReceipt(null);
                }}
                className={cn(
                  'min-h-11 rounded-[8px] px-2.5 text-[12.5px] font-medium transition duration-150',
                  selectedKind === 'OPEN_CORE_BOX'
                    ? 'bg-[var(--blue-action)] text-white'
                    : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                )}
              >
                Reserve $4,800 Box
              </button>
              <button
                type="button"
                aria-pressed={selectedKind === 'FIXED_FEE_EXIT'}
                onClick={() => {
                  setSelectedKind('FIXED_FEE_EXIT');
                  setReceipt(null);
                }}
                className={cn(
                  'min-h-11 rounded-[8px] px-2.5 text-[12.5px] font-medium transition duration-150',
                  selectedKind === 'FIXED_FEE_EXIT'
                    ? 'bg-[var(--blue-action)] text-white'
                    : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                )}
              >
                14-Day Moat Exit
              </button>
            </div>

            <div className="mt-3.5 space-y-3">
              <div>
                <label
                  htmlFor={`intake-contact-${ticker}`}
                  className="mb-1 block text-[12.5px] font-medium text-[var(--ink-primary)]"
                >
                  Work email or GitHub handle
                </label>
                <input
                  id={`intake-contact-${ticker}`}
                  type="text"
                  value={contactInput}
                  onChange={(e) => setContactInput(e.target.value)}
                  placeholder="ops@yourshop.org or @handle"
                  className="min-h-11 w-full rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-mist)] px-3 text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor={`intake-size-${ticker}`}
                  className="mb-1 block text-[12.5px] font-medium text-[var(--ink-primary)]"
                >
                  Seats or local crew size replacing {companyName || 'legacy SaaS'}
                </label>
                <input
                  id={`intake-size-${ticker}`}
                  type="text"
                  value={orgSizeInput}
                  onChange={(e) => setOrgSizeInput(e.target.value)}
                  className="min-h-11 w-full rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-mist)] px-3 text-[13.5px] text-[var(--ink-primary)]"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="mt-2.5 rounded-[8px] bg-[var(--bg-rose-soft)] px-3 py-2 text-[12px] font-medium text-[var(--rose-deep)]">
                {errorMsg}
              </p>
            )}

            {receipt && (
              <p className="mt-2.5 rounded-[8px] bg-[var(--bg-sky-soft)] px-3 py-2 text-[12px] font-medium text-[var(--blue-deep)]">
                Recorded ({receipt.intakeId}
                {receipt.liveRecorded ? ', saved to local SQLite coordinator' : ', saved in browser'}). No deposit charged; 100% open-source guarantee.
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              className="min-h-11 rounded-[10px] bg-[var(--blue-action)] px-4 text-[13px] font-medium text-white transition duration-150 hover:opacity-95"
            >
              {selectedKind === 'OPEN_CORE_BOX'
                ? 'Reserve Batch 01 Open Core Box'
                : 'Request fixed-fee exit quote'}
            </button>

            <a
              href={githubFallbackUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-11 inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-mist)] px-3.5 text-[12.5px] font-medium text-[var(--blue-deep)] hover:bg-[var(--bg-elevated)]"
            >
              <span>Log via GitHub</span>
              <ExternalLink strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </form>
      </div>
    </section>
  );
};
