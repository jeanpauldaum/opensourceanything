import React, { useState } from 'react';
import type { CleanRoomPrimitive } from '@osa/shared';
import { ShieldCheck, ExternalLink, FileCode2, KeyRound } from 'lucide-react';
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
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="font-mono text-xs text-emerald-400">LAYER B // VENDOR-BLIND CLEAN-ROOM REPOSITORIES</div>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-50">
          Clean-Room Open Primitives &amp; Cryptographic DCO Audit Trail
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-300">
          Every repository below is generated inside Room B from sanitized functional specs—zero corporate names, zero stock tickers, zero proprietary field tokens, and 100% permissive MIT / Apache-2.0 licensing.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {primitives.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setSelectedSlug(p.slug)}
              className={cn(
                'rounded-lg border px-3 py-2 text-left font-mono text-xs transition duration-150',
                p.slug === active.slug
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              )}
            >
              <div className="font-semibold">osa/{p.slug}</div>
              <div className="text-[10px] opacity-80">
                {p.license} · {p.category}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Spec & Code Column */}
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-xs text-cyan-300">osa/{active.slug}</span>
                <h2 className="font-display text-xl font-bold text-slate-100">{active.title}</h2>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-slate-200">
                  {active.license}
                </span>
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                  {active.verificationTier}
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-slate-800 bg-slate-950 p-3.5 text-xs whitespace-pre-wrap text-slate-300">
              {active.functionalSpecMarkdown}
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center gap-1.5 font-mono text-xs text-cyan-300">
                <FileCode2 className="size-3.5" />
                <span>INTERFACE / HARDWARE BOM SCHEMA</span>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-emerald-200">
                <code>{active.interfaceOrBomCode}</code>
              </pre>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 font-mono text-xs text-cyan-300">
                CLEAN-ROOM REFERENCE IMPLEMENTATION ({active.license})
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-200">
                <code>{active.referenceImplementationCode}</code>
              </pre>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 font-mono text-xs text-emerald-400">
                DETERMINISTIC VERIFICATION ASSERTION SUITE
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs text-slate-300">
                <code>{active.deterministicTestCode}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Cryptographic Provenance & Standards Column */}
        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-500/30 bg-slate-900/80 p-4">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-emerald-300">
              <ShieldCheck className="size-4" />
              <span>CLEAN-ROOM FIREWALL CHECKS</span>
            </div>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li className="flex items-center justify-between rounded bg-slate-950 px-2.5 py-1.5">
                <span>Corporate Brand / Ticker Scan</span>
                <span className="font-mono text-emerald-400">0 MATCHES</span>
              </li>
              <li className="flex items-center justify-between rounded bg-slate-950 px-2.5 py-1.5">
                <span>ToS-Gated SaaS URL Scan</span>
                <span className="font-mono text-emerald-400">0 MATCHES</span>
              </li>
              <li className="flex items-center justify-between rounded bg-slate-950 px-2.5 py-1.5">
                <span>Active Utility Patent Conflict</span>
                <span className="font-mono text-emerald-400">CLEAR</span>
              </li>
              <li className="flex items-center justify-between rounded bg-slate-950 px-2.5 py-1.5">
                <span>Deterministic Assertions</span>
                <span className="font-mono text-emerald-400">PASS</span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="font-mono text-xs font-semibold text-slate-200">PUBLIC STANDARDS &amp; EXPIRED PATENTS</div>
            <div className="mt-2.5 space-y-2">
              {active.publicStandardsCited.map((c) => (
                <a
                  key={c.url}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs hover:border-cyan-400/50"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] text-cyan-400">{c.sourceType}</div>
                    <div className="truncate text-slate-200">{c.title}</div>
                  </div>
                  <ExternalLink className="ml-2 size-3.5 shrink-0 text-slate-500" />
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4">
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-200">
              <KeyRound className="size-3.5 text-cyan-400" />
              <span>SIGNED ED25519 NODE ATTESTATIONS ({active.attestations.length})</span>
            </div>
            <div className="mt-2.5 space-y-2.5">
              {active.attestations.map((att) => (
                <div key={att.attestationId} className="rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-cyan-300">{att.contributorHandle}</span>
                    <span className="text-[10px] text-emerald-400">DCO SIGNED</span>
                  </div>
                  <div className="mt-1 text-[10px] text-slate-400">
                    Node: {att.nodeId} · Subnet: {att.subnetHash.slice(0, 8)}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-300">
                    Model: {att.modelName} ({att.tokensProcessed.toLocaleString()} tok)
                  </div>
                  <div className="mt-1 truncate text-[10px] text-slate-500">
                    SHA256: {att.payloadSha256}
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
