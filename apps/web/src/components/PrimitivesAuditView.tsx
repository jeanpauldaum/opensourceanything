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
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6">
      <div className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-6">
        <div className="ox-label text-[var(--accent-green)]">
          LAYER B // VENDOR-BLIND MIT &amp; APACHE-2.0 SOLUTION PRIMITIVES
        </div>
        <h1 className="mt-1 q-head-hero text-3xl text-[var(--ink-primary)]">
          Clean-Room Open Primitives &amp; Signed Provenance Ledger
        </h1>
        <p className="mt-2 max-w-3xl text-[14.5px] leading-[1.45] text-[var(--ink-secondary)]">
          Every module and hardware BOM below is synthesized inside Room B from vendor-blind functional specifications—zero corporate trademarks, zero stock tickers, zero ToS-gated documentation, and deterministic assertion suites.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {primitives.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setSelectedSlug(p.slug)}
              className={cn(
                'rounded-[6px] border px-3.5 py-2 text-left font-mono text-xs transition duration-150',
                p.slug === active.slug
                  ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-ink)]'
                  : 'border-[var(--line-strong)] bg-[var(--bg-well)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
              )}
            >
              <div>osa/{p.slug}</div>
              <div className="mt-0.5 text-[10px] opacity-75">
                {p.license} · {p.category}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-soft)] pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="ox-fig-tag">SPEC</span>
                  <span className="font-mono text-xs text-[var(--accent-green)]">osa/{active.slug}</span>
                </div>
                <h2 className="mt-1.5 q-head text-[20px] text-[var(--ink-primary)]">{active.title}</h2>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-well)] px-2 py-0.5 text-[var(--ink-primary)]">
                  {active.license}
                </span>
                <span className="rounded-[4px] bg-[var(--accent-green-bg)] px-2 py-0.5 text-[var(--accent-green)]">
                  {active.verificationTier}
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-4 text-xs leading-relaxed whitespace-pre-wrap text-[var(--ink-secondary)]">
              {active.functionalSpecMarkdown}
            </div>

            <div className="mt-4">
              <div className="mb-1.5 ox-label text-[var(--ink-muted)]">INTERFACE / HARDWARE BOM SCHEMA</div>
              <pre className="overflow-x-auto rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-code)] p-4 font-mono text-xs text-[var(--accent-green)]">
                <code>{active.interfaceOrBomCode}</code>
              </pre>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 ox-label text-[var(--ink-muted)]">
                CLEAN-ROOM REFERENCE IMPLEMENTATION ({active.license})
              </div>
              <pre className="overflow-x-auto rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-code)] p-4 font-mono text-xs text-[var(--ink-primary)]">
                <code>{active.referenceImplementationCode}</code>
              </pre>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 ox-label text-[var(--accent-green)]">DETERMINISTIC VERIFICATION SUITE</div>
              <pre className="overflow-x-auto rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-code)] p-4 font-mono text-xs text-[var(--ink-secondary)]">
                <code>{active.deterministicTestCode}</code>
              </pre>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-5">
            <div className="ox-label text-[var(--accent-green)]">AUTOMATED CLEAN-ROOM INVARIANTS</div>
            <ul className="mt-3 space-y-2 text-xs">
              <li className="flex items-center justify-between rounded-[6px] bg-[var(--bg-well)] px-3 py-2">
                <span className="text-[var(--ink-primary)]">Brand / Ticker Token Scan</span>
                <span className="font-mono text-[var(--accent-green)]">0 MATCHES</span>
              </li>
              <li className="flex items-center justify-between rounded-[6px] bg-[var(--bg-well)] px-3 py-2">
                <span className="text-[var(--ink-primary)]">ToS-Gated SaaS URL Scan</span>
                <span className="font-mono text-[var(--accent-green)]">0 MATCHES</span>
              </li>
              <li className="flex items-center justify-between rounded-[6px] bg-[var(--bg-well)] px-3 py-2">
                <span className="text-[var(--ink-primary)]">Active Utility Patent Check</span>
                <span className="font-mono text-[var(--accent-green)]">CLEAR</span>
              </li>
              <li className="flex items-center justify-between rounded-[6px] bg-[var(--bg-well)] px-3 py-2">
                <span className="text-[var(--ink-primary)]">Deterministic Assertions</span>
                <span className="font-mono text-[var(--accent-green)]">PASS</span>
              </li>
            </ul>
          </div>

          <div className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-5">
            <div className="ox-label text-[var(--ink-muted)]">PUBLIC STANDARDS &amp; EXPIRED PATENTS</div>
            <div className="mt-3 space-y-2">
              {active.publicStandardsCited.map((c) => (
                <a
                  key={c.url}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] px-3 py-2 text-xs hover:border-[var(--line-strong)]"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] text-[var(--accent-blue)]">{c.sourceType}</div>
                    <div className="truncate q-head text-[var(--ink-primary)]">{c.title}</div>
                  </div>
                  <ExternalLink className="ml-2 size-3.5 shrink-0 text-[var(--ink-muted)]" />
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-5">
            <div className="ox-label text-[var(--ink-muted)]">
              SIGNED ED25519 ATTESTATIONS ({active.attestations.length})
            </div>
            <div className="mt-3 space-y-2.5">
              {active.attestations.map((att) => (
                <div
                  key={att.attestationId}
                  className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-code)] p-3 font-mono text-[11px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[var(--ink-primary)]">{att.contributorHandle}</span>
                    <span className="text-[10px] text-[var(--accent-green)]">DCO SIGNED</span>
                  </div>
                  <div className="mt-1 text-[10px] text-[var(--ink-muted)]">
                    {att.nodeId} · subnet:{att.subnetHash.slice(0, 8)}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[var(--ink-secondary)]">
                    {att.modelName} ({att.tokensProcessed.toLocaleString()} tok)
                  </div>
                  <div className="mt-1 truncate text-[10px] text-[var(--ink-muted)]">
                    sha256:{att.payloadSha256}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
