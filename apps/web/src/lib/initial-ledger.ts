import type {
  CleanRoomPrimitive,
  CompanyTearDown,
  ComputeTask,
  NetworkTelemetry,
  SP500IndexEntry
} from '@osa/shared';

import sp500Raw from '../../public/ledger/index/sp500.json';
import intuRaw from '../../public/ledger/companies/INTU.json';
import payxRaw from '../../public/ledger/companies/PAYX.json';
import crmRaw from '../../public/ledger/companies/CRM.json';
import adpRaw from '../../public/ledger/companies/ADP.json';
import mcoRaw from '../../public/ledger/companies/MCO.json';
import syyRaw from '../../public/ledger/companies/SYY.json';
import deRaw from '../../public/ledger/companies/DE.json';

import primB2b from '../../public/ledger/primitives/b2b-revenue-state-graph.json';
import primPay from '../../public/ledger/primitives/statutory-payroll-withholding-engine.json';
import primXbrl from '../../public/ledger/primitives/xbrl-credit-hazard-scorer.json';
import primCold from '../../public/ledger/primitives/cold-chain-vrp-depot-orchestrator.json';
import primAg from '../../public/ledger/primitives/isobus-gnss-autosteer-controller.json';
import seedTasksRaw from '../../public/ledger/tasks/seed-tasks.json';

export const INITIAL_SP500 = sp500Raw as unknown as SP500IndexEntry[];

export const INITIAL_COMPANIES: Record<string, CompanyTearDown> = {
  INTU: intuRaw as unknown as CompanyTearDown,
  PAYX: payxRaw as unknown as CompanyTearDown,
  CRM: crmRaw as unknown as CompanyTearDown,
  ADP: adpRaw as unknown as CompanyTearDown,
  MCO: mcoRaw as unknown as CompanyTearDown,
  SYY: syyRaw as unknown as CompanyTearDown,
  DE: deRaw as unknown as CompanyTearDown
};

export const INITIAL_PRIMITIVES: CleanRoomPrimitive[] = [
  primB2b as unknown as CleanRoomPrimitive,
  primPay as unknown as CleanRoomPrimitive,
  primXbrl as unknown as CleanRoomPrimitive,
  primCold as unknown as CleanRoomPrimitive,
  primAg as unknown as CleanRoomPrimitive
];

export const INITIAL_TASKS: ComputeTask[] = (seedTasksRaw as unknown as ComputeTask[]).slice(0, 12);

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
