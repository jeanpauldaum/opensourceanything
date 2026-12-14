import React, { useEffect, useMemo, useState } from 'react';
import type {
  CleanRoomPrimitive,
  CompanyTearDown,
  ComputeTask,
  NetworkTelemetry,
  SP500IndexEntry
} from '@osa/shared';
import {
  fetchCompanyTearDown,
  fetchOpenTasks,
  fetchPrimitives,
  fetchSp500Index,
  fetchTelemetry
} from './lib/api';
import {
  INITIAL_COMPANIES,
  INITIAL_PRIMITIVES,
  INITIAL_SP500,
  INITIAL_TASKS,
  INITIAL_TELEMETRY
} from './lib/initial-ledger';
import { WikipediaGlobePortal } from './components/WikipediaGlobePortal';
import { HomeGpuSimulator } from './components/HomeGpuSimulator';
import { ComputeLeaderboard } from './components/ComputeLeaderboard';
import { Sp500AtlasTable } from './components/Sp500AtlasTable';
import { CompanyDetailView } from './components/CompanyDetailView';
import { PrimitivesAuditView } from './components/PrimitivesAuditView';
import { ThesisReportView } from './components/ThesisReportView';
import { cn } from './lib/utils';

type ActiveRoute =
  | { view: 'atlas' }
  | { view: 'company'; ticker: string }
  | { view: 'primitives'; slug?: string | null }
  | { view: 'thesis' };

function parseHashRoute(): ActiveRoute {
  const h = window.location.hash.replace(/^#/, '');
  if (h.startsWith('/company/')) {
    return { view: 'company', ticker: decodeURIComponent(h.replace('/company/', '')).toUpperCase() };
  }
  if (h.startsWith('/primitives')) {
    const slug = h.replace('/primitives/', '').replace('/primitives', '');
    return { view: 'primitives', slug: slug || null };
  }
  if (h === '/thesis') {
    return { view: 'thesis' };
  }
  return { view: 'atlas' };
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<ActiveRoute>(() => parseHashRoute());
  const [entries, setEntries] = useState<SP500IndexEntry[]>(INITIAL_SP500);
  const [primitives, setPrimitives] = useState<CleanRoomPrimitive[]>(INITIAL_PRIMITIVES);
  const [tasks, setTasks] = useState<ComputeTask[]>(INITIAL_TASKS);
  const [telemetry, setTelemetry] = useState<NetworkTelemetry>(INITIAL_TELEMETRY);
  const [liveConnected, setLiveConnected] = useState(true);
  const [activeCompany, setActiveCompany] = useState<CompanyTearDown | null>(() => {
    const initial = parseHashRoute();
    return initial.view === 'company' ? INITIAL_COMPANIES[initial.ticker] ?? null : null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');

  const navigate = (next: ActiveRoute) => {
    if (next.view === 'atlas') window.location.hash = '/';
    if (next.view === 'company') window.location.hash = `/company/${next.ticker}`;
    if (next.view === 'primitives') {
      window.location.hash = next.slug ? `/primitives/${next.slug}` : '/primitives';
    }
    if (next.view === 'thesis') window.location.hash = '/thesis';
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    fetchSp500Index().then(({ entries: list, liveMode }) => {
      setEntries(list);
      setLiveConnected(liveMode);
    });
    fetchPrimitives().then(setPrimitives);
    fetchOpenTasks().then(setTasks);
    fetchTelemetry().then(setTelemetry);

    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/events');
      es.addEventListener('telemetry', (e) => {
        const data = JSON.parse((e as MessageEvent).data) as NetworkTelemetry;
        setTelemetry(data);
        setLiveConnected(true);
        fetchOpenTasks().then(setTasks);
        fetchSp500Index().then(({ entries: list }) => setEntries(list));
      });
      es.onerror = () => {
        es?.close();
      };
    } catch {
      // Static mode fallback
    }
    return () => es?.close();
  }, []);

  useEffect(() => {
    if (route.view === 'company') {
      if (INITIAL_COMPANIES[route.ticker]) {
        setActiveCompany(INITIAL_COMPANIES[route.ticker]);
      }
      const idxEntry = entries.find((e) => e.ticker === route.ticker);
      fetchCompanyTearDown(route.ticker, idxEntry)
        .then(setActiveCompany)
        .catch(() => {
          if (!INITIAL_COMPANIES[route.ticker]) setActiveCompany(null);
        });
    }
  }, [route, entries]);

  const macroTotals = useMemo(() => {
    const totalMcapT = Number((entries.reduce((s, e) => s + e.marketCapBillions, 0) / 1000).toFixed(2));
    const totalRentT = Number((entries.reduce((s, e) => s + e.estimatedAnnualRentBillions, 0) / 1000).toFixed(2));
    const totalGpuHours = entries.reduce((s, e) => s + e.homeGpuHoursToReplicate, 0);
    return { totalMcapT, totalRentT, totalGpuHours };
  }, [entries]);

  return (
    <div className="min-h-dvh flex flex-col bg-[#fbfcfc] text-[#111212]">
      {/* Quartr Signature Top Institutional Announcement Bar (#0d0d0e) */}
      <div className="border-b border-[#1f2124] bg-[#0d0d0e] px-4 py-1.5 text-center text-[11.5px] text-[#fcfdfd]">
        <span className="q-head">OpenSourceAnything Atlas</span>{' '}
        <span className="text-[rgba(252,253,253,0.70)]">
          maps 500 S&amp;P registrants ($54.38T) into deployable open-source stacks &amp; regional hardware BOMs.
        </span>{' '}
        <button
          type="button"
          onClick={() => navigate({ view: 'thesis' })}
          className="ml-1.5 q-head text-[#00d892] hover:underline"
        >
          Read briefing ›
        </button>
      </div>

      {/* Machined Oxide Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1f2124] bg-[#0b0e12] text-[#dedede]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => navigate({ view: 'atlas' })}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex size-6 items-center justify-center rounded-[2px] border border-[#303235] bg-[#181a1d] font-mono text-[10.5px] text-[#00d892]">
              0x
            </span>
            <span className="font-mono text-[13px] tracking-[0.04em] uppercase text-[#dedede]">
              OPENSOURCEANYTHING<span className="text-[#818284]">.COM</span>
            </span>
          </button>

          <nav className="flex items-center gap-1.5" aria-label="Primary sections">
            <button
              type="button"
              onClick={() => navigate({ view: 'atlas' })}
              className={cn(
                'rounded-[2px] px-3 py-1.5 ox-label transition duration-150',
                route.view === 'atlas' || route.view === 'company'
                  ? 'bg-[#002923] text-[#00d892] ring-1 ring-inset ring-[#00d892]/30'
                  : 'text-[#a3a4a5] hover:bg-[#181a1d] hover:text-[#dedede]'
              )}
            >
              SOLUTIONS ATLAS
            </button>

            <button
              type="button"
              onClick={() => navigate({ view: 'primitives' })}
              className={cn(
                'rounded-[2px] px-3 py-1.5 ox-label transition duration-150',
                route.view === 'primitives'
                  ? 'bg-[#002923] text-[#00d892] ring-1 ring-inset ring-[#00d892]/30'
                  : 'text-[#a3a4a5] hover:bg-[#181a1d] hover:text-[#dedede]'
              )}
            >
              CLEAN-ROOM PRIMITIVES ({primitives.length})
            </button>

            <button
              type="button"
              onClick={() => navigate({ view: 'thesis' })}
              className={cn(
                'rounded-[2px] px-3 py-1.5 ox-label transition duration-150',
                route.view === 'thesis'
                  ? 'bg-[#002923] text-[#00d892] ring-1 ring-inset ring-[#00d892]/30'
                  : 'text-[#a3a4a5] hover:bg-[#181a1d] hover:text-[#dedede]'
              )}
            >
              RESEARCH BRIEF
            </button>
          </nav>

          <div className="hidden items-center gap-2.5 rounded-[2px] border border-[#1f2124] bg-[#131519] px-3 py-1 font-mono text-[11px] tabular-nums lg:flex">
            <span className="inline-block size-1.5 rounded-full bg-[#00d892]" />
            <span className="text-[#dedede]">{telemetry.localOpenWeightGpuHours.toFixed(2)} GPU HRS</span>
            <span className="text-[#303235]">/</span>
            <span className="text-[#a3a4a5]">{telemetry.provisionalArtifacts} PROVISIONAL</span>
            <span className="text-[#303235]">/</span>
            <span className="text-[#00d892]">{telemetry.quorumVerifiedArtifacts} QUORUM 2/2</span>
          </div>
        </div>
      </header>

      {/* Main Content Surface */}
      <main className="flex-1">
        {route.view === 'atlas' && (
          <>
            <WikipediaGlobePortal
              entries={entries}
              searchQuery={searchQuery}
              selectedSector={selectedSector}
              verifiedCount={telemetry.quorumVerifiedArtifacts}
              localGpuHours={telemetry.localOpenWeightGpuHours}
              gitCommits={telemetry.gitCommitsRecorded}
              onSearchChange={setSearchQuery}
              onSectorChange={setSelectedSector}
              onSelectCompany={(ticker) => navigate({ view: 'company', ticker })}
              onOpenThesis={() => navigate({ view: 'thesis' })}
            />

            <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
              {entries.length > 0 && (
                <HomeGpuSimulator
                  title="Macro S&P 500 Solution Economics: Consumer Hardware vs. $2.20T/yr Incumbent Margin Pool"
                  baseGpuHours={macroTotals.totalGpuHours}
                  annualRentBillions={macroTotals.totalRentT * 1000}
                />
              )}

              <ComputeLeaderboard
                telemetry={telemetry}
                tasks={tasks}
                liveConnected={liveConnected}
              />

              <Sp500AtlasTable
                entries={entries}
                searchQuery={searchQuery}
                selectedSector={selectedSector}
                onSelectCompany={(ticker) => navigate({ view: 'company', ticker })}
              />
            </div>
          </>
        )}

        {route.view === 'company' && activeCompany && (
          <CompanyDetailView
            company={activeCompany}
            onBack={() => navigate({ view: 'atlas' })}
            onSelectPrimitive={(slug) => navigate({ view: 'primitives', slug })}
          />
        )}

        {route.view === 'primitives' && (
          <PrimitivesAuditView primitives={primitives} initialSlug={route.slug} />
        )}

        {route.view === 'thesis' && (
          <ThesisReportView
            totalMarketCapT={macroTotals.totalMcapT || 54.38}
            totalAnnualRentT={macroTotals.totalRentT || 2.2}
            totalGpuHours={macroTotals.totalGpuHours || 1950000}
          />
        )}
      </main>

      {/* Institutional Legal & Forkable Ledger Footer */}
      <footer className="border-t border-[rgba(9,10,11,0.12)] bg-[#f4f3f0] py-7">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 text-xs text-[rgba(9,10,11,0.65)] sm:flex-row sm:items-center sm:px-6">
          <p className="max-w-3xl leading-relaxed text-pretty">
            <strong className="q-head text-[#111212]">
              Public-Interest Research &amp; Nominative Fair-Use Disclosure:
            </strong>{' '}
            OpenSourceAnything (`osa`) is an independent macroeconomic and open-engineering research terminal. All corporate names and stock tickers identify publicly traded SEC registrants strictly for comparative economic analysis; no affiliation or endorsement exists. All clean-room primitives in `ledger/primitives/` are vendor-blind MIT / Apache-2.0 works derived from public statutes, standards, and expired patents.
          </p>
          <div className="shrink-0 font-mono text-[11px] text-[#111212]">
            <a href="https://opensourceanything.com" className="hover:underline">
              opensourceanything.com
            </a>
            {' · '}
            <a
              href="https://github.com/jeanpauldaum/opensourceanything"
              target="_blank"
              rel="noreferrer"
              className="text-[#046c4e] hover:underline"
            >
              Fork `ledger/` on GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
