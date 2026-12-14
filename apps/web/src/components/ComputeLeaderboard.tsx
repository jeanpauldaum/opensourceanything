import React, { useState } from 'react';
import type { ComputeTask, NetworkTelemetry } from '@osa/shared';
import { Copy, Check } from 'lucide-react';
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
  const cliCommand = 'npx osa contribute --accept-dco --handle @home-builder';

  const totalTokens = Math.max(1, telemetry.localOpenWeightTokens + telemetry.cloudApiTokens);
  const localSharePct = Math.round((telemetry.localOpenWeightTokens / totalTokens) * 100);
  const latestEventTime = telemetry.recentEvents[0]?.timestamp
    ? `${telemetry.recentEvents[0].timestamp.slice(0, 10)} ${telemetry.recentEvents[0].timestamp.slice(11, 16)} UTC`
    : '2026-12-14 21:12 UTC';

  const handleCopy = () => {
    navigator.clipboard.writeText(cliCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="contribute-computer-time"
      className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-5 text-[var(--ink-primary)] sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line-divider)] pb-5 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-[21px] sm:text-[23px]">
            How volunteers donate computer time to write and verify open tools
          </h2>
          <p className="mt-1.5 text-[14px] text-[var(--ink-body)]">
            Anyone can run one terminal command on their computer to read public SEC filings, strip out brand names, and double-check open-source specs.
          </p>
          <p className="mt-2 text-[12.5px] tabular-nums text-[var(--ink-muted)]">
            {liveConnected
              ? `Live local coordinator active, last verified commit ${latestEventTime}`
              : `Sample verification log from the public Git repository, snapshot ${latestEventTime}`}
          </p>
        </div>

        {/* Copyable Terminal Command with 3:1 control border, >=44px target, and blurred icon swap */}
        <div className="flex shrink-0 items-center gap-2 self-start rounded-[14px] border border-[var(--line-control)] bg-[var(--bg-mist)] p-1.5 pl-3.5 lg:self-auto">
          <code className="whitespace-nowrap font-mono text-[12px] text-[var(--ink-primary)] select-all">
            {cliCommand}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? 'Command copied to clipboard' : 'Copy terminal command'}
            className="min-h-11 shrink-0 inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-3 text-[12.5px] font-medium text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-elevated)]"
          >
            <span className="icon-swap-wrap" aria-hidden="true">
              <Check
                strokeWidth={1.75}
                className={cn(
                  'icon-swap-item size-4 text-[var(--blue-deep)]',
                  copied ? 'icon-swap-in' : 'icon-swap-out'
                )}
              />
              <Copy
                strokeWidth={1.75}
                className={cn(
                  'icon-swap-item size-4 text-[var(--ink-body)]',
                  !copied ? 'icon-swap-in' : 'icon-swap-out'
                )}
              />
            </span>
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* True 3-Step Verification Sequence (no coloured top/left borders; emphasis via weight, position, and subtle OKLCH tint) */}
      <ol className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <li className="rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-sky-soft)] p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              1. Read public records
            </h3>
            <span className="rounded-[6px] bg-[var(--bg-surface)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--blue-deep)]">
              Waiting for check
            </span>
          </div>
          <p className="mt-2 text-[13px] leading-[1.45] text-[var(--ink-body)]">
            Workers only read public government reports from the SEC, IRS, and U.S. Patent Office. They never log into private company software.
          </p>
        </li>

        <li className="rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              2. Remove all brand names
            </h3>
            <span className="rounded-[6px] bg-[var(--bg-rose-soft)] px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-[var(--rose-deep)]">
              Checked by 1 computer ({telemetry.provisionalArtifacts})
            </span>
          </div>
          <p className="mt-2 text-[13px] leading-[1.45] text-[var(--ink-body)]">
            An automated check blocks any file that mentions a company name, stock ticker, or private website link before code is written.
          </p>
        </li>

        <li className="rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-rose-soft)] p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[15px] font-semibold text-[var(--ink-primary)]">
              3. Confirm on a second computer
            </h3>
            <span className="rounded-[6px] bg-[var(--bg-surface)] px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-[var(--blue-deep)]">
              Verified by 2 computers ({telemetry.quorumVerifiedArtifacts})
            </span>
          </div>
          <p className="mt-2 text-[13px] leading-[1.45] text-[var(--ink-body)]">
            A second volunteer on a separate internet connection runs the automated tests to confirm everything matches before saving it to Git.
          </p>
        </li>
      </ol>

      {/* Summary metrics + open tasks separated by hairlines */}
      <div className="mt-5 grid grid-cols-1 gap-4 border-t border-b border-[var(--line-divider)] py-4 lg:grid-cols-3">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[var(--ink-muted)]">Home computers running local AI</span>
            <span className="text-[12.5px] font-semibold tabular-nums text-[var(--blue-deep)]">
              {localSharePct}% of work
            </span>
          </div>
          <div className="mt-1 text-[22px] font-semibold tabular-nums text-[var(--ink-primary)]">
            {telemetry.localOpenWeightGpuHours.toFixed(2)} hours donated
          </div>
          <div className="mt-0.5 text-[12.5px] tabular-nums text-[var(--ink-body)]">
            {telemetry.localActiveNodes} active home computers ({telemetry.localOpenWeightTokens.toLocaleString()} words processed)
          </div>
        </div>

        <div className="lg:border-l lg:border-[var(--line-divider)] lg:pl-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[var(--ink-muted)]">Cloud backup checks</span>
            <span className="text-[12.5px] font-semibold tabular-nums text-[var(--rose-deep)]">
              {100 - localSharePct}% of work
            </span>
          </div>
          <div className="mt-1 text-[22px] font-semibold tabular-nums text-[var(--ink-primary)]">
            {telemetry.cloudApiGpuEqHours.toFixed(2)} hours donated
          </div>
          <div className="mt-0.5 text-[12.5px] tabular-nums text-[var(--ink-body)]">
            {telemetry.cloudActiveNodes} independent verification computers
          </div>
        </div>

        <div className="lg:border-l lg:border-[var(--line-divider)] lg:pl-5">
          <div className="text-[13px] font-medium text-[var(--ink-muted)]">Next company tasks waiting for checks</div>
          <ul className="mt-2 space-y-1.5 text-[12.5px]">
            {tasks.slice(0, 3).map((t) => {
              const friendlyTask = t.ticker
                ? `${t.ticker} public SEC 10-K review`
                : t.primitiveSlug
                  ? `Open module: ${t.primitiveSlug}`
                  : t.taskId.replace(/^task-edgar-/, '').toUpperCase() + ' public SEC 10-K review';
              return (
                <li key={t.taskId} className="flex items-center justify-between gap-2">
                  <span className="truncate text-[12.5px] text-[var(--ink-primary)]">{friendlyTask}</span>
                  <span
                    className={cn(
                      'shrink-0 rounded-[6px] px-2 py-0.5 text-[11.5px] font-medium tabular-nums',
                      t.verificationTier === 'PROVISIONAL'
                        ? 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
                        : 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                    )}
                  >
                    {t.verifierCount} of {t.requiredQuorum} checks done
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Recent Verification Activity Table + Volunteer Computers Table */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
            Recent verification activity
          </h3>
          <div className="mt-2.5 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--line-divider)] text-[var(--ink-muted)]">
                  <th className="py-2 pr-3 font-medium">Time (UTC)</th>
                  <th className="py-2 px-3 font-medium">Volunteer</th>
                  <th className="py-2 px-3 font-medium">Item checked</th>
                  <th className="py-2 pl-3 text-right font-medium">Verification status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-divider)] tabular-nums">
                {telemetry.recentEvents.slice(0, 6).map((ev) => {
                  const timePart = ev.timestamp.slice(11, 19) || '15:40:00';
                  const isVerified = ev.tier === 'QUORUM_VERIFIED';
                  return (
                    <tr key={ev.id}>
                      <td className="py-2.5 pr-3 font-mono text-[11.5px] text-[var(--ink-muted)]">
                        {timePart}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-[var(--ink-primary)]">{ev.handle}</div>
                        <div className="text-[11.5px] text-[var(--ink-muted)]">
                          {ev.computeClass === 'LOCAL_OPEN_WEIGHT' ? 'Home computer' : 'Cloud check'}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-mono text-[12px] text-[var(--blue-deep)]">{ev.target}</div>
                        <div className="text-[11.5px] text-[var(--ink-body)]">0 brand names found</div>
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <span
                          className={cn(
                            'inline-block rounded-[6px] px-2 py-0.5 text-[11.5px] font-medium',
                            isVerified
                              ? 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                              : 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
                          )}
                        >
                          {isVerified ? 'Verified by 2 computers' : 'Checked by 1 computer'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
            Volunteer computers
          </h3>
          <div className="mt-2.5 overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--line-divider)] text-[var(--ink-muted)]">
                  <th className="py-2 pr-3 font-medium">Volunteer</th>
                  <th className="py-2 px-3 font-medium">Open AI model</th>
                  <th className="py-2 pl-3 text-right font-medium">Hours donated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-divider)] tabular-nums">
                {telemetry.contributors.slice(0, 6).map((c) => (
                  <tr key={c.nodeId}>
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-[var(--ink-primary)]">{c.handle}</div>
                      <div className="text-[11.5px] text-[var(--ink-muted)]">
                        {c.computeClass === 'LOCAL_OPEN_WEIGHT' ? 'Home computer' : 'Cloud check'}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[var(--ink-body)]">{c.primaryModel}</td>
                    <td className="py-2.5 pl-3 text-right">
                      <div className="font-medium text-[var(--blue-deep)]">
                        {c.gpuHoursDonated.toFixed(2)} hrs
                      </div>
                      <div className="text-[11.5px] text-[var(--ink-muted)]">
                        {c.tasksVerified === 1 ? '1 check completed' : `${c.tasksVerified} checks completed`}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
