import React, { useEffect, useMemo, useState } from 'react';
import type {
  CleanRoomPrimitive,
  CompanyTearDown,
  ComputeTask,
  NetworkTelemetry,
  SP500IndexEntry
} from '@osa/shared';
import { Globe, FileCode, BookOpen, Cpu } from 'lucide-react';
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
      // Static fallback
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
    <div className="min-h-dvh flex flex-col bg-slate-950 text-slate-100">
      {/* Persistent Top Terminal Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => navigate({ view: 'atlas' })}
            className="flex items-center gap-2 text-left"
          >
            <div className="flex size-7 items-center justify-center rounded-md border border-cyan-400/40 bg-cyan-500/15 font-mono text-xs font-bold text-cyan-300">
              OSA
            </div>
            <div>
              <div className="font-display text-sm font-bold text-slate-100">
                OPENSOURCE<span className="text-cyan-400">ANYTHING</span>
                <span className="text-slate-500">.COM</span>
              </div>
              <div className="font-mono text-[10px] text-slate-400">THERE IS NO MORE MOAT</div>
            </div>
          </button>

          <nav className="flex items-center gap-1.5" aria-label="Primary sections">
            <button
              type="button"
              onClick={() => navigate({ view: 'atlas' })}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition duration-150',
                route.view === 'atlas' || route.view === 'company'
                  ? 'border border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <Globe className="size-3.5" />
              <span>S&amp;P 500 Globe Atlas</span>
            </button>

            <button
              type="button"
              onClick={() => navigate({ view: 'primitives' })}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition duration-150',
                route.view === 'primitives'
                  ? 'border border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <FileCode className="size-3.5" />
              <span>Clean-Room Primitives ({primitives.length})</span>
            </button>

            <button
              type="button"
              onClick={() => navigate({ view: 'thesis' })}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition duration-150',
                route.view === 'thesis'
                  ? 'border border-cyan-500/40 bg-cyan-500/15 text-cyan-200'
                  : 'text-slate-400 hover:text-slate-200'
              )}
            >
              <BookOpen className="size-3.5" />
              <span>Why Local AI Matters</span>
            </button>
          </nav>

          {telemetry && (
            <div className="hidden items-center gap-2 rounded-md border border-slate-800 bg-slate-900 px-2.5 py-1 font-mono text-[11px] tabular-nums lg:flex">
              <Cpu className="size-3.5 text-emerald-400" />
              <span className="text-emerald-300">{telemetry.localOpenWeightGpuHours.toFixed(2)} Local GPU hrs</span>
              <span className="text-slate-600">|</span>
              <span className="text-amber-300">{telemetry.provisionalArtifacts} Provisional</span>
              <span className="text-slate-600">|</span>
              <span className="text-cyan-300">{telemetry.quorumVerifiedArtifacts} Quorum 2/2</span>
            </div>
          )}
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
              verifiedCount={telemetry?.quorumVerifiedArtifacts ?? 10}
              localGpuHours={telemetry?.localOpenWeightGpuHours ?? 13.8}
              gitCommits={telemetry?.gitCommitsRecorded ?? 5}
              onSearchChange={setSearchQuery}
              onSectorChange={setSelectedSector}
              onSelectCompany={(ticker) => navigate({ view: 'company', ticker })}
              onOpenThesis={() => navigate({ view: 'thesis' })}
            />

            <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
              {telemetry && (
                <ComputeLeaderboard
                  telemetry={telemetry}
                  tasks={tasks}
                  liveConnected={liveConnected}
                />
              )}

              {entries.length > 0 && (
                <HomeGpuSimulator
                  title="Macro S&P 500 Clean-Room Replication: Consumer GPUs vs. $2.20T/yr Incumbent Rent"
                  baseGpuHours={macroTotals.totalGpuHours}
                  annualRentBillions={macroTotals.totalRentT * 1000}
                />
              )}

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

      {/* Legal & Clean-Room Footer */}
      <footer className="border-t border-slate-800/90 bg-slate-950 py-6">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <p className="max-w-3xl text-pretty">
            <strong className="text-slate-300">First-Amendment Public Research &amp; Nominative Fair-Use Notice:</strong>{' '}
            OpenSourceAnything (`osa`) is an independent macroeconomic and open-engineering research atlas. All company names and stock tickers identify publicly traded SEC registrants strictly for comparative economic analysis; no affiliation or endorsement exists. All clean-room primitives in `ledger/primitives/` are vendor-blind MIT / Apache-2.0 works derived from public statutes, standards, and expired patents.
          </p>
          <div className="shrink-0 font-mono text-[11px] text-slate-400">
            <a
              href="https://opensourceanything.com"
              className="text-cyan-300 hover:underline"
            >
              opensourceanything.com
            </a>
            {' · '}
            <a
              href="https://github.com/jeanpauldaum/opensourceanything"
              target="_blank"
              rel="noreferrer"
              className="text-emerald-300 hover:underline"
            >
              Fork `ledger/` on GitHub
            </a>
            {' · '}MIT / Apache-2.0
          </div>
        </div>
      </footer>
    </div>
  );
};
