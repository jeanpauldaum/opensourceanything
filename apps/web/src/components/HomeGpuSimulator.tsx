import React, { useState } from 'react';
import { HARDWARE_PROFILES, calculateGpuEquivalence } from '@osa/shared';
import { Zap, Cpu, DollarSign, Clock } from 'lucide-react';
import { cn, formatBillions, formatUsd } from '../lib/utils';

interface HomeGpuSimulatorProps {
  title?: string;
  baseGpuHours: number;
  annualRentBillions: number;
  compact?: boolean;
}

export const HomeGpuSimulator: React.FC<HomeGpuSimulatorProps> = ({
  title = 'Home GPU vs. S&P 500 Rent Equivalence Simulator',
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
    <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="font-mono text-[11px] uppercase text-cyan-400">LOCAL OPEN-WEIGHT ECONOMICS</div>
          <h2 className="font-display text-lg font-bold text-balance text-slate-100">{title}</h2>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select consumer GPU cluster size">
          {HARDWARE_PROFILES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProfileId(p.id)}
              className={cn(
                'rounded-lg border px-2.5 py-1.5 font-mono text-xs transition duration-150',
                p.id === profile.id
                  ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              )}
            >
              {p.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {!compact && <p className="mt-2 text-xs text-pretty text-slate-400">{profile.description}</p>}

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 p-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
            <Clock className="size-3.5 text-cyan-400" />
            <span>CLEAN-ROOM BUILD TIME</span>
          </div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-cyan-300">{timeDisplay}</div>
          <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
            {baseGpuHours.toLocaleString()} base GPU-hrs
          </div>
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 p-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
            <Zap className="size-3.5 text-emerald-400" />
            <span>HOME ELECTRICITY COST</span>
          </div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-emerald-300">
            {formatUsd(eq.electricityCostUsd)}
          </div>
          <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
            {eq.totalKwh.toLocaleString()} kWh @ $0.16/kWh
          </div>
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 p-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
            <DollarSign className="size-3.5 text-amber-400" />
            <span>INCUMBENT ANNUAL RENT</span>
          </div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-amber-300">
            {formatBillions(annualRentBillions)}/yr
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-slate-500">Pricing power above commodity cost</div>
        </div>

        <div className="rounded-lg border border-slate-800/90 bg-slate-950/80 p-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
            <Cpu className="size-3.5 text-cyan-300" />
            <span>RENT / ELECTRICITY RATIO</span>
          </div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-100">
            {eq.rentToElectricityRatio.toLocaleString()}x
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-slate-500">Annual rent per $1 of local compute</div>
        </div>
      </div>
    </div>
  );
};
