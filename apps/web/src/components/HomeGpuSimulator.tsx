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
  title = 'Local Open-Weight Solution Economics vs. Incumbent Pricing Power',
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
    <section className="rounded-[10px] border border-[rgba(9,10,11,0.12)] bg-[#ffffff] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-[rgba(9,10,11,0.49)]">
            SOLUTION ECONOMICS // CONSUMER HARDWARE EQUIVALENCE
          </div>
          <h2 className="mt-0.5 q-head text-[20px] leading-[1.3] text-balance text-[#111212]">{title}</h2>
        </div>

        <div
          className="inline-flex flex-wrap gap-1 rounded-[8px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-1"
          role="group"
          aria-label="Select consumer GPU cluster size"
        >
          {HARDWARE_PROFILES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProfileId(p.id)}
              className={cn(
                'rounded-[6px] px-3 py-1.5 text-[12.5px] transition duration-150',
                p.id === profile.id
                  ? 'bg-[#0d0d0e] text-[#fcfdfd] q-head'
                  : 'text-[rgba(9,10,11,0.65)] hover:text-[#111212]'
              )}
            >
              {p.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {!compact && (
        <p className="mt-2 text-[13.5px] leading-[1.45] text-pretty text-[rgba(9,10,11,0.65)]">
          {profile.description}
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-3.5">
          <div className="font-mono text-[11px] uppercase tracking-[0.03em] text-[rgba(9,10,11,0.49)]">
            CLEAN-ROOM BUILD TIME
          </div>
          <div className="mt-1 q-head text-[24px] tabular-nums text-[#111212]">{timeDisplay}</div>
          <div className="mt-0.5 font-mono text-[11.5px] tabular-nums text-[rgba(9,10,11,0.49)]">
            {baseGpuHours.toLocaleString()} base GPU-hrs
          </div>
        </div>

        <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-3.5">
          <div className="font-mono text-[11px] uppercase tracking-[0.03em] text-[rgba(9,10,11,0.49)]">
            ELECTRICITY COST
          </div>
          <div className="mt-1 q-head text-[24px] tabular-nums text-[#046c4e]">
            {formatUsd(eq.electricityCostUsd)}
          </div>
          <div className="mt-0.5 font-mono text-[11.5px] tabular-nums text-[rgba(9,10,11,0.49)]">
            {eq.totalKwh.toLocaleString()} kWh @ $0.16/kWh
          </div>
        </div>

        <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#f4f3f0] p-3.5">
          <div className="font-mono text-[11px] uppercase tracking-[0.03em] text-[rgba(9,10,11,0.49)]">
            INCUMBENT ANNUAL RENT
          </div>
          <div className="mt-1 q-head text-[24px] tabular-nums text-[#111212]">
            {formatBillions(annualRentBillions)}/yr
          </div>
          <div className="mt-0.5 text-[12px] text-[rgba(9,10,11,0.49)]">Margin above commodity cost</div>
        </div>

        <div className="rounded-[6px] border border-[rgba(9,10,11,0.10)] bg-[#eef0f2] p-3.5">
          <div className="font-mono text-[11px] uppercase tracking-[0.03em] text-[#3c79a2]">
            VALUE UNLOCK RATIO
          </div>
          <div className="mt-1 q-head text-[24px] tabular-nums text-[#111212]">
            {eq.rentToElectricityRatio.toLocaleString()}×
          </div>
          <div className="mt-0.5 text-[12px] text-[rgba(9,10,11,0.65)]">Annual savings per $1 compute</div>
        </div>
      </div>
    </section>
  );
};
