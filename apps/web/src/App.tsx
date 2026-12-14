import React, { useEffect, useMemo, useState } from 'react';
import type {
  CleanRoomPrimitive,
  CompanyTearDown,
  ComputeTask,
  NetworkTelemetry,
  SP500IndexEntry
} from '@osa/shared';
import { Sun, Moon, ExternalLink } from 'lucide-react';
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
import { MovementManifestoSection } from './components/MovementManifestoSection';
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
  // Default Light Mode across the entire site
  const [isDark, setIsDark] = useState<boolean>(false);
  const [route, setRoute] = useState<ActiveRoute>(() => parseHashRoute());
  const [entries, setEntries] = useState<SP500IndexEntry[]>(INITIAL_SP500);
  const [primitives, setPrimitives] = useState<CleanRoomPrimitive[]>(INITIAL_PRIMITIVES);
  const [tasks, setTasks] = useState<ComputeTask[]>(INITIAL_TASKS);
  const [telemetry, setTelemetry] = useState<NetworkTelemetry>(INITIAL_TELEMETRY);
  const [liveConnected, setLiveConnected] = useState(false);
  const [activeCompany, setActiveCompany] = useState<CompanyTearDown | null>(() => {
    const initial = parseHashRoute();
    return initial.view === 'company' ? INITIAL_COMPANIES[initial.ticker] ?? null : null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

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
      // Static GitHub Pages fallback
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

  const latestTimestamp = useMemo(() => {
    const raw = telemetry.recentEvents[0]?.timestamp;
    if (!raw) return '2026-12-14 21:12 UTC';
    return `${raw.slice(0, 10)} ${raw.slice(11, 16)} UTC`;
  }, [telemetry]);

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-mist)] text-[var(--ink-primary)]">
      {/* Sticky Navigation Header: Subtle OKLCH surface, >=44px touch targets, word+timestamp status (zero pulsing dots) */}
      <header className="sticky top-0 z-30 border-b border-[var(--line-divider)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => navigate({ view: 'atlas' })}
            className="min-h-11 inline-flex items-center gap-2.5 rounded-[10px] px-2 text-left"
          >
            <span
              aria-hidden="true"
              className="flex size-7 items-center justify-center rounded-[7px] border border-[var(--line-divider)] subtle-band font-mono text-[11px] font-semibold text-[var(--blue-deep)]"
            >
              osa
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
              OpenSourceAnything<span className="font-normal text-[var(--ink-muted)]">.com</span>
            </span>
          </button>

          <nav className="flex flex-wrap items-center gap-1.5" aria-label="Primary navigation">
            <button
              type="button"
              onClick={() => navigate({ view: 'atlas' })}
              className={cn(
                'min-h-11 rounded-[10px] px-3.5 text-[13.5px] font-medium transition duration-150',
                route.view === 'atlas' || route.view === 'company'
                  ? 'bg-[var(--blue-action)] text-white'
                  : 'border border-transparent text-[var(--ink-body)] hover:border-[var(--line-divider)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
              )}
            >
              All 500 companies
            </button>

            <button
              type="button"
              onClick={() => navigate({ view: 'primitives' })}
              className={cn(
                'min-h-11 rounded-[10px] px-3.5 text-[13.5px] font-medium transition duration-150',
                route.view === 'primitives'
                  ? 'bg-[var(--blue-action)] text-white'
                  : 'border border-transparent text-[var(--ink-body)] hover:border-[var(--line-divider)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
              )}
            >
              Free building blocks ({primitives.length})
            </button>

            <button
              type="button"
              onClick={() => navigate({ view: 'thesis' })}
              className={cn(
                'min-h-11 rounded-[10px] px-3.5 text-[13.5px] font-medium transition duration-150',
                route.view === 'thesis'
                  ? 'bg-[var(--blue-action)] text-white'
                  : 'border border-transparent text-[var(--ink-body)] hover:border-[var(--line-divider)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
              )}
            >
              Why local AI matters
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Status with a plain word and a timestamp — no pulsing green dot */}
            <div className="hidden flex-col items-end text-right text-[11.5px] leading-tight tabular-nums xl:flex">
              <span className="font-medium text-[var(--blue-deep)]">
                {liveConnected ? 'Local coordinator connected' : 'Public ledger snapshot'}
              </span>
              <span className="text-[var(--ink-muted)]">Updated {latestTimestamp}</span>
            </div>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-elevated)]"
            >
              <span className="icon-swap-wrap" aria-hidden="true">
                <Sun
                  strokeWidth={1.75}
                  className={cn('icon-swap-item size-4', isDark ? 'icon-swap-in' : 'icon-swap-out')}
                />
                <Moon
                  strokeWidth={1.75}
                  className={cn('icon-swap-item size-4', !isDark ? 'icon-swap-in' : 'icon-swap-out')}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Region */}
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
              isDark={isDark}
              onSearchChange={setSearchQuery}
              onSectorChange={setSelectedSector}
              onSelectCompany={(ticker) => navigate({ view: 'company', ticker })}
              onOpenThesis={() => navigate({ view: 'thesis' })}
            />

            <div className="mx-auto max-w-6xl space-y-8 px-4 py-9 sm:px-6">
              <MovementManifestoSection
                onOpenThesis={() => navigate({ view: 'thesis' })}
              />

              {entries.length > 0 && (
                <HomeGpuSimulator
                  heading="How fast home computers could write the missing software across all 500 companies"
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

      {/* Plain-English Public Research Disclosure Footer (no middle dots, arrow only on external GitHub link) */}
      <footer className="border-t border-[var(--line-divider)] bg-[var(--bg-surface)] py-8">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-5 px-4 text-[13px] text-[var(--ink-body)] sm:flex-row sm:items-start sm:px-6">
          <p className="leading-[1.55]">
            <strong className="font-semibold text-[var(--ink-primary)]">
              Independent public-records research:
            </strong>{' '}
            OpenSourceAnything uses company names and stock tickers strictly to compare public financial filings from the U.S. Securities and Exchange Commission. We have no affiliation with any listed company. Every open-source code module and parts list in this project is written from scratch using public laws, open standards, and expired patents, without copying private code or trademarks.
          </p>

          <div className="flex shrink-0 flex-col items-start gap-2 text-[13px] sm:items-end">
            <span className="font-medium text-[var(--ink-primary)]">opensourceanything.com</span>
            <a
              href="https://github.com/jeanpauldaum/opensourceanything"
              target="_blank"
              rel="noreferrer"
              className="min-h-11 inline-flex items-center gap-1.5 font-medium text-[var(--blue-deep)] underline-offset-4 hover:underline"
            >
              <span>Inspect or copy the public data on GitHub</span>
              <ExternalLink strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
