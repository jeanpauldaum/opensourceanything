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

const STICKINESS_PENALTY_LUT = new Float64Array(101);
for (let s = 0; s <= 100; s++) {
  STICKINESS_PENALTY_LUT[s] = Math.pow(s / 100, 1.15) * 0.88;
}

export function computeTrueUnlockScore(
  alreadyOpenPct: number,
  softwareToBuildPct: number,
  stickinessScore: number
): number {
  const rawTech = alreadyOpenPct + softwareToBuildPct * 0.85;
  const idx = stickinessScore <= 0 ? 0 : stickinessScore >= 100 ? 100 : Math.round(stickinessScore);
  const penalty = STICKINESS_PENALTY_LUT[idx];
  const scored = Math.round(rawTech * (1 - penalty));
  return scored < 8 ? 8 : scored > 98 ? 98 : scored;
}

function fallbackStickiness(entry: Pick<SP500IndexEntry, 'moatSplit'>): LastMileStickiness {
  const raw = entry.moatSplit.hardAtomsAndPatentsPct * 2;
  const stickinessScore = raw < 15 ? 15 : raw > 90 ? 90 : raw;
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
  const clampedBonus = bonusPct > 0 ? bonusPct : 0;
  const sumAlready = entry.moatSplit.alreadyOpenPct + clampedBonus;
  const rawAlready = sumAlready > 100 ? 100 : sumAlready;
  const remaining = 100 - rawAlready;
  const sumOrig = entry.moatSplit.cleanRoomGapPct + entry.moatSplit.hardAtomsAndPatentsPct;
  const origRemaining = sumOrig > 1 ? sumOrig : 1;
  const softwareShare = entry.moatSplit.cleanRoomGapPct / origRemaining;

  const softwareToBuildPct = Math.round(remaining * softwareShare);
  const diffPhys = remaining - softwareToBuildPct;
  const physicalAndPatentsPct = diffPhys > 0 ? diffPhys : 0;

  let effectiveStickiness = sticky.stickinessScore;
  let trueUnlockScore = sticky.trueUnlockScore;
  if (clampedBonus > 0) {
    const reduced = sticky.stickinessScore - Math.round(clampedBonus * 0.6);
    effectiveStickiness = reduced > 5 ? reduced : 5;
    const recomputed = computeTrueUnlockScore(rawAlready, softwareToBuildPct, effectiveStickiness);
    if (recomputed > trueUnlockScore) trueUnlockScore = recomputed;
  }

  const uRound = Math.round(rawAlready / 7);
  const unlockedPieces = uRound > 1 ? uRound : 1;
  const sRound = Math.round(softwareToBuildPct / 7);
  const softwarePiecesLeft = softwareToBuildPct > 0 ? (sRound > 1 ? sRound : 1) : 0;
  const hRound = Math.round(physicalAndPatentsPct / 9);
  const hardwarePiecesLeft = physicalAndPatentsPct > 0 ? (hRound > 1 ? hRound : 1) : 0;
  const sumLeft = softwarePiecesLeft + hardwarePiecesLeft;
  const totalPiecesLeft = remaining === 0 ? 0 : sumLeft > 1 ? sumLeft : 1;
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

let sortKeyScratch = new Float64Array(512);
let sortIdxScratch = new Int32Array(512);

function computeFastUnlockAndStickiness(
  entry: SP500IndexEntry,
  bonusPct: number
): { unlock: number; stickiness: number } {
  const sticky = entry.lastMileStickiness;
  if (sticky && bonusPct <= 0) {
    return { unlock: sticky.trueUnlockScore, stickiness: sticky.stickinessScore };
  }
  const p = computeCompanyPieces(entry, bonusPct);
  return { unlock: p.trueUnlockScore, stickiness: p.stickinessScore };
}

export function sortEntriesByUnlockScore(
  entries: SP500IndexEntry[],
  boostsByTicker: Record<string, number> = {}
): SP500IndexEntry[] {
  const n = entries.length;
  if (n <= 1) return entries.slice();

  if (sortKeyScratch.length < n) {
    sortKeyScratch = new Float64Array(n + 64);
    sortIdxScratch = new Int32Array(n + 64);
  }
  const keys = sortKeyScratch;
  const indices = sortIdxScratch.subarray(0, n);

  for (let i = 0; i < n; i++) {
    const e = entries[i];
    const bonus = boostsByTicker[e.ticker] || 0;
    const sticky = e.lastMileStickiness;
    let unlock: number;
    let stickiness: number;
    if (sticky && bonus <= 0) {
      unlock = sticky.trueUnlockScore;
      stickiness = sticky.stickinessScore;
    } else {
      const pair = computeFastUnlockAndStickiness(e, bonus);
      unlock = pair.unlock;
      stickiness = pair.stickiness;
    }
    keys[i] =
      ((unlock * 128 + (100 - stickiness)) * 2 + (e.flagship ? 1 : 0)) * 1048576 +
      Math.round(e.marketCapBillions * 100);
    indices[i] = i;
  }

  indices.sort((ia, ib) => keys[ib] - keys[ia]);

  const out = new Array<SP500IndexEntry>(n);
  for (let i = 0; i < n; i++) {
    out[i] = entries[indices[i]];
  }
  return out;
}
