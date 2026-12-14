import type {
  CleanRoomPrimitive,
  CompanyTearDown,
  ComputeTask,
  NetworkTelemetry,
  SP500IndexEntry
} from '@osa/shared';

const STATIC_FALLBACK_TELEMETRY: NetworkTelemetry = {
  localOpenWeightGpuHours: 13.81,
  localOpenWeightTokens: 620200,
  localActiveNodes: 4,
  cloudApiGpuEqHours: 0.89,
  cloudApiTokens: 96400,
  cloudActiveNodes: 1,
  quorumVerifiedArtifacts: 10,
  provisionalArtifacts: 2,
  gitCommitsRecorded: 5,
  sp500MarketCapAnalyzedTrillions: 54.38,
  sp500RentExposedTrillions: 2.2,
  contributors: [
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
    }
  ],
  recentEvents: [
    {
      id: 'att-seed-5',
      timestamp: '2026-12-13T14:25:00Z',
      handle: '@homelab-vllm',
      computeClass: 'LOCAL_OPEN_WEIGHT',
      modelName: 'qwen2.5-coder:32b-awq',
      action: 'Verified multi-tenant B2B revenue state graph & forecast tests',
      target: 'b2b-revenue-state-graph',
      tier: 'QUORUM_VERIFIED'
    }
  ]
};

export async function fetchSp500Index(): Promise<{ entries: SP500IndexEntry[]; liveMode: boolean }> {
  try {
    const res = await fetch('/api/sp500');
    if (res.ok) {
      return { entries: (await res.json()) as SP500IndexEntry[], liveMode: true };
    }
  } catch {
    // Fall back to static Git ledger snapshot
  }
  const fallback = await fetch('/ledger/index/sp500.json');
  return { entries: (await fallback.json()) as SP500IndexEntry[], liveMode: false };
}

export async function fetchTelemetry(): Promise<NetworkTelemetry> {
  try {
    const res = await fetch('/api/telemetry');
    if (res.ok) return (await res.json()) as NetworkTelemetry;
  } catch {
    // Offline static fallback
  }
  return STATIC_FALLBACK_TELEMETRY;
}

export function synthesizeCompanyFromIndexEntry(entry: SP500IndexEntry): CompanyTearDown {
  const sticky = entry.lastMileStickiness;
  const sectorOssDefaults: Record<
    string,
    { name: string; license: string; repoUrl: string; coveragePct: number; role: string }[]
  > = {
    'Information Technology': [
      {
        name: 'PostgreSQL + Linux',
        license: 'PostgreSQL / GPL-2.0',
        repoUrl: 'https://github.com/postgres/postgres',
        coveragePct: 38,
        role: 'Transactional records, JSONB custom fields & row-level security'
      },
      {
        name: 'Keycloak + OpenTelemetry',
        license: 'Apache-2.0',
        repoUrl: 'https://github.com/keycloak/keycloak',
        coveragePct: 22,
        role: 'Single sign-on identity, role permissions & system logs'
      }
    ],
    'Communication Services': [
      {
        name: 'FFmpeg + Opus + HLS/DASH',
        license: 'LGPL / BSD-3',
        repoUrl: 'https://github.com/FFmpeg/FFmpeg',
        coveragePct: 36,
        role: 'Audio/video transcoding, adaptive streaming & open codecs'
      },
      {
        name: 'Navidrome / Jellyfin Open Media Stack',
        license: 'GPL-3.0',
        repoUrl: 'https://github.com/jellyfin/jellyfin',
        coveragePct: 24,
        role: 'Self-hosted media library, playlists & multi-device playback'
      }
    ],
    Financials: [
      {
        name: 'TigerBeetle + QuantLib',
        license: 'Apache-2.0 / BSD-3',
        repoUrl: 'https://github.com/tigerbeetle/tigerbeetle',
        coveragePct: 36,
        role: 'Double-entry settlement ledger & quantitative risk math'
      },
      {
        name: 'Moov ACH / ISO-20022',
        license: 'Apache-2.0',
        repoUrl: 'https://github.com/moov-io/ach',
        coveragePct: 20,
        role: 'Direct bank ACH clearing & payment batch formatting'
      }
    ],
    Industrials: [
      {
        name: 'ROS2 + Nav2 + FreeCAD',
        license: 'Apache-2.0 / LGPL-2.0',
        repoUrl: 'https://github.com/ros2/ros2',
        coveragePct: 34,
        role: 'Open robotics navigation, 3D STEP part CAD & shop automation'
      }
    ]
  };

  const ossList = sectorOssDefaults[entry.sector] ?? [
    {
      name: 'Odoo / ERPNext Open Core',
      license: 'LGPL / GPL',
      repoUrl: 'https://github.com/odoo/odoo',
      coveragePct: Math.min(42, entry.moatSplit.alreadyOpenPct),
      role: 'Inventory, accounting, purchasing & daily operations'
    },
    {
      name: 'Google OR-Tools',
      license: 'Apache-2.0',
      repoUrl: 'https://github.com/google/or-tools',
      coveragePct: 16,
      role: 'Route planning, shift scheduling & resource optimization'
    }
  ];

  return {
    ...entry,
    lastUpdated: '2026-12-14T21:12:00Z',
    edgar10kUrl: `https://www.sec.gov/edgar/browse/?CIK=${entry.cik}`,
    executiveXRay: `${entry.legalName} (${entry.ticker}) operates in ${entry.subIndustry} with $${entry.annualRevenueBillions}B in annual sales and a ${entry.operatingMarginPct}% profit margin. While ${entry.moatSplit.alreadyOpenPct}% of its technical software workflows already exist in permissive open source, its last-mile wall is ${sticky ? `${sticky.barrierHeadline.toLowerCase()} (${sticky.stickinessScore}/100 stickiness)` : 'workflow switching friction'}, yielding a True 100% Unlock Score of ${sticky ? sticky.trueUnlockScore : entry.moatSplit.alreadyOpenPct}/100.`,
    rentExtractionMechanism: sticky
      ? `${sticky.barrierHeadline} (${sticky.stickinessScore}/100 lock) protecting an estimated $${entry.estimatedAnnualRentBillions}B/yr markup pool.`
      : `Estimated $${entry.estimatedAnnualRentBillions}B/yr incumbent margin power across ${entry.subIndustry}.`,
    residualMoatAnalysis: sticky
      ? sticky.erosionMechanism
      : `${entry.moatSplit.hardAtomsAndPatentsPct}% residual physical capex, regulatory charter, or active patents.`,
    capabilities: [
      {
        id: `${entry.ticker.toLowerCase()}-open-foundation`,
        title: `${entry.subIndustry} Software & Operations Stack`,
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: entry.moatSplit.alreadyOpenPct + entry.moatSplit.cleanRoomGapPct,
        alreadyOpenPct: entry.moatSplit.alreadyOpenPct,
        cleanRoomGapPct: entry.moatSplit.cleanRoomGapPct,
        existingOss: ossList,
        gpuHoursRequired: 0,
        gpuHoursCompleted: 0,
        description: `Commodity software, storage, and workflow infrastructure underlying ${entry.legalName}'s daily product delivery.`,
        verificationTier: entry.verificationTier
      },
      {
        id: `${entry.ticker.toLowerCase()}-last-mile-wall`,
        title: sticky ? `Last-Mile Barrier: ${sticky.barrierHeadline}` : 'Last-Mile Switching & Regulatory Layer',
        layer: entry.isPhysicalHeavy ? 'PHYSICAL_AUTOMATION' : 'REGULATORY_RESIDUAL',
        incumbentRevenueSharePct: Math.max(10, entry.moatSplit.hardAtomsAndPatentsPct),
        alreadyOpenPct: Math.max(5, 100 - (sticky?.stickinessScore ?? 50)),
        cleanRoomGapPct: Math.min(95, sticky?.stickinessScore ?? 50),
        existingOss: [],
        gpuHoursRequired: 0,
        gpuHoursCompleted: 0,
        description: sticky
          ? sticky.erosionMechanism
          : 'Non-code switching friction, physical assets, or statutory licensing guarding the final slice.',
        verificationTier: entry.verificationTier
      }
    ],
    supplyChain: [],
    patents: [],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: `SEC EDGAR Form 10-K Filings (CIK ${entry.cik})`,
        url: `https://www.sec.gov/edgar/browse/?CIK=${entry.cik}`
      }
    ]
  };
}

export async function fetchCompanyTearDown(
  ticker: string,
  indexFallback?: SP500IndexEntry
): Promise<CompanyTearDown> {
  const upper = ticker.toUpperCase();
  try {
    const res = await fetch(`/api/companies/${encodeURIComponent(upper)}`);
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) return (await res.json()) as CompanyTearDown;
    }
  } catch {
    // Static fallback
  }
  try {
    const staticRes = await fetch(`/ledger/companies/${encodeURIComponent(upper)}.json`);
    if (staticRes.ok) {
      const ct = staticRes.headers.get('content-type') || '';
      if (ct.includes('application/json')) return (await staticRes.json()) as CompanyTearDown;
    }
  } catch {
    // Synthesize client-side
  }
  if (!indexFallback) {
    throw new Error(`Ticker ${upper} not found.`);
  }
  return synthesizeCompanyFromIndexEntry(indexFallback);
}

export async function fetchPrimitives(): Promise<CleanRoomPrimitive[]> {
  try {
    const res = await fetch('/api/primitives');
    if (res.ok) return (await res.json()) as CleanRoomPrimitive[];
  } catch {
    // Static fallback
  }
  const slugs = [
    'b2b-revenue-state-graph',
    'statutory-payroll-withholding-engine',
    'xbrl-credit-hazard-scorer',
    'cold-chain-vrp-depot-orchestrator',
    'isobus-gnss-autosteer-controller'
  ];
  const results = await Promise.all(
    slugs.map(async (s) => {
      const r = await fetch(`/ledger/primitives/${s}.json`);
      return (await r.json()) as CleanRoomPrimitive;
    })
  );
  return results;
}

export async function fetchOpenTasks(ticker?: string): Promise<ComputeTask[]> {
  try {
    const q = ticker ? `?ticker=${encodeURIComponent(ticker)}` : '';
    const res = await fetch(`/api/tasks${q}`);
    if (res.ok) return (await res.json()) as ComputeTask[];
  } catch {
    // Static seed fallback
  }
  try {
    const r = await fetch('/ledger/tasks/seed-tasks.json');
    if (r.ok) {
      const all = (await r.json()) as ComputeTask[];
      return ticker ? all.filter((t) => t.ticker?.toUpperCase() === ticker.toUpperCase()) : all;
    }
  } catch {
    // ignore
  }
  return [];
}
