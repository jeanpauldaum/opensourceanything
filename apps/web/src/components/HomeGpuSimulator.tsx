import React, { useState } from 'react';
import { HARDWARE_PROFILES, calculateGpuEquivalence } from '@osa/shared';
import { cn, formatBillions, formatUsd } from '../lib/utils';

interface HomeGpuSimulatorProps {
  heading?: string;
  baseGpuHours: number;
  annualRentBillions: number;
  compact?: boolean;
}

const PLAIN_PROFILE_COPY: Record<string, { buttonLabel: string; plainDescription: string }> = {
  'single-home-gpu': {
    buttonLabel: '1 home computer',
    plainDescription: 'One strong home desktop PC or Mac running free open-source AI models overnight.'
  },
  'local-guild-100': {
    buttonLabel: '100 computers',
    plainDescription: 'A club or online group of 100 people sharing their idle home computers while they sleep.'
  },
  'community-1000': {
    buttonLabel: '1,000 computers',
    plainDescription: '1,000 volunteers pooling spare home computer time to write and test open-source tools in parallel.'
  },
  'global-mesh-10000': {
    buttonLabel: '10,000 computers',
    plainDescription: '10,000 home computers working together, enough to write and test an entire industry’s missing software over a weekend.'
  }
};

export const HomeGpuSimulator: React.FC<HomeGpuSimulatorProps> = ({
  heading = 'How fast home computers could write the missing software',
  baseGpuHours,
  annualRentBillions,
  compact = false
}) => {
  const [profileId, setProfileId] = useState<string>('community-1000');
  const profile = HARDWARE_PROFILES.find((p) => p.id === profileId) || HARDWARE_PROFILES[2];
  const eq = calculateGpuEquivalence(baseGpuHours, annualRentBillions, profile);
  const plain = PLAIN_PROFILE_COPY[profile.id] || {
    buttonLabel: profile.shortLabel,
    plainDescription: profile.description
  };

  const timeDisplay =
    eq.wallClockHours < 48
      ? `${eq.wallClockHours.toFixed(1)} hours`
      : eq.wallClockDays < 365
        ? `${eq.wallClockDays.toFixed(1)} days`
        : `${(eq.wallClockDays / 365).toFixed(1)} years`;

  return (
    <section className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <h2 className="text-[21px] sm:text-[23px]">{heading}</h2>
          {!compact && (
            <p className="mt-1.5 text-[14px] text-[var(--ink-body)]">
              {plain.plainDescription}
            </p>
          )}
        </div>

        {/* Nested corner math: outer 14px - 4px (p-1) = 10px inner button */}
        <div
          className="inline-flex shrink-0 flex-wrap gap-1 self-start rounded-[14px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-1 xl:self-auto"
          role="group"
          aria-label="Choose how many home computers share the work"
        >
          {HARDWARE_PROFILES.map((p) => {
            const label = PLAIN_PROFILE_COPY[p.id]?.buttonLabel || p.shortLabel;
            const selected = p.id === profile.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setProfileId(p.id)}
                className={cn(
                  'min-h-11 whitespace-nowrap rounded-[10px] px-3 text-[13px] font-medium transition duration-150',
                  selected
                    ? 'bg-[var(--blue-action)] text-white'
                    : 'text-[var(--ink-body)] hover:bg-[var(--bg-surface)] hover:text-[var(--ink-primary)]'
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Four figures separated by clean alpha hairlines + subtle sky/rose band instead of nested cards */}
      <dl className="mt-5 grid grid-cols-1 gap-4 rounded-[12px] border border-[var(--line-divider)] subtle-band p-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[var(--line-divider)]">
        <div className="lg:pr-5">
          <dt className="text-[13px] text-[var(--ink-muted)]">Time to write &amp; test</dt>
          <dd className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--blue-deep)]">
            {timeDisplay}
          </dd>
          <dd className="mt-0.5 text-[12.5px] tabular-nums text-[var(--ink-body)]">
            {baseGpuHours.toLocaleString()} total computer-hours
          </dd>
        </div>

        <div className="lg:px-5">
          <dt className="text-[13px] text-[var(--ink-muted)]">Home electricity bill</dt>
          <dd className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--ink-primary)]">
            {formatUsd(eq.electricityCostUsd)}
          </dd>
          <dd className="mt-0.5 text-[12.5px] tabular-nums text-[var(--ink-body)]">
            {eq.totalKwh.toLocaleString()} kWh at $0.16 per kWh
          </dd>
        </div>

        <div className="lg:px-5">
          <dt className="text-[13px] text-[var(--ink-muted)]">Current yearly corporate fees</dt>
          <dd className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--rose-deep)]">
            {formatBillions(annualRentBillions)}/yr
          </dd>
          <dd className="mt-0.5 text-[12.5px] text-[var(--ink-body)]">
            Estimated from public profit margins
          </dd>
        </div>

        <div className="lg:pl-5">
          <dt className="text-[13px] text-[var(--ink-muted)]">Yearly fees per $1 of power</dt>
          <dd className="mt-1 text-[24px] font-semibold tabular-nums text-[var(--blue-deep)]">
            {eq.rentToElectricityRatio.toLocaleString()}x
          </dd>
          <dd className="mt-0.5 text-[12.5px] text-[var(--ink-body)]">
            Recurring fees compared to one-time power
          </dd>
        </div>
      </dl>
    </section>
  );
};
