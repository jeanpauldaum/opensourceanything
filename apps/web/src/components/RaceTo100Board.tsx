import React, { useMemo, useState } from 'react';
import type { SP500IndexEntry } from '@osa/shared';
import { Check, Copy, ExternalLink } from 'lucide-react';
import {
  FEATURED_QUESTS,
  QUEST_TRACKS,
  buildGithubQuestSubmissionUrl,
  computeCompanyPieces,
  sortEntriesByUnlockScore,
  validateContributionDraft,
  type ConcreteQuest,
  type QuestTrack
} from '../lib/completion-game';
import { submitEdgeIntake } from '../lib/api';
import { cn, formatUsd } from '../lib/utils';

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
  'DATA_ESCAPE',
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
  const [backedBounties, setBackedBounties] = useState<Record<string, number>>({});

  const backQuestBounty = async (quest: ConcreteQuest) => {
    setBackedBounties((prev) => ({ ...prev, [quest.id]: (prev[quest.id] || 0) + 500 }));
    await submitEdgeIntake({
      kind: 'BOUNTY_BACKING',
      ticker: quest.ticker,
      questId: quest.id,
      contactEmailOrHandle: handleInput.trim() || '@edge-builder',
      pledgeOrBudgetUsd: 500
    });
  };

  const moatBreakdown = useMemo(() => {
    let paperMoats = 0;
    let localCrewMoats = 0;
    let regulatedOrHabit = 0;
    let ipOrPhysicsFortresses = 0;
    let unlockedPieces = 0;
    let totalPieces = 0;

    for (const e of entries) {
      const p = computeCompanyPieces(e, boostsByTicker[e.ticker] || 0);
      unlockedPieces += p.unlockedPieces;
      totalPieces += p.totalPieces;
      if (p.stickinessScore <= 28) paperMoats++;
      else if (p.barrierType === 'EXPIRED_PATENTS_LOCAL_FLEET') localCrewMoats++;
      else if (p.stickinessScore >= 75) ipOrPhysicsFortresses++;
      else regulatedOrHabit++;
    }

    const total = Math.max(1, entries.length);
    return {
      paperMoats,
      localCrewMoats,
      regulatedOrHabit,
      ipOrPhysicsFortresses,
      paperPct: Math.round((paperMoats / total) * 100),
      localPct: Math.round((localCrewMoats / total) * 100),
      regPct: Math.round((regulatedOrHabit / total) * 100),
      fortressPct: Math.max(0, 100 - Math.round((paperMoats / total) * 100) - Math.round((localCrewMoats / total) * 100) - Math.round((regulatedOrHabit / total) * 100)),
      unlockedPieces,
      totalPieces
    };
  }, [entries, boostsByTicker]);

  const topPaperMoats = useMemo(() => {
    return sortEntriesByUnlockScore(entries, boostsByTicker).slice(0, 6);
  }, [entries, boostsByTicker]);

  const famousIpTraps = useMemo(() => {
    return ['SPOT', 'DIS', 'WBD', 'NFLX', 'V']
      .map((t) => entries.find((e) => e.ticker === t))
      .filter((e): e is SP500IndexEntry => Boolean(e));
  }, [entries]);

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

  const activePieces = activeCompanyEntry
    ? computeCompanyPieces(activeCompanyEntry, boostsByTicker[activeQuest.ticker] || 0)
    : null;

  const currentUnlockScore = activePieces ? activePieces.trueUnlockScore : 78;
  const activeCompleted = completedQuestIds.includes(activeQuest.id);
  const projectedPieces =
    activeCompanyEntry && !activeCompleted
      ? computeCompanyPieces(
          activeCompanyEntry,
          (boostsByTicker[activeQuest.ticker] || 0) + activeQuest.boostPct
        )
      : activePieces;
  const projectedUnlockScore = projectedPieces ? projectedPieces.trueUnlockScore : currentUnlockScore;

  const draftCheck = useMemo(
    () =>
      validateContributionDraft(
        refInput || activeQuest.deliverable,
        summaryInput,
        activeQuest.ticker,
        activeQuest.companyName
      ),
    [refInput, summaryInput, activeQuest.deliverable, activeQuest.ticker, activeQuest.companyName]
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
            The S&amp;P 500 Race to 100% Open—Adjusted for Last-Mile IP Stickiness
          </h2>
          <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[var(--ink-body)]">
            Being 65% open in software means nothing if the last 35% is an impenetrable music-label contract or a beloved 95-year character universe. We score every company by multiplying its open software by how penetrable its remaining wall actually is—putting true <strong className="font-semibold text-[var(--ink-primary)]">Paper Moats</strong> at #1.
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
            Why 70% code-open is a trap unless the last 30% is penetrable
          </h3>
          <span className="font-mono text-[12.5px] font-semibold tabular-nums text-[var(--blue-deep)]">
            {moatBreakdown.paperMoats + moatBreakdown.localCrewMoats} of 500 companies penetrable without IP deals
          </span>
        </div>

        <p className="mt-1 text-[13.5px] text-[var(--ink-body)]">
          Across the S&amp;P 500, {moatBreakdown.paperMoats} companies are pure Paper Moats held together by CSV and workflow switching habits, {moatBreakdown.localCrewMoats} are local equipment businesses with expired 20-year patents, {moatBreakdown.regulatedOrHabit} sit behind government charters or retail shelf habits, and {moatBreakdown.ipOrPhysicsFortresses} are guarded by exclusive catalog contracts, beloved characters, two-sided networks, or active 20-year physics patents.
        </p>

        <div
          aria-hidden="true"
          className="mt-3.5 flex h-4 w-full overflow-hidden rounded-[7px] border border-[var(--line-divider)] bg-[var(--bg-surface)]"
        >
          <div
            style={{ width: `${moatBreakdown.paperPct}%`, background: 'var(--bar-open-gradient)' }}
          />
          <div
            style={{ width: `${moatBreakdown.localPct}%` }}
            className="bg-[var(--sky-series)] opacity-75"
          />
          <div
            style={{ width: `${moatBreakdown.regPct}%` }}
            className="bg-[var(--lilac-mid)] opacity-65"
          />
          <div
            style={{ width: `${moatBreakdown.fortressPct}%`, background: 'var(--bar-build-gradient)' }}
          />
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[var(--line-divider)] text-[var(--ink-muted)]">
                <th className="py-1.5 pr-3 font-medium">Last-mile stickiness tier</th>
                <th className="py-1.5 px-3 font-medium">Examples &amp; how it erodes</th>
                <th className="py-1.5 pl-3 text-right font-medium">Companies</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-divider)] tabular-nums">
              <tr>
                <td className="py-1.5 pr-3 font-semibold text-[var(--blue-deep)]">
                  1. Paper moats (12–28/100 lock)
                </td>
                <td className="py-1.5 px-3 text-[var(--ink-body)]">
                  Intuit, Paychex, ADP, Tyler Tech, Workday, Salesforce — zero beloved IP; 1-click CSV export + free code hits 100%
                </td>
                <td className="py-1.5 pl-3 text-right font-semibold text-[var(--blue-deep)]">
                  {moatBreakdown.paperMoats} ({moatBreakdown.paperPct}%)
                </td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 font-semibold text-[var(--blue-deep)]">
                  2. Expired patents &amp; local gear (28–45/100)
                </td>
                <td className="py-1.5 px-3 text-[var(--ink-body)]">
                  Sysco, Fastenal, John Deere pre-2006 fleet — 4–5 person local crews unlock county by county
                </td>
                <td className="py-1.5 pl-3 text-right font-semibold text-[var(--blue-deep)]">
                  {moatBreakdown.localCrewMoats} ({moatBreakdown.localPct}%)
                </td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 font-semibold text-[var(--ink-primary)]">
                  3. Charters &amp; shelf habits (46–74/100)
                </td>
                <td className="py-1.5 px-3 text-[var(--ink-body)]">
                  Moody’s SEC bond stamp, utilities, consumer staples — code is easy, charters or shelf space guard the final mile
                </td>
                <td className="py-1.5 pl-3 text-right font-semibold text-[var(--ink-primary)]">
                  {moatBreakdown.regulatedOrHabit} ({moatBreakdown.regPct}%)
                </td>
              </tr>
              <tr>
                <td className="py-1.5 pr-3 font-semibold text-[var(--rose-deep)]">
                  4. IP deals, character love &amp; physics (75–95/100)
                </td>
                <td className="py-1.5 px-3 text-[var(--ink-body)]">
                  Spotify music deals, Disney characters, Visa network, Lilly drug patents — immune to code clones; erodes only via better open experiences or patent expiry
                </td>
                <td className="py-1.5 pl-3 text-right font-semibold text-[var(--rose-deep)]">
                  {moatBreakdown.ipOrPhysicsFortresses} ({moatBreakdown.fortressPct}%)
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[var(--line-divider)] pt-3.5 lg:grid-cols-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] font-semibold text-[var(--blue-deep)]">
              Top Paper Moats (#1 targets):
            </span>
            {topPaperMoats.map((c, idx) => {
              const p = computeCompanyPieces(c, boostsByTicker[c.ticker] || 0);
              return (
                <button
                  key={c.ticker}
                  type="button"
                  onClick={() => onSelectCompany(c.ticker)}
                  className="min-h-9 inline-flex items-center gap-1 rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  <span className="font-mono text-[11px] font-semibold text-[var(--blue-deep)]">
                    #{idx + 1} {c.ticker}
                  </span>
                  <span className="text-[var(--ink-muted)]">{p.trueUnlockScore}/100</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] font-semibold text-[var(--rose-deep)]">
              70% Open IP Traps (inspect why):
            </span>
            {famousIpTraps.map((c) => {
              const p = computeCompanyPieces(c, boostsByTicker[c.ticker] || 0);
              return (
                <button
                  key={c.ticker}
                  type="button"
                  onClick={() => onSelectCompany(c.ticker)}
                  className="min-h-9 inline-flex items-center gap-1 rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  <span className="font-mono text-[11px] font-semibold text-[var(--rose-deep)]">
                    {c.ticker}
                  </span>
                  <span className="text-[var(--ink-muted)]">
                    {p.alreadyOpenPct}% code, {p.stickinessScore} lock
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="text-[18px] font-semibold text-[var(--ink-primary)]">
              Pick a concrete piece on a low-stickiness target to push it toward 100%
            </h3>
            <p className="mt-0.5 text-[13.5px] text-[var(--ink-body)]">
              We focus community effort where open code, 1-click data exporters, expired patents, and local shop gear genuinely break the lock-in.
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
              const pNow = entry ? computeCompanyPieces(entry, boostsByTicker[q.ticker] || 0) : null;
              const pNext =
                entry && !completedQuestIds.includes(q.id)
                  ? computeCompanyPieces(entry, (boostsByTicker[q.ticker] || 0) + q.boostPct)
                  : pNow;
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
                      <span className="rounded-[6px] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--ink-primary)]">
                        {formatUsd(q.bountyPool.pledgedUsd + (backedBounties[q.id] || 0))} bounty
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
                      {done
                        ? `Unlocked (${pNow?.trueUnlockScore ?? 80}/100)`
                        : `Unlock ${pNow?.trueUnlockScore ?? 75} -> ${pNext?.trueUnlockScore ?? 82}`}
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
                  True 100% Unlock Score ({activePieces?.stickinessScore ?? 15}/100 IP stickiness)
                </span>
                <span className="font-semibold text-[var(--blue-deep)]">
                  {activeCompleted
                    ? `${currentUnlockScore} / 100`
                    : `${currentUnlockScore} -> ${projectedUnlockScore} / 100`}
                </span>
              </div>
              <div
                aria-hidden="true"
                className="mt-2 flex h-3 w-full overflow-hidden rounded-[5px] border border-[var(--line-divider)] bg-[var(--bg-mist)]"
              >
                <div
                  style={{
                    width: `${currentUnlockScore}%`,
                    background: 'var(--bar-open-gradient)'
                  }}
                  className="transition-all duration-300 ease-out"
                />
                {!activeCompleted && (
                  <div
                    style={{
                      width: `${Math.max(0, projectedUnlockScore - currentUnlockScore)}%`,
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
                <strong className="font-medium text-[var(--ink-primary)]">Why it breaks the moat:</strong>{' '}
                {activeQuest.acceptanceCheck}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line-divider)] pt-2.5 text-[12px]">
                <span className="font-medium tabular-nums text-[var(--ink-primary)]">
                  Escrowed bounty:{' '}
                  <strong className="font-semibold text-[var(--blue-deep)]">
                    {formatUsd(activeQuest.bountyPool.pledgedUsd + (backedBounties[activeQuest.id] || 0))}
                  </strong>{' '}
                  ({activeQuest.bountyPool.backerCount + (backedBounties[activeQuest.id] ? 1 : 0)} backers, {activeQuest.bountyPool.payoutLicense}, 10% verification fee)
                </span>
                <button
                  type="button"
                  onClick={() => backQuestBounty(activeQuest)}
                  className="min-h-9 rounded-[8px] border border-[var(--line-control)] bg-[var(--bg-mist)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
                >
                  {backedBounties[activeQuest.id] ? 'Pledged +$500 (add $500)' : 'Chip in +$500 to bounty'}
                </button>
              </div>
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
                    placeholder="e.g. https://github.com/org/open-importer or US6128574A"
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
                    Test unlock boost on leaderboard
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onUndoQuestPreview(activeQuest)}
                    className="min-h-11 rounded-[10px] border border-[var(--line-control)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]"
                  >
                    Undo preview boost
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
