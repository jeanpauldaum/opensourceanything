import React, { useState } from 'react';
import type { ComputeTask, NetworkTelemetry } from '@osa/shared';
import {
  Terminal,
  Copy,
  Check,
  ShieldCheck,
  GitCommit,
  Cpu,
  Cloud,
  Activity,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { cn } from '../lib/utils';

interface ComputeLeaderboardProps {
  telemetry: NetworkTelemetry;
  tasks: ComputeTask[];
  liveConnected: boolean;
}

export const ComputeLeaderboard: React.FC<ComputeLeaderboardProps> = ({
  telemetry,
  tasks,
  liveConnected
}) => {
  const [copied, setCopied] = useState(false);
  const cliCommand = 'npx osa contribute --accept-dco --handle @sovereign-gpu';

  const totalTokens = Math.max(1, telemetry.localOpenWeightTokens + telemetry.cloudApiTokens);
  const localSharePct = Math.round((telemetry.localOpenWeightTokens / totalTokens) * 100);

  const handleCopy = () => {
    navigator.clipboard.writeText(cliCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="live-verification-console"
      className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 sm:p-5"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-slate-800/80 pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-emerald-400">
            <span className={cn('inline-block size-2 rounded-full', liveConnected ? 'bg-emerald-400' : 'bg-amber-400')} />
            <span>
              {liveConnected ? 'LIVE SSE VERIFICATION ENGINE ONLINE' : 'STATIC GIT LEDGER SNAPSHOT'} ·{' '}
              {telemetry.gitCommitsRecorded} CANONICAL GIT COMMITS
            </span>
          </div>
          <h2 className="mt-1 font-display text-lg font-bold text-slate-100">
            Clean-Room Quorum Pipeline &amp; Live Contributor Compute Stream
          </h2>
        </div>

        {/* One-line CLI Contribute Box */}
        <div className="flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-slate-950 px-3 py-2">
          <Terminal className="size-4 shrink-0 text-cyan-400" />
          <code className="font-mono text-xs text-cyan-200 select-all">{cliCommand}</code>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy osa CLI contribute command"
            className="ml-1 rounded border border-slate-800 bg-slate-900 p-1.5 text-slate-300 transition duration-150 hover:border-cyan-400/50 hover:text-cyan-200"
          >
            {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
          </button>
        </div>
      </div>

      {/* Verification Pipeline Intensity Strip: QUEUED (0/2) -> PROVISIONAL (1/2) -> QUORUM VERIFIED (2/2) */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-slate-400">STAGE 1 // ROOM A INGEST</span>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">QUEUED 0/2</span>
          </div>
          <div className="mt-1 text-xs text-slate-300">
            Allowlisted `sec.gov`, USPTO &amp; statutory fetch only. Zero SaaS logins or ToS-gated docs.
          </div>
        </div>

        <div className="rounded-lg border border-amber-500/35 bg-slate-950/90 p-3">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Clock className="size-3" /> STAGE 2 // CLEAN-ROOM GATE
            </span>
            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
              PROVISIONAL 1/2 ({telemetry.provisionalArtifacts})
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-300">
            1st Ed25519 DCO node passes zero-trademark sanitizer &amp; deterministic assertions. Live immediately.
          </div>
        </div>

        <div className="rounded-lg border border-emerald-500/40 bg-slate-950/90 p-3">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="size-3" /> STAGE 3 // SUBNET QUORUM
            </span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
              QUORUM 2/2 ({telemetry.quorumVerifiedArtifacts})
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-300">
            2nd independent keypair + distinct `/24` subnet verifies citations &amp; commits to `ledger/` Git main.
          </div>
        </div>
      </div>

      {/* Dual Telemetry Split: Sovereign Local Open-Weights vs. Cloud API */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-emerald-500/35 bg-slate-950/90 p-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-300">
              <Cpu className="size-3.5" />
              SOVEREIGN LOCAL GPU
            </span>
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] tabular-nums text-emerald-300">
              {localSharePct}% OF NETWORK
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-50">
            {telemetry.localOpenWeightGpuHours.toFixed(2)} <span className="text-xs text-slate-400">GPU hrs</span>
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-slate-400">
            {telemetry.localOpenWeightTokens.toLocaleString()} tokens · {telemetry.localActiveNodes} active local nodes
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            Ollama · llama.cpp · vLLM · LM Studio (Zero Big Tech API keys)
          </div>
        </div>

        <div className="rounded-lg border border-cyan-500/30 bg-slate-950/90 p-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-cyan-300">
              <Cloud className="size-3.5" />
              BYO CLOUD API RELAY
            </span>
            <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] tabular-nums text-cyan-300">
              {100 - localSharePct}% OF NETWORK
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-50">
            {telemetry.cloudApiGpuEqHours.toFixed(2)} <span className="text-xs text-slate-400">GPU-eq hrs</span>
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-slate-400">
            {telemetry.cloudApiTokens.toLocaleString()} tokens · {telemetry.cloudActiveNodes} relay nodes
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            Secondary citation audit &amp; deterministic assertion cross-check
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-200">
              <ShieldCheck className="size-3.5 text-emerald-400" />
              ACTIVE WORK QUEUE
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-cyan-300">
              <GitCommit className="size-3" />
              {telemetry.gitCommitsRecorded} commits
            </span>
          </div>
          <div className="mt-2 space-y-1.5">
            {tasks.slice(0, 3).map((t) => (
              <div key={t.taskId} className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="truncate text-slate-300">{t.taskId}</span>
                <span
                  className={cn(
                    'shrink-0 rounded px-1.5 py-0.5 text-[9px]',
                    t.verificationTier === 'PROVISIONAL'
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'bg-slate-800 text-slate-400'
                  )}
                >
                  {t.verificationTier} {t.verifierCount}/{t.requiredQuorum}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Terminal Verification Log & Top Contributor Nodes */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.35fr_1fr]">
        {/* Structured Compute & Clean-Room Audit Stream */}
        <div className="rounded-lg border border-cyan-500/25 bg-slate-950 p-3.5">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-300">
              <Activity className="size-3.5 text-emerald-400" />
              LIVE CLEAN-ROOM VERIFICATION &amp; COMPUTE AUDIT LOG
            </span>
            <span className="text-[10px] text-slate-500">ED25519 + DCO SIGNED</span>
          </div>
          <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1 font-mono text-[11px]">
            {telemetry.recentEvents.map((ev) => {
              const timePart = ev.timestamp.slice(11, 19) || '15:40:00';
              return (
                <div
                  key={ev.id}
                  className="rounded border border-slate-800/90 bg-slate-900/75 px-2.5 py-2 leading-relaxed"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500">[{timePart}Z]</span>
                      <span className="font-semibold text-cyan-300">{ev.handle}</span>
                      <span
                        className={cn(
                          'rounded px-1.5 py-0.2 text-[9px]',
                          ev.computeClass === 'LOCAL_OPEN_WEIGHT'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-cyan-500/15 text-cyan-300'
                        )}
                      >
                        {ev.computeClass === 'LOCAL_OPEN_WEIGHT' ? 'LOCAL_GPU' : 'CLOUD_API'}
                      </span>
                    </div>
                    <span
                      className={cn(
                        'rounded px-1.5 py-0.5 text-[9px] font-semibold',
                        ev.tier === 'QUORUM_VERIFIED'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      )}
                    >
                      {ev.tier === 'QUORUM_VERIFIED' ? 'QUORUM VERIFIED 2/2 · GIT COMMIT' : 'PROVISIONAL 1/2 · LIVE'}
                    </span>
                  </div>
                  <div className="mt-1 text-slate-300">
                    <span className="text-emerald-400">[FIREWALL OK · 0 BRANDS]</span> target=
                    <span className="text-cyan-200">{ev.target}</span> model=
                    <span className="text-slate-400">{ev.modelName}</span> — {ev.action}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contributor Leaderboard */}
        <div className="rounded-lg border border-slate-800/90 bg-slate-950/85 p-3.5">
          <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-slate-400">
            <span>CONTRIBUTOR LEADERBOARD</span>
            <span>TOKENS / QUORUMS</span>
          </div>
          <div className="divide-y divide-slate-800/70">
            {telemetry.contributors.slice(0, 6).map((c, i) => (
              <div key={c.nodeId} className="flex items-center justify-between py-2 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-slate-500">#{i + 1}</span>
                    <span className="font-mono font-semibold text-slate-100">{c.handle}</span>
                    <span
                      className={cn(
                        'rounded px-1.5 py-0.5 font-mono text-[9px]',
                        c.computeClass === 'LOCAL_OPEN_WEIGHT'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-cyan-500/15 text-cyan-300'
                      )}
                    >
                      {c.computeClass === 'LOCAL_OPEN_WEIGHT' ? 'LOCAL GPU' : 'CLOUD API'}
                    </span>
                  </div>
                  <div className="truncate font-mono text-[10px] text-slate-500">
                    {c.nodeId} · {c.primaryModel}
                  </div>
                </div>
                <div className="text-right font-mono text-[11px] tabular-nums text-slate-200">
                  <div>{c.tokensDonated.toLocaleString()} tok</div>
                  <div className="text-[10px] text-emerald-400">
                    {c.gpuHoursDonated.toFixed(2)} hrs · {c.tasksVerified} verified
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
