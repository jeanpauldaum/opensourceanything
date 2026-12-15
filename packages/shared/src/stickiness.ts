import type {
  ErosionHorizon,
  LastMileStickiness,
  SP500IndexEntry,
  StickinessBarrierType
} from './types.js';

export const BARRIER_TYPE_LABELS: Record<
  StickinessBarrierType,
  { shortName: string; tone: 'sky' | 'neutral' | 'rose' }
> = {
  WORKFLOW_SWITCHING_FRICTION: { shortName: 'Paper moat (CSV & workflow habit)', tone: 'sky' },
  EXPIRED_PATENTS_LOCAL_FLEET: { shortName: 'Local crew & expired patents', tone: 'sky' },
  BRAND_HABIT_DISTRIBUTION: { shortName: 'Brand habit & shelf space', tone: 'neutral' },
  REGULATORY_CHARTER_GATE: { shortName: 'Government charter mandate', tone: 'neutral' },
  TWO_SIDED_NETWORK_DEFAULT: { shortName: 'Two-sided network crowd', tone: 'rose' },
  EXCLUSIVE_LICENSES_CATALOG: { shortName: 'Exclusive catalog / venue deals', tone: 'rose' },
  CULTURAL_IP_CHARACTER_LOVE: { shortName: 'Beloved characters & IP love', tone: 'rose' },
  ACTIVE_PATENTS_EXTREME_PHYSICS: { shortName: 'Active 20-yr patents & fab physics', tone: 'rose' }
};

export const EROSION_HORIZON_LABELS: Record<ErosionHorizon, string> = {
  NOW_WITH_CODE_AND_IMPORT: 'Penetrable now with open code + data export',
  '1_3_YR_LOCAL_CREW_ROLLOUT': '1–3 yr rollout by 4–5 person local crews',
  '3_7_YR_BETTER_EXPERIENCE': '3–7 yr erosion via better open user experience',
  HARD_PATENT_OR_TREATY_WALL: 'Hard wall until patent expiry or charter reform'
};

export interface CompanyPieceProgress {
  alreadyOpenPct: number;
  softwareToBuildPct: number;
  physicalAndPatentsPct: number;
  stickinessScore: number;
  trueUnlockScore: number;
  barrierType: StickinessBarrierType;
  barrierHeadline: string;
  erosionMechanism: string;
  erosionHorizon: ErosionHorizon;
  isIpTrap: boolean;
  isPaperMoat: boolean;
  unlockedPieces: number;
  softwarePiecesLeft: number;
  hardwarePiecesLeft: number;
  totalPiecesLeft: number;
  totalPieces: number;
  tierLabel: string;
}

export function computeTrueUnlockScore(
  alreadyOpenPct: number,
  softwareToBuildPct: number,
  stickinessScore: number
): number {
  const rawTech = alreadyOpenPct + softwareToBuildPct * 0.85;
  const penalty = Math.pow(Math.max(0, Math.min(100, stickinessScore)) / 100, 1.15) * 0.88;
  return Math.max(8, Math.min(98, Math.round(rawTech * (1 - penalty))));
}

function fallbackStickiness(entry: Pick<SP500IndexEntry, 'moatSplit'>): LastMileStickiness {
  const stickinessScore = Math.min(90, Math.max(15, entry.moatSplit.hardAtomsAndPatentsPct * 2));
  return {
    barrierType: stickinessScore <= 30 ? 'WORKFLOW_SWITCHING_FRICTION' : 'EXPIRED_PATENTS_LOCAL_FLEET',
    stickinessScore,
    barrierHeadline: 'Workflow & switching friction',
    erosionMechanism: 'Open-source modules and data migration tools steadily lower switching friction.',
    erosionHorizon: 'NOW_WITH_CODE_AND_IMPORT',
    trueUnlockScore: computeTrueUnlockScore(
      entry.moatSplit.alreadyOpenPct,
      entry.moatSplit.cleanRoomGapPct,
      stickinessScore
    )
  };
}

export function computeCompanyPieces(
  entry: Pick<SP500IndexEntry, 'moatSplit' | 'lastMileStickiness'>,
  bonusPct = 0
): CompanyPieceProgress {
  const sticky = entry.lastMileStickiness ?? fallbackStickiness(entry);
  const clampedBonus = Math.max(0, bonusPct);
  const rawAlready = Math.min(100, entry.moatSplit.alreadyOpenPct + clampedBonus);
  const remaining = Math.max(0, 100 - rawAlready);
  const origRemaining = Math.max(
    1,
    entry.moatSplit.cleanRoomGapPct + entry.moatSplit.hardAtomsAndPatentsPct
  );
  const softwareShare = entry.moatSplit.cleanRoomGapPct / origRemaining;

  const softwareToBuildPct = Math.round(remaining * softwareShare);
  const physicalAndPatentsPct = Math.max(0, remaining - softwareToBuildPct);

  const effectiveStickiness = Math.max(5, sticky.stickinessScore - Math.round(clampedBonus * 0.6));
  const recomputed = computeTrueUnlockScore(rawAlready, softwareToBuildPct, effectiveStickiness);
  const trueUnlockScore =
    clampedBonus > 0 ? Math.max(sticky.trueUnlockScore, recomputed) : sticky.trueUnlockScore;

  const unlockedPieces = Math.max(1, Math.round(rawAlready / 7));
  const softwarePiecesLeft =
    softwareToBuildPct > 0 ? Math.max(1, Math.round(softwareToBuildPct / 7)) : 0;
  const hardwarePiecesLeft =
    physicalAndPatentsPct > 0 ? Math.max(1, Math.round(physicalAndPatentsPct / 9)) : 0;
  const totalPiecesLeft = remaining === 0 ? 0 : Math.max(1, softwarePiecesLeft + hardwarePiecesLeft);
  const totalPieces = unlockedPieces + totalPiecesLeft;

  const isIpTrap = rawAlready >= 42 && effectiveStickiness >= 74;
  const isPaperMoat = effectiveStickiness <= 28 && trueUnlockScore >= 68;

  const tierLabel =
    trueUnlockScore >= 74
      ? 'Paper moat (wide open)'
      : trueUnlockScore >= 55
        ? 'Unlockable locally'
        : isIpTrap
          ? 'High code, sticky IP wall'
          : effectiveStickiness >= 80
            ? 'Hard IP / physics fortress'
            : 'Regulated / network gate';

  return {
    alreadyOpenPct: rawAlready,
    softwareToBuildPct,
    physicalAndPatentsPct,
    stickinessScore: effectiveStickiness,
    trueUnlockScore,
    barrierType: sticky.barrierType,
    barrierHeadline: sticky.barrierHeadline,
    erosionMechanism: sticky.erosionMechanism,
    erosionHorizon: sticky.erosionHorizon,
    isIpTrap,
    isPaperMoat,
    unlockedPieces,
    softwarePiecesLeft,
    hardwarePiecesLeft,
    totalPiecesLeft,
    totalPieces,
    tierLabel
  };
}

export function sortEntriesByUnlockScore(
  entries: SP500IndexEntry[],
  boostsByTicker: Record<string, number> = {}
): SP500IndexEntry[] {
  return [...entries].sort((a, b) => {
    const pa = computeCompanyPieces(a, boostsByTicker[a.ticker] || 0);
    const pb = computeCompanyPieces(b, boostsByTicker[b.ticker] || 0);
    if (pb.trueUnlockScore !== pa.trueUnlockScore) return pb.trueUnlockScore - pa.trueUnlockScore;
    if (pa.stickinessScore !== pb.stickinessScore) return pa.stickinessScore - pb.stickinessScore;
    if (a.flagship !== b.flagship) return a.flagship ? -1 : 1;
    return b.marketCapBillions - a.marketCapBillions;
  });
}
