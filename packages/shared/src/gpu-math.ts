export interface HardwareClusterProfile {
  id: string;
  label: string;
  shortLabel: string;
  nodeCount: number;
  wattsPerNode: number;
  relativeThroughputPerNode: number;
  description: string;
}

export const HARDWARE_PROFILES: HardwareClusterProfile[] = [
  {
    id: 'single-home-gpu',
    label: '1x Home GPU (RTX 4090 / Mac M4 Max)',
    shortLabel: '1x Home GPU',
    nodeCount: 1,
    wattsPerNode: 350,
    relativeThroughputPerNode: 1.0,
    description: 'Single enthusiast desktop or Apple Silicon workstation running 32B–70B quantized open-weight models locally.'
  },
  {
    id: 'local-guild-100',
    label: '100x Local Hobbyist GPUs',
    shortLabel: '100 Home GPUs',
    nodeCount: 100,
    wattsPerNode: 320,
    relativeThroughputPerNode: 0.92,
    description: 'A mid-size Discord or university club pooling idle overnight local inference via `npx osa contribute`.'
  },
  {
    id: 'community-1000',
    label: '1,000x Community GPUs (Folding@Home Scale)',
    shortLabel: '1,000 GPUs',
    nodeCount: 1000,
    wattsPerNode: 300,
    relativeThroughputPerNode: 0.88,
    description: 'Distributed civic compute swarm executing parallel clean-room specs, fuzz tests, and ROS2 simulations.'
  },
  {
    id: 'global-mesh-10000',
    label: '10,000x Global Open-Weight Mesh',
    shortLabel: '10,000 GPUs',
    nodeCount: 10000,
    wattsPerNode: 280,
    relativeThroughputPerNode: 0.85,
    description: 'Fraction of idle gaming/workstation GPUs globally—burning down entire S&P 500 software moats in a weekend.'
  }
];

export interface GpuEquivalenceResult {
  wallClockHours: number;
  wallClockDays: number;
  totalKwh: number;
  electricityCostUsd: number;
  rentToElectricityRatio: number;
}

export const US_AVG_KWH_USD = 0.16;

export function calculateGpuEquivalence(
  baseSingle4090Hours: number,
  annualIncumbentRentBillions: number,
  profile: HardwareClusterProfile
): GpuEquivalenceResult {
  const effectiveParallelSpeedup = profile.nodeCount * profile.relativeThroughputPerNode;
  const wallClockHours = Math.max(0.1, baseSingle4090Hours / effectiveParallelSpeedup);
  const wallClockDays = wallClockHours / 24;
  const totalKwh = (baseSingle4090Hours * profile.wattsPerNode) / 1000;
  const electricityCostUsd = Math.round(totalKwh * US_AVG_KWH_USD);
  const annualRentUsd = annualIncumbentRentBillions * 1_000_000_000;
  const rentToElectricityRatio = electricityCostUsd > 0 ? Math.round(annualRentUsd / electricityCostUsd) : 0;

  return {
    wallClockHours,
    wallClockDays,
    totalKwh: Math.round(totalKwh),
    electricityCostUsd,
    rentToElectricityRatio
  };
}

export interface GlobePillar {
  id: string;
  title: string;
  glyph: string;
  side: 'left' | 'right';
  slot: number;
  flagshipTicker?: string;
  sectorFilter?: string;
  tagline: string;
}

/**
 * 10 symmetric portal pillars flanking the Cyberpunk Wikipedia Puzzle Globe (5 left, 5 right)
 */
export const GLOBE_PILLARS: GlobePillar[] = [
  {
    id: 'enterprise-saas',
    title: 'Enterprise SaaS & CRM',
    glyph: 'SQL // CRUD',
    side: 'left',
    slot: 0,
    flagshipTicker: 'CRM',
    sectorFilter: 'Information Technology',
    tagline: 'Multi-tenant workflows & revenue graphs'
  },
  {
    id: 'payroll-tax-rails',
    title: 'Payroll & Compliance Rails',
    glyph: 'ACH // 15-T',
    side: 'left',
    slot: 1,
    flagshipTicker: 'ADP',
    sectorFilter: 'Industrials',
    tagline: 'Statutory tax engines & ledger settlement'
  },
  {
    id: 'ratings-data-moats',
    title: 'Credit, Data & Ratings',
    glyph: 'XBRL // DAG',
    side: 'left',
    slot: 2,
    flagshipTicker: 'MCO',
    sectorFilter: 'Financials',
    tagline: 'Open EDGAR risk models & public registries'
  },
  {
    id: 'healthcare-clearing',
    title: 'Healthcare Admin & EDI',
    glyph: 'FHIR // 837',
    side: 'left',
    slot: 3,
    sectorFilter: 'Health Care',
    tagline: 'Open claims adjudication & clinical routing'
  },
  {
    id: 'media-creative-tools',
    title: 'Creative & Comms Stacks',
    glyph: 'WASM // GPU',
    side: 'left',
    slot: 4,
    sectorFilter: 'Communication Services',
    tagline: 'Local rendering, codecs & federated networks'
  },
  {
    id: 'precision-ag-robotics',
    title: 'Precision Ag & Heavy Robotics',
    glyph: 'ROS2 // CAN',
    side: 'right',
    slot: 0,
    flagshipTicker: 'DE',
    sectorFilter: 'Industrials',
    tagline: 'Expired mechanical patents & open autonomy'
  },
  {
    id: 'cold-chain-logistics',
    title: 'Cold-Chain & Wholesale',
    glyph: 'VRP // WMS',
    side: 'right',
    slot: 1,
    flagshipTicker: 'SYY',
    sectorFilter: 'Consumer Staples',
    tagline: 'Regional depot automation & fleet routing'
  },
  {
    id: 'retail-fulfillment',
    title: 'Fulfillment & Micro-Depots',
    glyph: 'AMR // SLAM',
    side: 'right',
    slot: 2,
    sectorFilter: 'Consumer Discretionary',
    tagline: 'Off-the-shelf pallet AMRs & vision picking'
  },
  {
    id: 'materials-cnc-fab',
    title: 'Materials & Open CNC Fab',
    glyph: 'STEP // GCODE',
    side: 'right',
    slot: 3,
    sectorFilter: 'Materials',
    tagline: 'Public BOMs, kinematics & local micro-mills'
  },
  {
    id: 'energy-grid-control',
    title: 'Energy, Grid & Micro-Utilities',
    glyph: 'MODBUS // DER',
    side: 'right',
    slot: 4,
    sectorFilter: 'Utilities',
    tagline: 'Open inverter telemetry & load dispatch'
  }
];
