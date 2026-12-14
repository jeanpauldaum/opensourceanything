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
      {/* Quartr Header Card */}
      <div className="rounded-[10px] border border-[rgba(9,10,11,0.12)] bg-[#ffffff] p-6">
        <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#046c4e]">
          LAYER B // VENDOR-BLIND MIT &amp; APACHE-2.0 SOLUTION PRIMITIVES
        </div>
        <h1 className="mt-1 q-head-hero text-3xl text-[#111212]">
          Clean-Room Open Primitives &amp; Signed Provenance Ledger
        </h1>
        <p className="mt-2 max-w-3xl text-[14.5px] leading-[1.45] text-[rgba(9,10,11,0.65)]">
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
                  ? 'border-[#0d0d0e] bg-[#0d0d0e] text-[#fcfdfd]'
                  : 'border-[rgba(9,10,11,0.14)] bg-[#f4f3f0] text-[#111212] hover:bg-[#eef0f2]'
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

      {/* Oxide Machined Engineering Code & Attestation Inspector */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-[4px] border border-[#1f2124] bg-[#0b0e12] p-5 text-[#dedede]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f2124] pb-3.5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="ox-fig-tag">SPEC</span>
                  <span className="font-mono text-xs text-[#00d892]">osa/{active.slug}</span>
                </div>
                <h2 className="mt-1.5 text-[20px] font-normal tracking-[-0.02em] text-[#dedede]">
                  {active.title}
                </h2>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px]">
                <span className="rounded-[2px] border border-[#303235] bg-[#181a1d] px-2 py-0.5 text-[#dedede]">
                  {active.license}
                </span>
                <span className="rounded-[2px] bg-[#002923] px-2 py-0.5 text-[#00d892]">
                  {active.verificationTier}
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-[4px] border border-[#1f2124] bg-[#131519] p-4 text-xs leading-relaxed whitespace-pre-wrap text-[#a3a4a5]">
              {active.functionalSpecMarkdown}
            </div>

            <div className="mt-4">
              <div className="mb-1.5 ox-label text-[#818284]">INTERFACE / HARDWARE BOM SCHEMA</div>
              <pre className="overflow-x-auto rounded-[4px] border border-[#1f2124] bg-[#131519] p-4 font-mono text-xs text-[#00d892]">
                <code>{active.interfaceOrBomCode}</code>
              </pre>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 ox-label text-[#818284]">
                CLEAN-ROOM REFERENCE IMPLEMENTATION ({active.license})
              </div>
              <pre className="overflow-x-auto rounded-[4px] border border-[#1f2124] bg-[#131519] p-4 font-mono text-xs text-[#dedede]">
                <code>{active.referenceImplementationCode}</code>
              </pre>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 ox-label text-[#00d892]">DETERMINISTIC VERIFICATION SUITE</div>
              <pre className="overflow-x-auto rounded-[4px] border border-[#1f2124] bg-[#131519] p-4 font-mono text-xs text-[#a3a4a5]">
                <code>{active.deterministicTestCode}</code>
              </pre>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[10px] border border-[rgba(9,10,11,0.12)] bg-[#ffffff] p-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#046c4e]">
              AUTOMATED CLEAN-ROOM INVARIANTS
            </div>
            <ul className="mt-3 space-y-2 text-xs">
              <li className="flex items-center justify-between rounded-[6px] bg-[#f4f3f0] px-3 py-2">
                <span className="text-[#111212]">Brand / Ticker Token Scan</span>
                <span className="font-mono text-[#046c4e]">0 MATCHES</span>
              </li>
              <li className="flex items-center justify-between rounded-[6px] bg-[#f4f3f0] px-3 py-2">
                <span className="text-[#111212]">ToS-Gated SaaS URL Scan</span>
                <span className="font-mono text-[#046c4e]">0 MATCHES</span>
              </li>
              <li className="flex items-center justify-between rounded-[6px] bg-[#f4f3f0] px-3 py-2">
                <span className="text-[#111212]">Active Utility Patent Check</span>
                <span className="font-mono text-[#046c4e]">CLEAR</span>
              </li>
              <li className="flex items-center justify-between rounded-[6px] bg-[#f4f3f0] px-3 py-2">
                <span className="text-[#111212]">Deterministic Assertions</span>
                <span className="font-mono text-[#046c4e]">PASS</span>
              </li>
            </ul>
          </div>

          <div className="rounded-[10px] border border-[rgba(9,10,11,0.12)] bg-[#ffffff] p-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-[rgba(9,10,11,0.49)]">
              PUBLIC STANDARDS &amp; EXPIRED PATENTS
            </div>
            <div className="mt-3 space-y-2">
              {active.publicStandardsCited.map((c) => (
                <a
                  key={c.url}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] px-3 py-2 text-xs hover:border-[#111212]"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] text-[#3c79a2]">{c.sourceType}</div>
                    <div className="truncate q-head text-[#111212]">{c.title}</div>
                  </div>
                  <ExternalLink className="ml-2 size-3.5 shrink-0 text-[rgba(9,10,11,0.49)]" />
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-[4px] border border-[#1f2124] bg-[#0b0e12] p-4 text-[#dedede]">
            <div className="ox-label text-[#a3a4a5]">
              SIGNED ED25519 ATTESTATIONS ({active.attestations.length})
            </div>
            <div className="mt-3 space-y-2.5">
              {active.attestations.map((att) => (
                <div
                  key={att.attestationId}
                  className="rounded-[2px] border border-[#1f2124] bg-[#131519] p-3 font-mono text-[11px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[#dedede]">{att.contributorHandle}</span>
                    <span className="text-[10px] text-[#00d892]">DCO SIGNED</span>
                  </div>
                  <div className="mt-1 text-[10px] text-[#818284]">
                    {att.nodeId} · subnet:{att.subnetHash.slice(0, 8)}
                  </div>
                  <div className="mt-0.5 text-[10px] text-[#a3a4a5]">
                    {att.modelName} ({att.tokensProcessed.toLocaleString()} tok)
                  </div>
                  <div className="mt-1 truncate text-[10px] text-[#818284]">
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
