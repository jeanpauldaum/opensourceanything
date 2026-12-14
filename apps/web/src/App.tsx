import React, { useEffect, useMemo, useState } from 'react';
import type {
  CleanRoomPrimitive,
  CompanyTearDown,
  NetworkTelemetry,
  SP500IndexEntry
} from '@osa/shared';
import { Sun, Moon, ExternalLink } from 'lucide-react';
import {
  fetchCompanyTearDown,
  fetchPrimitives,
  fetchSp500Index,
  fetchTelemetry,
  synthesizeCompanyFromIndexEntry
} from './lib/api';
import {
  INITIAL_COMPANIES,
  INITIAL_PRIMITIVES,
  INITIAL_SP500,
  INITIAL_TELEMETRY
} from './lib/initial-ledger';
import {
  QUEST_TRACKS,
  computeCompanyPieces,
  type ConcreteQuest
} from './lib/completion-game';
import { WikipediaGlobePortal } from './components/WikipediaGlobePortal';
import { MovementManifestoSection } from './components/MovementManifestoSection';
import { RaceTo100Board, type SessionUnlockEvent } from './components/RaceTo100Board';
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

export const App: React.FC = () => {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [route, setRoute] = useState<ActiveRoute>(() => parseHashRoute());
  const [entries, setEntries] = useState<SP500IndexEntry[]>(INITIAL_SP500);
  const [primitives, setPrimitives] = useState<CleanRoomPrimitive[]>(INITIAL_PRIMITIVES);
  const [telemetry, setTelemetry] = useState<NetworkTelemetry>(INITIAL_TELEMETRY);
  const [activeCompany, setActiveCompany] = useState<CompanyTearDown | null>(() => {
    const initial = parseHashRoute();
    if (initial.view !== 'company') return null;
    if (INITIAL_COMPANIES[initial.ticker]) return INITIAL_COMPANIES[initial.ticker];
    const idxMatch = INITIAL_SP500.find((e) => e.ticker === initial.ticker);
    return idxMatch ? synthesizeCompanyFromIndexEntry(idxMatch) : null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');
  const [completedQuestIds, setCompletedQuestIds] = useState<string[]>([]);
  const [boostsByTicker, setBoostsByTicker] = useState<Record<string, number>>({});
  const [recentUnlocks, setRecentUnlocks] = useState<SessionUnlockEvent[]>(SEED_UNLOCK_LOG);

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
    fetchSp500Index().then(({ entries: list }) => setEntries(list));
    fetchPrimitives().then(setPrimitives);
    fetchTelemetry().then(setTelemetry);
  }, []);

  useEffect(() => {
    if (route.view === 'company') {
      const idxEntry = entries.find((e) => e.ticker === route.ticker);
      if (INITIAL_COMPANIES[route.ticker]) {
        setActiveCompany(INITIAL_COMPANIES[route.ticker]);
      } else if (idxEntry) {
        setActiveCompany(synthesizeCompanyFromIndexEntry(idxEntry));
      }
      fetchCompanyTearDown(route.ticker, idxEntry)
        .then(setActiveCompany)
        .catch(() => {
          if (!INITIAL_COMPANIES[route.ticker] && !idxEntry) setActiveCompany(null);
        });
    }
  }, [route, entries]);

  const handleCompleteQuestPreview = (
    quest: ConcreteQuest,
    handle: string,
    _refLink: string,
    _summary: string
  ) => {
    if (completedQuestIds.includes(quest.id)) return;
    setCompletedQuestIds((prev) => [...prev, quest.id]);
    setBoostsByTicker((prev) => ({
      ...prev,
      [quest.ticker]: (prev[quest.ticker] || 0) + quest.boostPct
    }));
    setRecentUnlocks((prev) => [
      {
        id: `session-${quest.id}`,
        questId: quest.id,
        handle: handle.trim() || '@edge-builder',
        ticker: quest.ticker,
        companyName: quest.companyName,
        trackLabel: QUEST_TRACKS[quest.track].shortBadge,
        title: quest.title,
        boostPct: quest.boostPct,
        isUserSession: true
      },
      ...prev
    ]);
  };

  const handleUndoQuestPreview = (quest: ConcreteQuest) => {
    if (!completedQuestIds.includes(quest.id)) return;
    setCompletedQuestIds((prev) => prev.filter((id) => id !== quest.id));
    setBoostsByTicker((prev) => {
      const nextVal = Math.max(0, (prev[quest.ticker] || 0) - quest.boostPct);
      const copy = { ...prev };
      if (nextVal === 0) delete copy[quest.ticker];
      else copy[quest.ticker] = nextVal;
      return copy;
    });
    setRecentUnlocks((prev) => prev.filter((item) => item.questId !== quest.id));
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
          <PrimitivesAuditView primitives={primitives} initialSlug={route.slug} />
        )}

        {route.view === 'thesis' && (
          <ThesisReportView
            totalMarketCapT={macroTotals.totalMcapT || 54.38}
            totalAnnualRentT={macroTotals.totalRentT || 2.2}
            avgOpenPct={macroTotals.avgOpenPct || 42.1}
            unlockedPieces={macroTotals.unlockedPieces || 3019}
            totalPieces={macroTotals.totalPieces || 6691}
          />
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
