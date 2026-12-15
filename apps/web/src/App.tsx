import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import type {
  CleanRoomPrimitive,
  CompanyTearDown,
  NetworkTelemetry,
  PersistedQuestSubmission,
  SP500IndexEntry
} from '@osa/shared';
import { Sun, Moon, ExternalLink } from 'lucide-react';
import {
  fetchCompanyTearDown,
  fetchPersistedQuests,
  fetchPrimitives,
  fetchSp500Index,
  fetchTelemetry,
  readLocalQuestSubmissions,
  removePersistedQuest,
  savePersistedQuest,
  synthesizeCompanyFromIndexEntry,
  writeLocalQuestSubmissions
} from './lib/api';
import {
  BUNDLED_PRIMITIVES_COUNT,
  INITIAL_SP500,
  INITIAL_TELEMETRY,
  LOADED_COMPANIES,
  loadBundledPrimitives,
  loadFlagshipCompany
} from './lib/initial-ledger';
import {
  QUEST_TRACKS,
  computeCompanyPieces,
  type ConcreteQuest
} from './lib/completion-game';
import { WikipediaGlobePortal } from './components/WikipediaGlobePortal';
import { MovementManifestoSection } from './components/MovementManifestoSection';
import { RaceTo100Board, type SessionUnlockEvent } from './components/RaceTo100Board';
import { OpenCoreApplianceStrip } from './components/OpenCoreApplianceStrip';
import { Sp500AtlasTable } from './components/Sp500AtlasTable';
import { CompanyDetailView } from './components/CompanyDetailView';
import { cn } from './lib/utils';

const PrimitivesAuditView = lazy(() =>
  import('./components/PrimitivesAuditView').then((m) => ({ default: m.PrimitivesAuditView }))
);
const ThesisReportView = lazy(() =>
  import('./components/ThesisReportView').then((m) => ({ default: m.ThesisReportView }))
);

const ViewSkeleton: React.FC = () => (
  <div className="mx-auto max-w-6xl space-y-5 px-4 py-9 sm:px-6" aria-busy="true">
    <div className="h-56 rounded-[24px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-6">
      <div className="h-5 w-40 rounded-[6px] bg-[var(--bg-mist)]" />
      <div className="mt-4 h-9 w-80 rounded-[8px] bg-[var(--bg-mist)]" />
      <div className="mt-4 h-16 w-full rounded-[10px] bg-[var(--bg-mist)]" />
    </div>
    <div className="h-72 rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)]" />
  </div>
);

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

const SEED_UNLOCK_LOG: SessionUnlockEvent[] = [
  {
    id: 'seed-1',
    questId: 'seed-crm',
    handle: '@midwest-builder',
    ticker: 'CRM',
    companyName: 'Salesforce, Inc.',
    trackLabel: 'Build code module',
    title: 'Brand-free B2B pipeline & integer-cents deal state machine',
    boostPct: 8
  },
  {
    id: 'seed-2',
    questId: 'seed-de',
    handle: '@county-ag-shop',
    ticker: 'DE',
    companyName: 'Deere & Company',
    trackLabel: 'Expired patent hunt',
    title: 'Expired 1997 RTK-GPS tractor pure-pursuit steering patent US6128574A',
    boostPct: 9
  },
  {
    id: 'seed-3',
    questId: 'seed-adp',
    handle: '@payroll-commons',
    ticker: 'ADP',
    companyName: 'Automatic Data Processing, Inc.',
    trackLabel: 'Build code module',
    title: 'IRS Publication 15-T federal paycheck tax table calculator',
    boostPct: 8
  },
  {
    id: 'seed-4',
    questId: 'seed-syy',
    handle: '@coop-coldchain',
    ticker: 'SYY',
    companyName: 'Sysco Corporation',
    trackLabel: 'Price local gear',
    title: '5-person regional 3-zone freezer depot & pallet jack equipment quote',
    boostPct: 8
  },
  {
    id: 'seed-5',
    questId: 'seed-mco',
    handle: '@open-filings',
    ticker: 'MCO',
    companyName: "Moody's Corporation",
    trackLabel: 'Match free tool',
    title: 'SEC EDGAR XBRL balance-sheet parser paired with QuantLib bond math',
    boostPct: 7
  }
];

function persistedToUnlockEvents(items: PersistedQuestSubmission[]): SessionUnlockEvent[] {
  const mapped: SessionUnlockEvent[] = items.map((item) => ({
    id: item.submissionId,
    questId: item.questId,
    handle: item.contributorHandle,
    ticker: item.ticker,
    companyName: item.companyName,
    trackLabel: QUEST_TRACKS[item.track]?.shortBadge || item.track,
    title: item.title,
    boostPct: item.boostPct,
    isUserSession: true
  }));
  return [...mapped, ...SEED_UNLOCK_LOG];
}

function persistedToBoostMap(items: PersistedQuestSubmission[]): Record<string, number> {
  const boosts: Record<string, number> = {};
  for (const item of items) {
    boosts[item.ticker] = (boosts[item.ticker] || 0) + item.boostPct;
  }
  return boosts;
}

export const App: React.FC = () => {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [route, setRoute] = useState<ActiveRoute>(() => parseHashRoute());
  const [entries, setEntries] = useState<SP500IndexEntry[]>(INITIAL_SP500);
  const [primitives, setPrimitives] = useState<CleanRoomPrimitive[]>([]);
  const [telemetry, setTelemetry] = useState<NetworkTelemetry>(INITIAL_TELEMETRY);
  const [activeCompany, setActiveCompany] = useState<CompanyTearDown | null>(() => {
    const initial = parseHashRoute();
    if (initial.view !== 'company') return null;
    if (LOADED_COMPANIES[initial.ticker]) return LOADED_COMPANIES[initial.ticker];
    const idxMatch = INITIAL_SP500.find((e) => e.ticker === initial.ticker);
    return idxMatch ? synthesizeCompanyFromIndexEntry(idxMatch) : null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');
  const [persistedQuests, setPersistedQuests] = useState<PersistedQuestSubmission[]>(() =>
    readLocalQuestSubmissions()
  );

  const completedQuestIds = useMemo(
    () => persistedQuests.map((q) => q.questId),
    [persistedQuests]
  );
  const boostsByTicker = useMemo(
    () => persistedToBoostMap(persistedQuests),
    [persistedQuests]
  );
  const recentUnlocks = useMemo(
    () => persistedToUnlockEvents(persistedQuests),
    [persistedQuests]
  );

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
      if (liveMode && list.length > 0) setEntries(list);
    });
    fetchTelemetry().then(setTelemetry);
    fetchPersistedQuests().then(setPersistedQuests);

    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/events');
      es.addEventListener('quests', (e) => {
        const remote = JSON.parse((e as MessageEvent).data) as PersistedQuestSubmission[];
        writeLocalQuestSubmissions(remote);
        setPersistedQuests(remote);
      });
      es.onerror = () => es?.close();
    } catch {
      es = null;
    }
    return () => es?.close();
  }, []);

  useEffect(() => {
    if (route.view === 'primitives') {
      let cancelled = false;
      loadBundledPrimitives().then((bundled) => {
        if (!cancelled) setPrimitives((prev) => (prev.length > 0 ? prev : bundled));
      });
      fetchPrimitives().then((fresh) => {
        if (!cancelled && fresh.length > 0) setPrimitives(fresh);
      });
      return () => {
        cancelled = true;
      };
    }
    if (route.view === 'company') {
      let cancelled = false;
      const idxEntry = entries.find((e) => e.ticker === route.ticker);
      if (LOADED_COMPANIES[route.ticker]) {
        setActiveCompany(LOADED_COMPANIES[route.ticker]);
      } else if (idxEntry) {
        setActiveCompany(synthesizeCompanyFromIndexEntry(idxEntry));
      }
      loadFlagshipCompany(route.ticker).then((bundled) => {
        if (!cancelled && bundled) setActiveCompany(bundled);
      });
      fetchCompanyTearDown(route.ticker, idxEntry)
        .then((remote) => {
          if (!cancelled) setActiveCompany(remote);
        })
        .catch(() => {
          if (!cancelled && !LOADED_COMPANIES[route.ticker] && !idxEntry) {
            setActiveCompany(null);
          }
        });
      return () => {
        cancelled = true;
      };
    }
  }, [route, entries]);

  const handleCompleteQuestPreview = (
    quest: ConcreteQuest,
    handle: string,
    refLink: string,
    summary: string
  ) => {
    if (completedQuestIds.includes(quest.id)) return;
    const optimistic: PersistedQuestSubmission = {
      submissionId: `local-${quest.id}`,
      questId: quest.id,
      ticker: quest.ticker,
      companyName: quest.companyName,
      track: quest.track,
      title: quest.title,
      contributorHandle: handle.trim() || '@edge-builder',
      referenceUri: refLink.trim() || 'https://github.com/postgres/postgres',
      brandFreeSummary: summary.trim(),
      boostPct: quest.boostPct,
      status: 'PREVIEW_LOCAL',
      createdAt: new Date().toISOString()
    };
    setPersistedQuests((prev) => [optimistic, ...prev.filter((x) => x.questId !== quest.id)]);

    savePersistedQuest({
      questId: optimistic.questId,
      ticker: optimistic.ticker,
      companyName: optimistic.companyName,
      track: optimistic.track,
      title: optimistic.title,
      contributorHandle: optimistic.contributorHandle,
      referenceUri: optimistic.referenceUri,
      brandFreeSummary: optimistic.brandFreeSummary,
      boostPct: optimistic.boostPct
    }).then((saved) => {
      setPersistedQuests((prev) => [saved, ...prev.filter((x) => x.questId !== saved.questId)]);
    });
  };

  const handleUndoQuestPreview = (quest: ConcreteQuest) => {
    if (!completedQuestIds.includes(quest.id)) return;
    setPersistedQuests((prev) => prev.filter((x) => x.questId !== quest.id));
    removePersistedQuest(quest.id);
  };

  const macroTotals = useMemo(() => {
    const totalMcapT = Number((entries.reduce((s, e) => s + e.marketCapBillions, 0) / 1000).toFixed(2));
    const totalRentT = Number((entries.reduce((s, e) => s + e.estimatedAnnualRentBillions, 0) / 1000).toFixed(2));
    let unlockedPieces = 0;
    let totalPieces = 0;
    let sumOpen = 0;
    for (const e of entries) {
      const p = computeCompanyPieces(e, boostsByTicker[e.ticker] || 0);
      unlockedPieces += p.unlockedPieces;
      totalPieces += p.totalPieces;
      sumOpen += p.alreadyOpenPct;
    }
    const avgOpenPct = entries.length > 0 ? Number((sumOpen / entries.length).toFixed(1)) : 42.1;
    return { totalMcapT, totalRentT, unlockedPieces, totalPieces, avgOpenPct };
  }, [entries, boostsByTicker]);

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--bg-mist)] text-[var(--ink-primary)]">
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
              Race to 100% ({entries.length})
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
              Free building blocks ({primitives.length || BUNDLED_PRIMITIVES_COUNT})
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
              The Open Edge creed
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden flex-col items-end text-right text-[11.5px] leading-tight tabular-nums xl:flex">
              <span className="font-semibold text-[var(--blue-deep)]">
                S&amp;P 500 is {macroTotals.avgOpenPct}% open
              </span>
              <span className="text-[var(--ink-muted)]">
                {macroTotals.unlockedPieces.toLocaleString()} of {macroTotals.totalPieces.toLocaleString()} pieces unlocked
              </span>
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

      <main className="flex-1">
        {route.view === 'atlas' && (
          <>
            <WikipediaGlobePortal
              entries={entries}
              searchQuery={searchQuery}
              selectedSector={selectedSector}
              verifiedCount={telemetry.quorumVerifiedArtifacts}
              boostsByTicker={boostsByTicker}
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

              <RaceTo100Board
                entries={entries}
                completedQuestIds={completedQuestIds}
                boostsByTicker={boostsByTicker}
                recentUnlocks={recentUnlocks}
                onCompleteQuestPreview={handleCompleteQuestPreview}
                onUndoQuestPreview={handleUndoQuestPreview}
                onSelectCompany={(ticker) => navigate({ view: 'company', ticker })}
              />

              <OpenCoreApplianceStrip />

              <Sp500AtlasTable
                entries={entries}
                searchQuery={searchQuery}
                selectedSector={selectedSector}
                boostsByTicker={boostsByTicker}
                onSelectCompany={(ticker) => navigate({ view: 'company', ticker })}
              />
            </div>
          </>
        )}

        {route.view === 'company' && activeCompany && (
          <CompanyDetailView
            company={activeCompany}
            entries={entries}
            completedQuestIds={completedQuestIds}
            boostsByTicker={boostsByTicker}
            onCompleteQuestPreview={handleCompleteQuestPreview}
            onUndoQuestPreview={handleUndoQuestPreview}
            onBack={() => navigate({ view: 'atlas' })}
            onSelectPrimitive={(slug) => navigate({ view: 'primitives', slug })}
          />
        )}

        {route.view === 'primitives' && (
          <Suspense fallback={<ViewSkeleton />}>
            <PrimitivesAuditView primitives={primitives} initialSlug={route.slug} />
          </Suspense>
        )}

        {route.view === 'thesis' && (
          <Suspense fallback={<ViewSkeleton />}>
            <ThesisReportView
              totalMarketCapT={macroTotals.totalMcapT || 54.38}
              totalAnnualRentT={macroTotals.totalRentT || 2.2}
              avgOpenPct={macroTotals.avgOpenPct || 42.1}
              unlockedPieces={macroTotals.unlockedPieces || 3019}
              totalPieces={macroTotals.totalPieces || 6691}
            />
          </Suspense>
        )}
      </main>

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
              <span>Submit a piece or copy the ledger on GitHub</span>
              <ExternalLink strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
