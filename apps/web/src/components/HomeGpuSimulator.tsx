import React, { useState } from 'react';
import { HARDWARE_PROFILES, calculateGpuEquivalence } from '@osa/shared';
import { cn, formatBillions, formatUsd } from '../lib/utils';

interface HomeGpuSimulatorProps {
  title?: string;
  baseGpuHours: number;
  annualRentBillions: number;
  compact?: boolean;
}

export const HomeGpuSimulator: React.FC<HomeGpuSimulatorProps> = ({
  title = 'Consumer Hardware vs. $2.20T/yr Incumbent Margin Pool',
  baseGpuHours,
  annualRentBillions,
  compact = false
}) => {
  const [profileId, setProfileId] = useState<string>('community-1000');
  const profile = HARDWARE_PROFILES.find((p) => p.id === profileId) || HARDWARE_PROFILES[2];
  const eq = calculateGpuEquivalence(baseGpuHours, annualRentBillions, profile);

  const timeDisplay =
    eq.wallClockHours < 48
      ? `${eq.wallClockHours.toFixed(1)} hrs`
      : eq.wallClockDays < 365
        ? `${eq.wallClockDays.toFixed(1)} days`
        : `${(eq.wallClockDays / 365).toFixed(1)} yrs`;

  return (
    <section className="apple-card p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="ox-label text-[#0071e3]">
            SOLUTION ECONOMICS // CONSUMER HARDWARE EQUIVALENCE
          </div>
          <h2 className="mt-0.5 q-head text-[20px] leading-[1.25] text-balance">
            <span className="text-[var(--ink-primary)]">Local GPU Math.</span>{' '}
            <span className="text-[var(--ink-muted)]">{title}</span>
          </h2>
        </div>

        <div
          className="inline-flex flex-wrap gap-1 rounded-full bg-[var(--bg-page)] p-1 border border-[var(--line-soft)]"
          role="group"
          aria-label="Select consumer GPU cluster size"
        >
          {HARDWARE_PROFILES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProfileId(p.id)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-[12.5px] transition duration-150',
                p.id === profile.id
                  ? 'bg-[var(--accent-blue)] text-white font-medium shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              )}
            >
              {p.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {!compact && (
        <p className="mt-2 text-[13.5px] leading-[1.45] text-pretty text-[var(--ink-secondary)]">
          {profile.description}
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-[14px] bg-[#d8edff]/65 dark:bg-[#0071e3]/15 p-4">
          <div className="ox-label text-[#091baa] dark:text-[#68a1ff]">CLEAN-ROOM BUILD TIME</div>
          <div className="mt-1 q-head text-[24px] tabular-nums text-[#091baa] dark:text-white">{timeDisplay}</div>
          <div className="mt-0.5 font-mono text-[11.5px] tabular-nums text-[var(--ink-secondary)]">
            {baseGpuHours.toLocaleString()} base GPU-hrs
          </div>
        </div>

        <div className="rounded-[14px] bg-[#dcf5ec]/80 dark:bg-[#00d892]/15 p-4">
          <div className="ox-label text-[#015341] dark:text-[#00d892]">ELECTRICITY COST</div>
          <div className="mt-1 q-head text-[24px] tabular-nums text-[#015341] dark:text-[#00d892]">
            {formatUsd(eq.electricityCostUsd)}
          </div>
          <div className="mt-0.5 font-mono text-[11.5px] tabular-nums text-[var(--ink-secondary)]">
            {eq.totalKwh.toLocaleString()} kWh @ $0.16/kWh
          </div>
        </div>

        <div className="rounded-[14px] bg-[#ffe3f0]/75 dark:bg-[#e1197a]/15 p-4">
          <div className="ox-label text-[#a3004f] dark:text-[#ff7ab5]">INCUMBENT ANNUAL RENT</div>
          <div className="mt-1 q-head text-[24px] tabular-nums text-[#810831] dark:text-[#ff7ab5]">
            {formatBillions(annualRentBillions)}/yr
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--ink-secondary)]">Margin above commodity cost</div>
        </div>

        <div className="rounded-[14px] bg-[#efe6fe]/80 dark:bg-[#7f2fc0]/15 p-4">
          <div className="ox-label text-[#7f2fc0] dark:text-[#c49bff]">VALUE UNLOCK RATIO</div>
          <div className="mt-1 q-head text-[24px] tabular-nums text-[#5b1b91] dark:text-[#d7baff]">
            {eq.rentToElectricityRatio.toLocaleString()}×
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--ink-secondary)]">Annual savings per $1 compute</div>
        </div>
      </div>
    </section>
  );
};
