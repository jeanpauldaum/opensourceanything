import type {
  CleanRoomPrimitive,
  CompanyTearDown,
  EdgeCommercialOffer,
  ErosionHorizon,
  GicsSector,
  NetworkTelemetry,
  SP500IndexEntry,
  StickinessBarrierType,
  VerificationTier
} from '@osa/shared';

import compactRaw from './sp500-compact.generated.json';

interface CompactSp500Payload {
  dict: string[];
  offers: (EdgeCommercialOffer | null)[];
  rows: [
    string,
    string,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    string
  ][];
}

function buildStandardThesis(
  subIndustry: string,
  mcap: number,
  openPct: number,
  gapPct: number,
  gpuHours: number
): string {
  return `${subIndustry} incumbent ($${mcap}B market cap). ${openPct}% replaceable by permissive open-source stacks today; ${gapPct}% open clean-room software & automation blueprint gap (~${gpuHours.toLocaleString('en-US')} local GPU hrs).`;
}

function hydrateCompactSp500(payload: CompactSp500Payload): SP500IndexEntry[] {
  const { dict, offers, rows } = payload;
  return rows.map((r) => {
    const subIndustry = dict[r[4]];
    const offer = offers[r[19]];
    return {
      ticker: r[0],
      legalName: r[1],
      cik: String(r[2]).padStart(10, '0'),
      sector: dict[r[3]] as GicsSector,
      subIndustry,
      globePillarId: dict[r[5]],
      marketCapBillions: r[6],
      annualRevenueBillions: r[7],
      operatingMarginPct: r[8],
      estimatedAnnualRentBillions: r[9],
      moatSplit: {
        alreadyOpenPct: r[10],
        cleanRoomGapPct: r[11],
        hardAtomsAndPatentsPct: r[12]
      },
      lastMileStickiness: {
        barrierType: dict[r[13]] as StickinessBarrierType,
        stickinessScore: r[14],
        barrierHeadline: dict[r[15]],
        erosionMechanism: dict[r[16]],
        erosionHorizon: dict[r[17]] as ErosionHorizon,
        trueUnlockScore: r[18]
      },
      ...(offer ? { commercialOffer: offer } : {}),
      homeGpuHoursToReplicate: r[20],
      electricityCostUsd: r[21],
      isPhysicalHeavy: Boolean(r[22] & 1),
      flagship: Boolean(r[22] & 2),
      verificationTier: dict[r[23]] as VerificationTier,
      summaryThesis: r[24] || buildStandardThesis(subIndustry, r[6], r[10], r[11], r[20])
    };
  });
}

export const INITIAL_SP500: SP500IndexEntry[] = hydrateCompactSp500(
  compactRaw as unknown as CompactSp500Payload
);

export const LOADED_COMPANIES: Record<string, CompanyTearDown> = {};

const FLAGSHIP_LOADERS: Record<string, () => Promise<{ default: unknown }>> = {
  INTU: () => import('../../public/ledger/companies/INTU.json'),
  PAYX: () => import('../../public/ledger/companies/PAYX.json'),
  CRM: () => import('../../public/ledger/companies/CRM.json'),
  ADP: () => import('../../public/ledger/companies/ADP.json'),
  MCO: () => import('../../public/ledger/companies/MCO.json'),
  SYY: () => import('../../public/ledger/companies/SYY.json'),
  DE: () => import('../../public/ledger/companies/DE.json'),
  WMT: () => import('../../public/ledger/companies/WMT.json')
};

export async function loadFlagshipCompany(ticker: string): Promise<CompanyTearDown | null> {
  const upper = ticker.toUpperCase();
  if (LOADED_COMPANIES[upper]) return LOADED_COMPANIES[upper];
  const loader = FLAGSHIP_LOADERS[upper];
  if (!loader) return null;
  const mod = await loader();
  const parsed = mod.default as CompanyTearDown;
  LOADED_COMPANIES[upper] = parsed;
  return parsed;
}

export const BUNDLED_PRIMITIVES_COUNT = 5;

let cachedPrimitives: CleanRoomPrimitive[] | null = null;

export async function loadBundledPrimitives(): Promise<CleanRoomPrimitive[]> {
  if (cachedPrimitives) return cachedPrimitives;
  const mods = await Promise.all([
    import('../../public/ledger/primitives/b2b-revenue-state-graph.json'),
    import('../../public/ledger/primitives/statutory-payroll-withholding-engine.json'),
    import('../../public/ledger/primitives/xbrl-credit-hazard-scorer.json'),
    import('../../public/ledger/primitives/cold-chain-vrp-depot-orchestrator.json'),
    import('../../public/ledger/primitives/isobus-gnss-autosteer-controller.json')
  ]);
  cachedPrimitives = mods.map((m) => m.default as unknown as CleanRoomPrimitive);
  return cachedPrimitives;
}

export const INITIAL_TELEMETRY: NetworkTelemetry = {
  localOpenWeightGpuHours: 14.01,
  localOpenWeightTokens: 702700,
  localActiveNodes: 7,
  cloudApiGpuEqHours: 0.93,
  cloudApiTokens: 112900,
  cloudActiveNodes: 2,
  quorumVerifiedArtifacts: 13,
  provisionalArtifacts: 2,
  gitCommitsRecorded: 7,
  sp500MarketCapAnalyzedTrillions: 54.38,
  sp500RentExposedTrillions: 2.2,
  contributors: [
    {
      nodeId: 'node-785e69f6b830',
      handle: '@jp-rtx4090-local',
      computeClass: 'LOCAL_OPEN_WEIGHT',
      primaryModel: 'qwen2.5-coder:32b-q4_K_M',
      tasksVerified: 2,
      tokensDonated: 38500,
      gpuHoursDonated: 0.12,
      lastSeen: '2026-12-13T21:12:10Z'
    },
    {
      nodeId: 'node-9f81c4a011b2',
      handle: '@midwest-rtx4090',
      computeClass: 'LOCAL_OPEN_WEIGHT',
      primaryModel: 'qwen2.5-coder:32b-q4_K_M',
      tasksVerified: 3,
      tokensDonated: 184200,
      gpuHoursDonated: 4.11,
      lastSeen: '2026-12-13T11:20:00Z'
    },
    {
      nodeId: 'node-6a44d901c512',
      handle: '@homelab-vllm',
      computeClass: 'LOCAL_OPEN_WEIGHT',
      primaryModel: 'qwen2.5-coder:32b-awq',
      tasksVerified: 2,
      tokensDonated: 164500,
      gpuHoursDonated: 3.5,
      lastSeen: '2026-12-13T14:25:00Z'
    },
    {
      nodeId: 'node-4e20b7d19c04',
      handle: '@sovereign-m4max',
      computeClass: 'LOCAL_OPEN_WEIGHT',
      primaryModel: 'deepseek-r1-distill-qwen:32b',
      tasksVerified: 2,
      tokensDonated: 142600,
      gpuHoursDonated: 3.31,
      lastSeen: '2026-12-13T12:15:00Z'
    },
    {
      nodeId: 'node-37036dc25fc4',
      handle: '@civic-quorum-node2',
      computeClass: 'CLOUD_API',
      primaryModel: 'gemini-2.5-flash',
      tasksVerified: 2,
      tokensDonated: 38500,
      gpuHoursDonated: 0.1,
      lastSeen: '2026-12-13T21:12:12Z'
    },
    {
      nodeId: 'node-2a45daf232c6',
      handle: '@sovereign-m4-node3',
      computeClass: 'LOCAL_OPEN_WEIGHT',
      primaryModel: 'deepseek-r1-distill-qwen:32b',
      tasksVerified: 1,
      tokensDonated: 22000,
      gpuHoursDonated: 0.06,
      lastSeen: '2026-12-13T21:12:08Z'
    }
  ],
  recentEvents: [
    {
      id: 'att-3c0a8259e4d89f',
      timestamp: '2026-12-13T21:12:12Z',
      handle: '@civic-quorum-node2',
      computeClass: 'CLOUD_API',
      modelName: 'gemini-2.5-flash',
      action: 'Built & deterministically tested vendor-blind module for b2b-revenue-state-graph',
      target: 'b2b-revenue-state-graph',
      tier: 'QUORUM_VERIFIED'
    },
    {
      id: 'att-45405d8ada590f',
      timestamp: '2026-12-13T21:12:08Z',
      handle: '@sovereign-m4-node3',
      computeClass: 'LOCAL_OPEN_WEIGHT',
      modelName: 'deepseek-r1-distill-qwen:32b',
      action: 'Decomposed public SEC EDGAR / USPTO disclosures & verified clean-room capability split',
      target: 'CAT',
      tier: 'PROVISIONAL'
    },
    {
      id: 'att-1b9efd9b9cf5ec',
      timestamp: '2026-12-13T21:10:15Z',
      handle: '@civic-quorum-node2',
      computeClass: 'LOCAL_OPEN_WEIGHT',
      modelName: 'llama-3.3-70b-instruct',
      action: 'Quorum verified SEC EDGAR 10-K Moat & Supply-Chain Decomposition (CIK 0000104169)',
      target: 'WMT',
      tier: 'QUORUM_VERIFIED'
    },
    {
      id: 'att-752deb7e9a075f',
      timestamp: '2026-12-13T21:10:12Z',
      handle: '@jp-rtx4090-local',
      computeClass: 'LOCAL_OPEN_WEIGHT',
      modelName: 'qwen2.5-coder:32b-q4_K_M',
      action: 'Room A public SEC EDGAR 10-K filing decomposition & patent check',
      target: 'WMT',
      tier: 'QUORUM_VERIFIED'
    }
  ]
};
