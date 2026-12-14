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
      className="rounded-[4px] border border-[#1f2124] bg-[#0b0e12] p-5 text-[#dedede] sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#1f2124] pb-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="ox-fig-tag">FIG. 02</span>
            <span
              className={cn(
                'inline-block size-1.5 rounded-full',
                liveConnected ? 'bg-[#00d892]' : 'bg-[#f69e00]'
              )}
            />
            <span className="ox-label text-[#a3a4a5]">
              {liveConnected ? 'CLEAN-ROOM VERIFICATION ENGINE ONLINE' : 'CANONICAL GIT LEDGER SNAPSHOT'} ·{' '}
              {telemetry.gitCommitsRecorded} SIGNED COMMITS
            </span>
          </div>
          <h2 className="mt-2 text-[22px] leading-[28px] font-normal tracking-[-0.02em] text-[#dedede]">
            Two-Room Clean-Room Quorum &amp; Sovereign Compute Telemetry
          </h2>
        </div>

        {/* Oxide CLI Card Block */}
        <div className="flex items-center gap-2.5 rounded-[4px] border border-[#303235] bg-[#181a1d] px-3 py-2">
          <span className="font-mono text-xs text-[#00d892]">~&gt;</span>
          <code className="font-mono text-xs text-[#dedede] select-all">{cliCommand}</code>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy osa CLI contribute command"
            className="ml-1 flex size-7 items-center justify-center rounded-[2px] border border-[#303235] bg-[#131519] text-[#a3a4a5] transition duration-150 hover:border-[#00d892] hover:text-[#00d892]"
          >
            {copied ? <Check className="size-3.5 text-[#00d892]" /> : <Copy className="size-3.5" />}
          </button>
        </div>
      </div>

      {/* 3-Stage Clean-Room Pipeline Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-[4px] border border-[#1f2124] bg-[#131519] p-3.5">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[#818284]">01 // ROOM A INGEST</span>
            <span className="rounded-[2px] border border-[#303235] bg-[#181a1d] px-1.5 py-0.5 font-mono text-[10px] text-[#a3a4a5]">
              QUEUED 0/2
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[18px] text-[#a3a4a5]">
            Allowlisted `sec.gov`, USPTO &amp; statutory fetch only. Zero SaaS logins or ToS-gated docs.
          </p>
        </div>

        <div className="rounded-[4px] border border-[#1f2124] bg-[#131519] p-3.5">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[#f69e00]">02 // SANITIZATION GATE</span>
            <span className="rounded-[2px] border border-[#f69e00]/35 bg-[#261a05] px-1.5 py-0.5 font-mono text-[10px] text-[#f69e00]">
              PROVISIONAL 1/2 ({telemetry.provisionalArtifacts})
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[18px] text-[#a3a4a5]">
            1st Ed25519 DCO node passes zero-trademark filter &amp; deterministic assertions.
          </p>
        </div>

        <div className="rounded-[4px] border border-[#1f2124] bg-[#131519] p-3.5">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[#00d892]">03 // SUBNET QUORUM</span>
            <span className="rounded-[2px] bg-[#002923] px-1.5 py-0.5 font-mono text-[10px] text-[#00d892] ring-1 ring-inset ring-[#00d892]/30">
              QUORUM 2/2 ({telemetry.quorumVerifiedArtifacts})
            </span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[18px] text-[#a3a4a5]">
            2nd independent keypair + distinct `/24` subnet verifies citations &amp; commits to `ledger/`.
          </p>
        </div>
      </div>

      {/* Dual Compute Split: Sovereign Local Open-Weight GPU vs. BYO Cloud API */}
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="rounded-[4px] border border-[#1f2124] bg-[#181a1d] p-4">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[#00d892]">SOVEREIGN LOCAL GPU</span>
            <span className="rounded-[2px] bg-[#002923] px-2 py-0.5 font-mono text-[10px] tabular-nums text-[#00d892]">
              {localSharePct}% SHARE
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-normal tabular-nums text-[#dedede]">
            {telemetry.localOpenWeightGpuHours.toFixed(2)}{' '}
            <span className="text-xs text-[#818284]">GPU HRS</span>
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-[#a3a4a5]">
            {telemetry.localOpenWeightTokens.toLocaleString()} tokens · {telemetry.localActiveNodes} local nodes
          </div>
          <div className="mt-2 font-mono text-[11px] text-[#818284]">
            Ollama · llama.cpp · vLLM · LM Studio
          </div>
        </div>

        <div className="rounded-[4px] border border-[#1f2124] bg-[#181a1d] p-4">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[#a3a4a5]">BYO CLOUD API RELAY</span>
            <span className="rounded-[2px] border border-[#303235] bg-[#131519] px-2 py-0.5 font-mono text-[10px] tabular-nums text-[#a3a4a5]">
              {100 - localSharePct}% SHARE
            </span>
          </div>
          <div className="mt-2 font-mono text-2xl font-normal tabular-nums text-[#dedede]">
            {telemetry.cloudApiGpuEqHours.toFixed(2)}{' '}
            <span className="text-xs text-[#818284]">GPU-EQ HRS</span>
          </div>
          <div className="mt-1 font-mono text-xs tabular-nums text-[#a3a4a5]">
            {telemetry.cloudApiTokens.toLocaleString()} tokens · {telemetry.cloudActiveNodes} relay nodes
          </div>
          <div className="mt-2 font-mono text-[11px] text-[#818284]">
            Independent secondary citation audit
          </div>
        </div>

        <div className="rounded-[4px] border border-[#1f2124] bg-[#181a1d] p-4">
          <div className="flex items-center justify-between">
            <span className="ox-label text-[#a3a4a5]">OPEN WORK QUEUE</span>
            <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#00d892]">
              <GitCommit className="size-3" />
              ledger/ main
            </span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {tasks.slice(0, 3).map((t) => (
              <div key={t.taskId} className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="truncate text-[#dedede]">{t.taskId}</span>
                <span
                  className={cn(
                    'shrink-0 rounded-[2px] px-1.5 py-0.5 text-[9.5px]',
                    t.verificationTier === 'PROVISIONAL'
                      ? 'bg-[#261a05] text-[#f69e00]'
                      : 'border border-[#303235] bg-[#131519] text-[#818284]'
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
        <div className="rounded-[4px] border border-[#1f2124] bg-[#131519] p-4">
          <div className="mb-2.5 flex items-center justify-between border-b border-[#1f2124] pb-2">
            <span className="ox-label text-[#dedede]">LIVE CLEAN-ROOM ATTESTATION LOG</span>
            <span className="ox-label text-[#818284]">ED25519 + DCO</span>
          </div>
          <div className="max-h-56 space-y-2 overflow-y-auto pr-1 font-mono text-[11px]">
            {telemetry.recentEvents.map((ev) => {
              const timePart = ev.timestamp.slice(11, 19) || '15:40:00';
              return (
                <div
                  key={ev.id}
                  className="rounded-[2px] border border-[#1f2124] bg-[#181a1d] px-3 py-2 leading-relaxed"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[#818284]">[{timePart}Z]</span>
                      <span className="text-[#dedede]">{ev.handle}</span>
                      <span className="rounded-[1px] border border-[#303235] px-1.5 py-0.2 text-[9.5px] text-[#a3a4a5]">
                        {ev.computeClass === 'LOCAL_OPEN_WEIGHT' ? 'LOCAL_GPU' : 'CLOUD_API'}
                      </span>
                    </div>
                    <span
                      className={cn(
                        'rounded-[2px] px-1.5 py-0.5 text-[9.5px]',
                        ev.tier === 'QUORUM_VERIFIED'
                          ? 'bg-[#002923] text-[#00d892]'
                          : 'bg-[#261a05] text-[#f69e00]'
                      )}
                    >
                      {ev.tier === 'QUORUM_VERIFIED' ? 'QUORUM 2/2 · COMMITTED' : 'PROVISIONAL 1/2'}
                    </span>
                  </div>
                  <div className="mt-1 text-[#a3a4a5]">
                    <span className="text-[#00d892]">[0 BRANDS]</span> target=
                    <span className="text-[#dedede]">{ev.target}</span> model=
                    <span className="text-[#818284]">{ev.modelName}</span> — {ev.action}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-[4px] border border-[#1f2124] bg-[#131519] p-4">
          <div className="mb-2 flex items-center justify-between border-b border-[#1f2124] pb-2">
            <span className="ox-label text-[#dedede]">CONTRIBUTOR NODES</span>
            <span className="ox-label text-[#818284]">TOKENS / VERIFIED</span>
          </div>
          <div className="divide-y divide-[#1f2124]">
            {telemetry.contributors.slice(0, 6).map((c, i) => (
              <div key={c.nodeId} className="flex items-center justify-between py-2 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10.5px] text-[#818284]">0{i + 1}</span>
                    <span className="font-mono text-[#dedede]">{c.handle}</span>
                    <span
                      className={cn(
                        'rounded-[2px] px-1.5 py-0.5 font-mono text-[9.5px]',
                        c.computeClass === 'LOCAL_OPEN_WEIGHT'
                          ? 'bg-[#002923] text-[#00d892]'
                          : 'border border-[#303235] text-[#a3a4a5]'
                      )}
                    >
                      {c.computeClass === 'LOCAL_OPEN_WEIGHT' ? 'LOCAL' : 'RELAY'}
                    </span>
                  </div>
                  <div className="truncate font-mono text-[10.5px] text-[#818284]">
                    {c.nodeId} · {c.primaryModel}
                  </div>
                </div>
                <div className="text-right font-mono text-[11px] tabular-nums text-[#dedede]">
                  <div>{c.tokensDonated.toLocaleString()} tok</div>
                  <div className="text-[10.5px] text-[#00d892]">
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
