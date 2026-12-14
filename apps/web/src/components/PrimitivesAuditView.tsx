import React, { useState } from 'react';
import type { CleanRoomPrimitive } from '@osa/shared';
import { ExternalLink } from 'lucide-react';
import { cn } from '../lib/utils';

interface PrimitivesAuditViewProps {
  primitives: CleanRoomPrimitive[];
  initialSlug?: string | null;
}

export const PrimitivesAuditView: React.FC<PrimitivesAuditViewProps> = ({ primitives, initialSlug }) => {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialSlug || primitives[0]?.slug || 'b2b-revenue-state-graph'
  );
  const active = primitives.find((p) => p.slug === selectedSlug) || primitives[0];

  if (!active) return null;

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      <section className="rounded-[20px] border border-[var(--line-divider)] atmosphere-band p-6 sm:p-7">
        <h1 className="text-3xl text-balance sm:text-[38px]">
          Free, brand-free software and hardware building blocks
        </h1>
        <p className="mt-3 text-[15.5px] leading-[1.55] text-[var(--ink-body)]">
          None of the open-source modules below copy any company’s private code, brand name, stock ticker, or private manuals. Each building block is written from scratch using public laws, open industry standards, and expired 20-year patents, so anyone can use or modify it freely under permissive MIT or Apache-2.0 licenses.
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5" role="tablist" aria-label="Select a free building block">
          {primitives.map((p) => {
            const selected = p.slug === active.slug;
            return (
              <button
                key={p.slug}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setSelectedSlug(p.slug)}
                className={cn(
                  'min-h-11 rounded-[10px] border px-4 py-2 text-left transition duration-150',
                  selected
                    ? 'border-[var(--blue-action)] bg-[var(--blue-action)] text-white'
                    : 'border-[var(--line-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                )}
              >
                <div className="text-[13.5px] font-semibold">{p.title}</div>
                <div className={cn('text-[11.5px]', selected ? 'text-white/85' : 'text-[var(--ink-muted)]')}>
                  {p.license} license, {p.category.toLowerCase()}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-divider)] pb-4">
              <div>
                <div className="font-mono text-[12px] text-[var(--blue-deep)]">osa/{active.slug}</div>
                <h2 className="mt-1 text-[22px]">{active.title}</h2>
              </div>
              <div className="flex items-center gap-2 text-[12px] font-medium">
                <span className="rounded-[6px] border border-[var(--line-divider)] bg-[var(--bg-mist)] px-2.5 py-1 text-[var(--ink-primary)]">
                  {active.license} license
                </span>
                <span className="rounded-[6px] bg-[var(--bg-sky-soft)] px-2.5 py-1 text-[var(--blue-deep)]">
                  {active.verificationTier === 'QUORUM_VERIFIED'
                    ? 'Verified by 2 computers'
                    : 'Checked by 1 computer'}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                Plain-English specification
              </h3>
              <div className="mt-2 rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-4 text-[13.5px] leading-[1.55] whitespace-pre-wrap text-[var(--ink-body)]">
                {active.functionalSpecMarkdown}
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                Data structure or equipment schema
              </h3>
              <pre className="mt-2 overflow-x-auto rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-4 font-mono text-[12px] leading-[1.5] text-[var(--blue-deep)]">
                <code>{active.interfaceOrBomCode}</code>
              </pre>
            </div>

            <div className="mt-5">
              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                Reference open-source code ({active.license})
              </h3>
              <pre className="mt-2 overflow-x-auto rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-4 font-mono text-[12px] leading-[1.5] text-[var(--ink-primary)]">
                <code>{active.referenceImplementationCode}</code>
              </pre>
            </div>

            <div className="mt-5">
              <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
                Automated accuracy tests
              </h3>
              <pre className="mt-2 overflow-x-auto rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-4 font-mono text-[12px] leading-[1.5] text-[var(--ink-body)]">
                <code>{active.deterministicTestCode}</code>
              </pre>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-[17px]">Automated legal safety checks</h2>
            <p className="mt-1 text-[13px] text-[var(--ink-body)]">
              Every building block must pass all four checks before it can be saved to the public repository.
            </p>
            <table className="mt-3 w-full border-collapse text-left text-[13px]">
              <tbody className="divide-y divide-[var(--line-divider)]">
                <tr>
                  <td className="py-2.5 pr-2 text-[var(--ink-primary)]">Company names or stock tickers</td>
                  <td className="py-2.5 pl-2 text-right font-semibold text-[var(--blue-deep)]">0 found</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[var(--ink-primary)]">Private login-only websites</td>
                  <td className="py-2.5 pl-2 text-right font-semibold text-[var(--blue-deep)]">0 found</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[var(--ink-primary)]">Active 20-year patents</td>
                  <td className="py-2.5 pl-2 text-right font-semibold text-[var(--blue-deep)]">Clear</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-2 text-[var(--ink-primary)]">Automated math &amp; logic tests</td>
                  <td className="py-2.5 pl-2 text-right font-semibold text-[var(--blue-deep)]">Passed</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-[17px]">Public laws, standards, and expired patents</h2>
            <div className="mt-3 space-y-2">
              {active.publicStandardsCited.map((c) => (
                <a
                  key={c.url}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-11 flex items-center justify-between rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-mist)] px-3.5 py-2.5 text-[13px] transition duration-150 hover:border-[var(--line-control)]"
                >
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-medium text-[var(--blue-deep)]">
                      {c.sourceType.replace(/_/g, ' ')}
                    </div>
                    <div className="truncate font-medium text-[var(--ink-primary)]">{c.title}</div>
                  </div>
                  <ExternalLink
                    strokeWidth={1.75}
                    className="ml-2 size-4 shrink-0 text-[var(--blue-deep)]"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </section>

          <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-[17px]">
              Volunteer verification signatures ({active.attestations.length})
            </h2>
            <div className="mt-3 space-y-2.5">
              {active.attestations.map((att) => (
                <div
                  key={att.attestationId}
                  className="rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-3.5 text-[12.5px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[var(--ink-primary)]">{att.contributorHandle}</span>
                    <span className="rounded-[5px] bg-[var(--bg-sky-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--blue-deep)]">
                      Signed origin check
                    </span>
                  </div>
                  <div className="mt-1 text-[12px] text-[var(--ink-body)]">
                    Model: {att.modelName} ({att.tokensProcessed.toLocaleString()} words checked)
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] text-[var(--ink-muted)]">
                    File fingerprint: {att.payloadSha256}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
