import React, { useMemo, useState } from 'react';
import type { SP500IndexEntry } from '@osa/shared';
import { Check, Copy, ExternalLink } from 'lucide-react';
import {
  FEATURED_QUESTS,
  QUEST_TRACKS,
  buildGithubQuestSubmissionUrl,
  computeCompanyPieces,
  sortEntriesByOpenRank,
  validateContributionDraft,
  type ConcreteQuest,
  type QuestTrack
} from '../lib/completion-game';
import { cn } from '../lib/utils';

export interface SessionUnlockEvent {
  id: string;
  questId: string;
  handle: string;
  ticker: string;
  companyName: string;
  trackLabel: string;
  title: string;
  boostPct: number;
  isUserSession?: boolean;
}

interface RaceTo100BoardProps {
  entries: SP500IndexEntry[];
  completedQuestIds: string[];
  boostsByTicker: Record<string, number>;
  recentUnlocks: SessionUnlockEvent[];
  onCompleteQuestPreview: (quest: ConcreteQuest, handle: string, refLink: string, summary: string) => void;
  onUndoQuestPreview: (quest: ConcreteQuest) => void;
  onSelectCompany: (ticker: string) => void;
}

const TRACK_FILTER_ORDER: ('ALL' | QuestTrack)[] = [
  'ALL',
  'FREE_TOOL',
  'CODE_MODULE',
  'EXPIRED_PATENT',
  'LOCAL_GEAR'
];

export const RaceTo100Board: React.FC<RaceTo100BoardProps> = ({
  entries,
  completedQuestIds,
  boostsByTicker,
  recentUnlocks,
  onCompleteQuestPreview,
  onUndoQuestPreview,
  onSelectCompany
}) => {
  const [selectedTrack, setSelectedTrack] = useState<'ALL' | QuestTrack>('ALL');
  const [activeQuestId, setActiveQuestId] = useState<string>(FEATURED_QUESTS[0].id);
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [handleInput, setHandleInput] = useState<string>('@edge-builder');
  const [refInput, setRefInput] = useState<string>('');
  const [summaryInput, setSummaryInput] = useState<string>('');

  const globalScore = useMemo(() => {
    let unlockedPieces = 0;
    let totalPieces = 0;
    let sumAlreadyOpen = 0;
    let sumSoftwareLeft = 0;
    let sumHardwareLeft = 0;

    for (const e of entries) {
      const p = computeCompanyPieces(e, boostsByTicker[e.ticker] || 0);
      unlockedPieces += p.unlockedPieces;
      totalPieces += p.totalPieces;
      sumAlreadyOpen += p.alreadyOpenPct;
      sumSoftwareLeft += p.softwareToBuildPct;
      sumHardwareLeft += p.physicalAndPatentsPct;
    }

    const divisor = Math.max(1, entries.length);
    const avgOpenPct = Number((sumAlreadyOpen / divisor).toFixed(1));
    const avgSoftwarePct = Number((sumSoftwareLeft / divisor).toFixed(1));
    const avgHardwarePct = Number(Math.max(0, 100 - avgOpenPct - avgSoftwarePct).toFixed(1));

    return {
      unlockedPieces,
      totalPieces,
      remainingPieces: Math.max(0, totalPieces - unlockedPieces),
      avgOpenPct,
      avgSoftwarePct,
      avgHardwarePct
    };
  }, [entries, boostsByTicker]);

  const topClimbers = useMemo(() => {
    return sortEntriesByOpenRank(entries, boostsByTicker).slice(0, 6);
  }, [entries, boostsByTicker]);

  const visibleQuests = useMemo(() => {
    if (selectedTrack === 'ALL') return FEATURED_QUESTS;
    return FEATURED_QUESTS.filter((q) => q.track === selectedTrack);
  }, [selectedTrack]);

  const activeQuest = useMemo(() => {
    return (
      visibleQuests.find((q) => q.id === activeQuestId) ||
      visibleQuests[0] ||
      FEATURED_QUESTS[0]
    );
  }, [visibleQuests, activeQuestId]);

  const activeCompanyEntry = useMemo(
    () => entries.find((e) => e.ticker === activeQuest.ticker),
    [entries, activeQuest]
  );

  const currentCompanyOpenPct = activeCompanyEntry
    ? Math.min(100, activeCompanyEntry.moatSplit.alreadyOpenPct + (boostsByTicker[activeQuest.ticker] || 0))
    : 60;

  const activeCompleted = completedQuestIds.includes(activeQuest.id);
  const projectedOpenPct = activeCompleted
    ? currentCompanyOpenPct
    : Math.min(100, currentCompanyOpenPct + activeQuest.boostPct);

  const draftCheck = validateContributionDraft(
    refInput || activeQuest.deliverable,
    summaryInput,
    activeQuest.ticker
  );

  const copyPrompt = (quest: ConcreteQuest) => {
    navigator.clipboard.writeText(quest.agentPrompt);
    setCopiedPromptId(quest.id);
    setTimeout(() => setCopiedPromptId(null), 1800);
  };

  return (
    <section
      id="race-to-100"
      className="rounded-[20px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-5 text-[var(--ink-primary)] sm:p-7"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line-divider)] pb-5 lg:flex-row lg:items-end">
        <div>
          <h2 className="text-[23px] sm:text-[28px]">
            The S&amp;P 500 Race to 100% Open
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-[1.52] text-[var(--ink-body)]">
            Every company is broken into concrete, bite-sized pieces anyone can help unlock: matching an existing free tool, shipping one brand-free code module, spotting an expired 20-year patent, or pricing off-the-shelf local shop gear.
          </p>
        </div>

        <div className="shrink-0 rounded-[12px] border border-[var(--line-divider)] bg-[var(--bg-sky-soft)] px-4 py-2.5 text-left lg:text-right">
          <div className="text-[12px] font-medium text-[var(--ink-muted)]">
            Your unlocked pieces this session
          </div>
          <div className="text-[20px] font-semibold tabular-nums text-[var(--blue-deep)]">
            {completedQuestIds.length}{' '}
            {completedQuestIds.length === 1 ? 'piece unlocked' : 'pieces unlocked'}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-[14px] border border-[var(--line-divider)] subtle-band p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
            Overall progress across all 500 U.S. public companies: {globalScore.avgOpenPct}% of 100% open
          </h3>
          <span className="font-mono text-[12.5px] font-semibold tabular-nums text-[var(--blue-deep)]">
            {globalScore.unlockedPieces.toLocaleString()} / {globalScore.totalPieces.toLocaleString()} pieces open
          </span>
        </div>

        <p className="mt-1 text-[13.5px] text-[var(--ink-body)]">
          Across all 500 companies, {globalScore.avgOpenPct}% of workflows are already automated by free open-source tools today, leaving {globalScore.avgSoftwarePct}% in missing software modules and {globalScore.avgHardwarePct}% in local equipment and patent guides to reach 100%.
        </p>

        <div
          aria-hidden="true"
          className="mt-3.5 flex h-4 w-full overflow-hidden rounded-[7px] border border-[var(--line-divider)] bg-[var(--bg-surface)]"
        >
          <div
            style={{
              width: `${globalScore.avgOpenPct}%`,
              background: 'var(--bar-open-gradient)'
            }}
            className="transition-all duration-300 ease-out"
          />
          <div
            style={{
              width: `${globalScore.avgSoftwarePct}%`,
              background: 'var(--bar-build-gradient)'
            }}
            className="transition-all duration-300 ease-out"
          />
          <div
            style={{ width: `${globalScore.avgHardwarePct}%` }}
            className="bg-[var(--line-control)] opacity-35 transition-all duration-300 ease-out"
          />
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--line-divider)] text-[var(--ink-muted)]">
                <th className="py-1.5 pr-3 font-medium">Stage to 100%</th>
                <th className="py-1.5 px-3 font-medium">How the community unlocks it</th>
                <th className="py-1.5 pl-3 text-right font-medium">Share of S&amp;P 500</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-divider)] tabular-nums">
              <tr>
                <td className="py-1.5 pr-3 font-semibold text-[var(--blue-deep)]">
                  Already automated &amp; open
                </td>
                <td className="py-1.5 px-3 text-[var(--ink-body)]">
                  Free MIT/Apache-2.0 software and expired public-domain patents ready today
                </td>
                <td className="py-1.5 pl-3 text-right font-semibold text-[var(--blue-deep)]">
                  {globalScore.avgOpenPct}%
                </td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 font-semibold text-[var(--rose-deep)]">
                  Missing software modules
                </td>
                <td className="py-1.5 px-3 text-[var(--ink-body)]">
                  Link existing free tools or ship small brand-free code modules with tests
                </td>
                <td className="py-1.5 pl-3 text-right font-semibold text-[var(--rose-deep)]">
                  {globalScore.avgSoftwarePct}%
                </td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 font-semibold text-[var(--ink-primary)]">
                  Local gear &amp; patent guides
                </td>
                <td className="py-1.5 px-3 text-[var(--ink-body)]">
                  Log expired 20-year patents and price off-the-shelf equipment for 4–5 person crews
                </td>
                <td className="py-1.5 pl-3 text-right font-semibold text-[var(--ink-primary)]">
                  {globalScore.avgHardwarePct}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--line-divider)] pt-3.5">
          <span className="text-[12.5px] font-semibold text-[var(--ink-primary)]">
            Closest to 100% right now:
          </span>
          {topClimbers.map((c, idx) => {
            const pct = Math.min(100, c.moatSplit.alreadyOpenPct + (boostsByTicker[c.ticker] || 0));
            return (
              <button
                key={c.ticker}
                type="button"
                onClick={() => onSelectCompany(c.ticker)}
                className="min-h-9 inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-2.5 py-1 text-[12px] font-medium tabular-nums text-[var(--ink-primary)] transition duration-150 hover:bg-[var(--bg-elevated)]"
              >
                <span className="font-mono text-[11px] font-semibold text-[var(--blue-deep)]">
                  #{idx + 1}
                </span>
                <span>{c.ticker}</span>
                <span className="rounded-[5px] bg-[var(--bg-sky-soft)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--blue-deep)]">
                  {pct}%
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="text-[18px] font-semibold text-[var(--ink-primary)]">
              Pick a concrete piece to push a company closer to 100%
            </h3>
            <p className="mt-0.5 text-[13.5px] text-[var(--ink-body)]">
              Filter by what you know—no GPU cluster or computer-hour math required.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter open quests by how you want to contribute"
            className="inline-flex flex-wrap gap-1 self-start rounded-[14px] border border-[var(--line-divider)] bg-[var(--bg-mist)] p-1"
          >
            {TRACK_FILTER_ORDER.map((trackKey) => {
              const selected = selectedTrack === trackKey;
              const label =
                trackKey === 'ALL'
                  ? `All quests (${FEATURED_QUESTS.length})`
                  : QUEST_TRACKS[trackKey].shortBadge;
              return (
                <button
                  key={trackKey}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedTrack(trackKey)}
                  className={cn(
                    'min-h-11 rounded-[10px] px-3 text-[12.5px] font-medium transition duration-150',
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

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.08fr_1fr]">
          <div className="space-y-2.5" role="listbox" aria-label="Open company quests">
            {visibleQuests.map((q) => {
              const entry = entries.find((e) => e.ticker === q.ticker);
              const basePct = entry ? entry.moatSplit.alreadyOpenPct : 55;
              const nowPct = Math.min(100, basePct + (boostsByTicker[q.ticker] || 0));
              const done = completedQuestIds.includes(q.id);
              const selected = activeQuest.id === q.id;
              const meta = QUEST_TRACKS[q.track];

              return (
                <button
                  key={q.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => setActiveQuestId(q.id)}
                  className={cn(
                    'w-full rounded-[14px] border p-3.5 text-left transition duration-150',
                    selected
                      ? 'border-[var(--blue-action)] bg-[var(--bg-sky-soft)]'
                      : 'border-[var(--line-divider)] bg-[var(--bg-mist)] hover:border-[var(--line-control)]'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-[6px] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11.5px] font-semibold text-[var(--blue-deep)]">
                        {q.ticker}
                      </span>
                      <span className="text-[13px] font-semibold text-[var(--ink-primary)]">
                        {q.companyName}
                      </span>
                      <span className="rounded-[6px] bg-[var(--bg-rose-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--rose-deep)]">
                        {meta.shortBadge} ({meta.typicalTime})
                      </span>
                    </div>

                    <span
                      className={cn(
                        'rounded-[6px] px-2 py-0.5 font-mono text-[11.5px] font-semibold tabular-nums',
                        done
                          ? 'bg-[var(--blue-action)] text-white'
                          : 'bg-[var(--bg-surface)] text-[var(--blue-deep)]'
                      )}
                    >
                      {done ? `Unlocked (${nowPct}%)` : `${nowPct}% -> ${Math.min(100, nowPct + q.boostPct)}% (+${q.boostPct}%)`}
                    </span>
                  </div>

                  <div className="mt-2 text-[14px] font-medium leading-[1.35] text-[var(--ink-primary)]">
                    {q.title}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-[14px] border border-[var(--line-control)] bg-[var(--bg-mist)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-[6px] bg-[var(--bg-sky-soft)] px-2.5 py-1 text-[12px] font-semibold text-[var(--blue-deep)]">
                {QUEST_TRACKS[activeQuest.track].label}
              </span>
              <button
                type="button"
                onClick={() => onSelectCompany(activeQuest.ticker)}
                className="min-h-9 text-[12.5px] font-medium text-[var(--blue-deep)] underline-offset-4 hover:underline"
              >
                Open {activeQuest.companyName} blueprint
              </button>
            </div>

            <h4 className="mt-2.5 text-[17px] font-semibold leading-[1.25] text-[var(--ink-primary)]">
              {activeQuest.title}
            </h4>

            <div className="mt-3 rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-center justify-between text-[12.5px] font-medium tabular-nums">
                <span className="text-[var(--ink-body)]">
                  {activeQuest.companyName} completion bar
                </span>
                <span className="font-semibold text-[var(--blue-deep)]">
                  {activeCompleted
                    ? `${currentCompanyOpenPct}% / 100% (includes your +${activeQuest.boostPct}%)`
                    : `${currentCompanyOpenPct}% now -> ${projectedOpenPct}% after this piece`}
                </span>
              </div>
              <div
                aria-hidden="true"
                className="mt-2 flex h-3 w-full overflow-hidden rounded-[5px] border border-[var(--line-divider)] bg-[var(--bg-mist)]"
              >
                <div
                  style={{
                    width: `${currentCompanyOpenPct}%`,
                    background: 'var(--bar-open-gradient)'
                  }}
                  className="transition-all duration-300 ease-out"
                />
                {!activeCompleted && (
                  <div
                    style={{
                      width: `${Math.max(0, projectedOpenPct - currentCompanyOpenPct)}%`,
                      background: 'var(--bar-build-gradient)'
                    }}
                    className="transition-all duration-300 ease-out"
                  />
                )}
              </div>
              <p className="mt-2 text-[12.5px] leading-[1.45] text-[var(--ink-body)]">
                <strong className="font-semibold text-[var(--ink-primary)]">What to submit:</strong>{' '}
                {activeQuest.deliverable}
              </p>
              <p className="mt-1 text-[12px] text-[var(--ink-muted)]">
                <strong className="font-medium text-[var(--ink-primary)]">Done when:</strong>{' '}
                {activeQuest.acceptanceCheck}
              </p>
            </div>

            <div className="mt-3.5 rounded-[10px] border border-[var(--line-divider)] bg-[var(--bg-surface)] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-semibold text-[var(--ink-primary)]">
                  1. Optional starter prompt for your AI coding agent
                </span>
                <button
                  type="button"
                  onClick={() => copyPrompt(activeQuest)}
                  aria-label="Copy clean-room starter prompt"
                  className="min-h-11 inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-mist)] px-3 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  <span className="icon-swap-wrap" aria-hidden="true">
                    <Check
                      strokeWidth={1.75}
                      className={cn(
                        'icon-swap-item size-4 text-[var(--blue-deep)]',
                        copiedPromptId === activeQuest.id ? 'icon-swap-in' : 'icon-swap-out'
                      )}
                    />
                    <Copy
                      strokeWidth={1.75}
                      className={cn(
                        'icon-swap-item size-4 text-[var(--ink-body)]',
                        copiedPromptId !== activeQuest.id ? 'icon-swap-in' : 'icon-swap-out'
                      )}
                    />
                  </span>
                  <span>{copiedPromptId === activeQuest.id ? 'Copied prompt' : 'Copy prompt'}</span>
                </button>
              </div>
              <p className="mt-1.5 font-mono text-[11.5px] leading-[1.45] text-[var(--ink-body)]">
                {activeQuest.agentPrompt}
              </p>
            </div>

            <div className="mt-3.5 space-y-2.5">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[150px_1fr]">
                <div>
                  <label
                    htmlFor="quest-handle-input"
                    className="mb-1 block text-[12px] font-medium text-[var(--ink-primary)]"
                  >
                    Your builder handle
                  </label>
                  <input
                    id="quest-handle-input"
                    type="text"
                    value={handleInput}
                    onChange={(e) => setHandleInput(e.target.value)}
                    className="min-h-11 w-full rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="quest-ref-input"
                    className="mb-1 block text-[12px] font-medium text-[var(--ink-primary)]"
                  >
                    Open repo link, expired patent #, or parts quote
                  </label>
                  <input
                    id="quest-ref-input"
                    type="text"
                    value={refInput}
                    onChange={(e) => setRefInput(e.target.value)}
                    placeholder="e.g. https://github.com/org/open-module or US6128574A"
                    className="min-h-11 w-full rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="quest-summary-input"
                  className="mb-1 block text-[12px] font-medium text-[var(--ink-primary)]"
                >
                  Plain-English note (keep brand-free)
                </label>
                <input
                  id="quest-summary-input"
                  type="text"
                  value={summaryInput}
                  onChange={(e) => setSummaryInput(e.target.value)}
                  placeholder="Optional note on tests passed or off-the-shelf supplier price"
                  className="min-h-11 w-full rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-3 text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                />
              </div>

              <div
                className={cn(
                  'rounded-[8px] px-3 py-2 text-[12px] font-medium',
                  draftCheck.ok
                    ? 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                    : 'bg-[var(--bg-rose-soft)] text-[var(--rose-deep)]'
                )}
              >
                {draftCheck.reason}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {!activeCompleted ? (
                  <button
                    type="button"
                    disabled={!draftCheck.ok}
                    onClick={() =>
                      onCompleteQuestPreview(activeQuest, handleInput, refInput, summaryInput)
                    }
                    className="min-h-11 rounded-[10px] bg-[var(--blue-action)] px-4 text-[13px] font-medium text-white transition duration-150 hover:opacity-95 disabled:opacity-45"
                  >
                    Test +{activeQuest.boostPct}% unlock on leaderboard
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onUndoQuestPreview(activeQuest)}
                    className="min-h-11 rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
                  >
                    Undo +{activeQuest.boostPct}% preview
                  </button>
                )}

                <a
                  href={buildGithubQuestSubmissionUrl(
                    activeQuest,
                    handleInput,
                    refInput,
                    summaryInput
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-11 inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium text-[var(--blue-deep)] transition duration-150 hover:bg-[var(--bg-elevated)]"
                >
                  <span>Submit piece on GitHub</span>
                  <ExternalLink strokeWidth={1.75} className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-[var(--line-divider)] pt-5">
        <h3 className="text-[16px] font-semibold text-[var(--ink-primary)]">
          Recent pieces unlocked toward 100%
        </h3>
        <div className="mt-2.5 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--line-divider)] text-[var(--ink-muted)]">
                <th className="py-2 pr-3 font-medium">Builder</th>
                <th className="py-2 px-3 font-medium">Contribution type</th>
                <th className="py-2 px-3 font-medium">Company &amp; piece unlocked</th>
                <th className="py-2 px-3 text-right font-medium">Progress boost</th>
                <th className="py-2 pl-3 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-divider)] tabular-nums">
              {recentUnlocks.slice(0, 6).map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-3 font-semibold text-[var(--ink-primary)]">
                    {item.handle}
                  </td>
                  <td className="py-2.5 px-3 text-[var(--ink-body)]">{item.trackLabel}</td>
                  <td className="py-2.5 px-3">
                    <span className="mr-2 rounded-[5px] bg-[var(--bg-sky-soft)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--blue-deep)]">
                      {item.ticker}
                    </span>
                    <span className="text-[var(--ink-primary)]">{item.title}</span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-semibold text-[var(--blue-deep)]">
                    +{item.boostPct}%
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <span
                      className={cn(
                        'inline-block rounded-[6px] px-2 py-0.5 text-[11.5px] font-medium',
                        item.isUserSession
                          ? 'bg-[var(--blue-action)] text-white'
                          : 'bg-[var(--bg-sky-soft)] text-[var(--blue-deep)]'
                      )}
                    >
                      {item.isUserSession ? 'Unlocked in your session' : 'Verified in Git ledger'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
