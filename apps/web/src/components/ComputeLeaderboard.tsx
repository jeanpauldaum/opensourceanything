import React, { useState } from 'react';
import type { ComputeTask, NetworkTelemetry } from '@osa/shared';
import { Copy, Check, GitCommit } from 'lucide-react';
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
      className="rounded-[10px] border border-[var(--line-soft)] bg-[var(--bg-surface)] p-5 text-[var(--ink-primary)] sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line-soft)] pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="ox-fig-tag">FIG. 02</span>
            <span
              className={cn(
                'inline-block size-1.5 rounded-full',
                liveConnected ? 'bg-[var(--accent-green)]' : 'bg-[var(--accent-amber)]'
              )}
            />
            <span className="ox-label text-[var(--ink-secondary)]">
              {liveConnected ? 'CLEAN-ROOM VERIFICATION ENGINE ONLINE' : 'CANONICAL GIT LEDGER SNAPSHOT'} ·{' '}
              {telemetry.gitCommitsRecorded} SIGNED COMMITS
            </span>
          </div>
          <h2 className="mt-1.5 q-head text-[20px] text-[var(--ink-primary)]">
            Two-Room Clean-Room Quorum &amp; Sovereign Compute Telemetry
          </h2>
        </div>

        {/* CLI Command Block */}
        <div className="flex items-center gap-2.5 rounded-[6px] border border-[var(--line-strong)] bg-[var(--bg-well)] px-3 py-2">
          <span className="font-mono text-xs text-[var(--accent-green)]">~&gt;</span>
          <code className="font-mono text-xs text-[var(--ink-primary)] select-all">{cliCommand}</code>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy osa CLI contribute command"
            className="ml-1 flex size-7 items-center justify-center rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] transition duration-150 hover:border-[var(--accent-green)] hover:text-[var(--accent-green)]"
          >
            {copied ? <Check className="size-3.5 text-[var(--accent-green)]" /> : <Copy className="size-3.5" />}
          </button>
        </div>
      </div>

      {/* 3-Stage Clean-Room Pipeline Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3.5">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[var(--ink-muted)]">01 // ROOM A INGEST</span>
            <span className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]">
              QUEUED 0/2
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[18px] text-[var(--ink-secondary)]">
            Allowlisted `sec.gov`, USPTO &amp; statutory fetch only. Zero SaaS logins or ToS-gated docs.
          </p>
        </div>

        <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-3.5">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[var(--accent-amber)]">02 // SANITIZATION GATE</span>
            <span className="rounded-[4px] bg-[var(--accent-amber-bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-amber)]">
              PROVISIONAL 1/2 ({telemetry.provisionalArtifacts})
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[18px] text-[var(--ink-secondary)]">
            1st Ed25519 DCO node passes zero-trademark filter &amp; deterministic assertions.
          </p>
        </div>

        <div className="rounded-[6px] border border-[var(--accent-green-ring)] bg-[var(--accent-green-bg)] p-3.5">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[var(--accent-green)]">03 // SUBNET QUORUM</span>
            <span className="rounded-[4px] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-green)] ring-1 ring-inset ring-[var(--accent-green-ring)]">
              QUORUM 2/2 ({telemetry.quorumVerifiedArtifacts})
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[18px] text-[var(--ink-secondary)]">
            2nd independent keypair + distinct `/24` subnet verifies citations &amp; commits to `ledger/`.
          </p>
        </div>
      </div>

      {/* Dual Compute Split: Sovereign Local Open-Weight GPU vs. BYO Cloud API */}
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-4">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[var(--accent-green)]">SOVEREIGN LOCAL GPU</span>
            <span className="rounded-[4px] bg-[var(--accent-green-bg)] px-2 py-0.5 font-mono text-[10px] tabular-nums text-[var(--accent-green)]">
              {localSharePct}% SHARE
            </span>
          </div>
          <div className="mt-2 q-head text-2xl tabular-nums text-[var(--ink-primary)]">
            {telemetry.localOpenWeightGpuHours.toFixed(2)}{' '}
            <span className="font-mono text-xs font-normal text-[var(--ink-muted)]">GPU HRS</span>
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
            {telemetry.localOpenWeightTokens.toLocaleString()} tokens · {telemetry.localActiveNodes} local nodes
          </div>
          <div className="mt-2 font-mono text-[11px] text-[var(--ink-muted)]">
            Ollama · llama.cpp · vLLM · LM Studio
          </div>
        </div>

        <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-4">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[var(--ink-secondary)]">BYO CLOUD API RELAY</span>
            <span className="rounded-[4px] border border-[var(--line-strong)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] tabular-nums text-[var(--ink-secondary)]">
              {100 - localSharePct}% SHARE
            </span>
          </div>
          <div className="mt-2 q-head text-2xl tabular-nums text-[var(--ink-primary)]">
            {telemetry.cloudApiGpuEqHours.toFixed(2)}{' '}
            <span className="font-mono text-xs font-normal text-[var(--ink-muted)]">GPU-EQ HRS</span>
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-[var(--ink-secondary)]">
            {telemetry.cloudApiTokens.toLocaleString()} tokens · {telemetry.cloudActiveNodes} relay nodes
          </div>
          <div className="mt-2 font-mono text-[11px] text-[var(--ink-muted)]">
            Independent secondary citation audit
          </div>
        </div>

        <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-well)] p-4">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[var(--ink-secondary)]">OPEN WORK QUEUE</span>
            <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--accent-green)]">
              <GitCommit className="size-3" />
              ledger/ main
            </span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {tasks.slice(0, 3).map((t) => (
              <div key={t.taskId} className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="truncate text-[var(--ink-primary)]">{t.taskId}</span>
                <span
                  className={cn(
                    'shrink-0 rounded-[4px] px-1.5 py-0.5 text-[9.5px]',
                    t.verificationTier === 'PROVISIONAL'
                      ? 'bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]'
                      : 'border border-[var(--line-strong)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                  )}
                >
                  {t.verificationTier} {t.verifierCount}/{t.requiredQuorum}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Clean-Room Audit Console + Contributor Nodes */}
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-code)] p-4">
          <div className="mb-2.5 flex items-center justify-between border-b border-[var(--line-soft)] pb-2">
            <span className="ox-label text-[var(--ink-primary)]">LIVE CLEAN-ROOM ATTESTATION LOG</span>
            <span className="ox-label text-[var(--ink-muted)]">ED25519 + DCO</span>
          </div>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1 font-mono text-[11px]">
            {telemetry.recentEvents.map((ev) => {
              const timePart = ev.timestamp.slice(11, 19) || '15:40:00';
              return (
                <div
                  key={ev.id}
                  className="rounded-[4px] border border-[var(--line-soft)] bg-[var(--bg-surface)] px-3 py-2 leading-relaxed"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--ink-muted)]">[{timePart}Z]</span>
                      <span className="font-medium text-[var(--ink-primary)]">{ev.handle}</span>
                      <span className="rounded-[3px] border border-[var(--line-strong)] bg-[var(--bg-well)] px-1.5 py-0.2 text-[9.5px] text-[var(--ink-secondary)]">
                        {ev.computeClass === 'LOCAL_OPEN_WEIGHT' ? 'LOCAL_GPU' : 'CLOUD_API'}
                      </span>
                    </div>
                    <span
                      className={cn(
                        'rounded-[4px] px-1.5 py-0.5 text-[9.5px]',
                        ev.tier === 'QUORUM_VERIFIED'
                          ? 'bg-[var(--accent-green-bg)] text-[var(--accent-green)]'
                          : 'bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]'
                      )}
                    >
                      {ev.tier === 'QUORUM_VERIFIED' ? 'QUORUM 2/2 · COMMITTED' : 'PROVISIONAL 1/2'}
                    </span>
                  </div>
                  <div className="mt-1 text-[var(--ink-secondary)]">
                    <span className="text-[var(--accent-green)]">[0 BRANDS]</span> target=
                    <span className="text-[var(--ink-primary)]">{ev.target}</span> model=
                    <span className="text-[var(--ink-muted)]">{ev.modelName}</span> — {ev.action}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-[6px] border border-[var(--line-soft)] bg-[var(--bg-code)] p-4">
          <div className="mb-2 flex items-center justify-between border-b border-[var(--line-soft)] pb-2">
            <span className="ox-label text-[var(--ink-primary)]">CONTRIBUTOR NODES</span>
            <span className="ox-label text-[var(--ink-muted)]">TOKENS / VERIFIED</span>
          </div>
          <div className="divide-y divide-[var(--line-soft)]">
            {telemetry.contributors.slice(0, 6).map((c, i) => (
              <div key={c.nodeId} className="flex items-center justify-between py-2 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10.5px] text-[var(--ink-muted)]">0{i + 1}</span>
                    <span className="font-mono font-medium text-[var(--ink-primary)]">{c.handle}</span>
                    <span
                      className={cn(
                        'rounded-[4px] px-1.5 py-0.5 font-mono text-[9.5px]',
                        c.computeClass === 'LOCAL_OPEN_WEIGHT'
                          ? 'bg-[var(--accent-green-bg)] text-[var(--accent-green)]'
                          : 'border border-[var(--line-strong)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                      )}
                    >
                      {c.computeClass === 'LOCAL_OPEN_WEIGHT' ? 'LOCAL' : 'RELAY'}
                    </span>
                  </div>
                  <div className="truncate font-mono text-[10.5px] text-[var(--ink-muted)]">
                    {c.nodeId} · {c.primaryModel}
                  </div>
                </div>
                <div className="text-right font-mono text-[11px] tabular-nums text-[var(--ink-primary)]">
                  <div>{c.tokensDonated.toLocaleString()} tok</div>
                  <div className="text-[10.5px] text-[var(--accent-green)]">
                    {c.gpuHoursDonated.toFixed(2)} hrs · {c.tasksVerified}×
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
