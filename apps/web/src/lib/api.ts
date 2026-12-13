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

export async function fetchCompanyTearDown(
  ticker: string,
  indexFallback?: SP500IndexEntry
): Promise<CompanyTearDown> {
  const upper = ticker.toUpperCase();
  try {
    const res = await fetch(`/api/companies/${encodeURIComponent(upper)}`);
    if (res.ok) return (await res.json()) as CompanyTearDown;
  } catch {
    // Try static flagship JSON
  }
  try {
    const staticRes = await fetch(`/ledger/companies/${encodeURIComponent(upper)}.json`);
    if (staticRes.ok) return (await staticRes.json()) as CompanyTearDown;
  } catch {
    // Synthesize client-side from index entry
  }
  if (!indexFallback) {
    throw new Error(`Ticker ${upper} not found.`);
  }
  return {
    ...indexFallback,
    lastUpdated: new Date().toISOString(),
    edgar10kUrl: `https://www.sec.gov/edgar/browse/?CIK=${indexFallback.cik}`,
    executiveXRay: `${indexFallback.legalName} (${indexFallback.ticker}) operates in ${indexFallback.subIndustry} with $${indexFallback.annualRevenueBillions}B annual revenue. ${indexFallback.moatSplit.alreadyOpenPct}% of capabilities already exist in permissive open source; ${indexFallback.moatSplit.cleanRoomGapPct}% is queued for clean-room decomposition (~${indexFallback.homeGpuHoursToReplicate.toLocaleString()} home GPU hours).`,
    rentExtractionMechanism: `Estimated $${indexFallback.estimatedAnnualRentBillions}B/yr incumbent margin power across ${indexFallback.subIndustry}.`,
    residualMoatAnalysis: `${indexFallback.moatSplit.hardAtomsAndPatentsPct}% hard residual physical capex, regulatory charter, or active patents.`,
    capabilities: [],
    supplyChain: [],
    patents: [],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: `SEC EDGAR CIK ${indexFallback.cik}`,
        url: `https://www.sec.gov/edgar/browse/?CIK=${indexFallback.cik}`
      }
    ]
  };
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
