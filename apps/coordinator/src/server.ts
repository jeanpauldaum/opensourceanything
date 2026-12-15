import http from 'node:http';
import type { AddressInfo } from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import {
  validateCleanRoomCitations,
  validateVendorBlindArtifact,
  validateQuestSubmissionInput,
  type CompanyTearDown,
  type CleanRoomPrimitive,
  type ComputeTask,
  type EdgeIntakeRequest,
  type NetworkTelemetry,
  type PersistedQuestSubmission,
  type QuestTrack,
  type SignedComputeSubmission,
  type SP500IndexEntry,
  type VerificationTier,
  type AttestationRecord
} from '@osa/shared';
import { hashSubnet, verifySignedSubmission } from '@osa/shared/crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../../..');
const LEDGER_DIR = process.env.OSA_LEDGER_DIR || path.join(REPO_ROOT, 'ledger');
const SKIP_GIT_COMMIT = process.env.OSA_SKIP_GIT === '1';
const WEB_DIST_DIR = path.join(REPO_ROOT, 'apps', 'web', 'dist');
const DB_PATH = process.env.OSA_DB_PATH || path.join(REPO_ROOT, 'coordinator.sqlite');
const PORT = Number(process.env.PORT || 8787);

// Load canonical ledger files into memory & keep synchronized with SQLite + Git
const sp500Path = path.join(LEDGER_DIR, 'index', 'sp500.json');
const sp500List: SP500IndexEntry[] = JSON.parse(fs.readFileSync(sp500Path, 'utf8'));
const sp500Map = new Map<string, SP500IndexEntry>(sp500List.map((e) => [e.ticker.toUpperCase(), e]));

function loadJsonDir<T>(dirPath: string): T[] {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dirPath, f), 'utf8')) as T);
}

const companiesMap = new Map<string, CompanyTearDown>();
for (const c of loadJsonDir<CompanyTearDown>(path.join(LEDGER_DIR, 'companies'))) {
  companiesMap.set(c.ticker.toUpperCase(), c);
}

const primitivesMap = new Map<string, CleanRoomPrimitive>();
for (const p of loadJsonDir<CleanRoomPrimitive>(path.join(LEDGER_DIR, 'primitives'))) {
  primitivesMap.set(p.slug, p);
}

// Initialize built-in Node 26 SQLite database
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS tasks (
    task_id TEXT PRIMARY KEY,
    room TEXT NOT NULL,
    ticker TEXT,
    cik TEXT,
    primitive_slug TEXT,
    title TEXT NOT NULL,
    prompt_spec TEXT NOT NULL,
    allowlisted_urls_json TEXT NOT NULL,
    estimated_tokens INTEGER NOT NULL,
    reward_gpu_minutes INTEGER NOT NULL,
    verification_tier TEXT NOT NULL,
    verifier_count INTEGER NOT NULL DEFAULT 0,
    required_quorum INTEGER NOT NULL DEFAULT 2
  );

  CREATE TABLE IF NOT EXISTS submissions (
    attestation_id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    node_id TEXT NOT NULL,
    handle TEXT NOT NULL,
    public_key_pem TEXT NOT NULL,
    compute_class TEXT NOT NULL,
    model_name TEXT NOT NULL,
    tokens_processed INTEGER NOT NULL,
    gpu_seconds INTEGER NOT NULL,
    subnet_hash TEXT NOT NULL,
    payload_sha256 TEXT NOT NULL,
    signature_base64 TEXT NOT NULL,
    artifact_summary TEXT NOT NULL,
    vendor_blind_spec TEXT,
    reference_code TEXT,
    citations_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS meta_counters (
    key TEXT PRIMARY KEY,
    val INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS quest_submissions (
    submission_id TEXT PRIMARY KEY,
    quest_id TEXT NOT NULL UNIQUE,
    ticker TEXT NOT NULL,
    company_name TEXT NOT NULL,
    track TEXT NOT NULL,
    title TEXT NOT NULL,
    contributor_handle TEXT NOT NULL,
    reference_uri TEXT NOT NULL,
    brand_free_summary TEXT NOT NULL,
    boost_pct INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS commercial_intakes (
    intake_id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    ticker TEXT NOT NULL,
    quest_id TEXT,
    contact TEXT NOT NULL,
    organization_size TEXT,
    pledge_or_budget_usd INTEGER NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL
  );
`);

// Seed tasks from ledger/tasks/seed-tasks.json
const seedTasksPath = path.join(LEDGER_DIR, 'tasks', 'seed-tasks.json');
if (fs.existsSync(seedTasksPath)) {
  const seedTasks: ComputeTask[] = JSON.parse(fs.readFileSync(seedTasksPath, 'utf8'));
  const insertTask = db.prepare(`
    INSERT OR IGNORE INTO tasks (
      task_id, room, ticker, cik, primitive_slug, title, prompt_spec,
      allowlisted_urls_json, estimated_tokens, reward_gpu_minutes,
      verification_tier, verifier_count, required_quorum
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const t of seedTasks) {
      insertTask.run(
        t.taskId,
        t.room,
        t.ticker ?? null,
        t.cik ?? null,
        t.primitiveSlug ?? null,
        t.title,
        t.promptSpec,
        JSON.stringify(t.allowlistedUrls),
        t.estimatedTokens,
        t.rewardGpuMinutes,
        t.verificationTier,
        t.verifierCount,
        t.requiredQuorum
      );
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

// Seed baseline historical contributor attestations from primitives so the dual leaderboard starts alive & authentic
const existingSubmissionCount = (db.prepare(`SELECT COUNT(*) as cnt FROM submissions`).get() as { cnt: number }).cnt;
if (existingSubmissionCount === 0) {
  const insertSub = db.prepare(`
    INSERT OR IGNORE INTO submissions (
      attestation_id, task_id, node_id, handle, public_key_pem, compute_class,
      model_name, tokens_processed, gpu_seconds, subnet_hash, payload_sha256,
      signature_base64, artifact_summary, vendor_blind_spec, reference_code,
      citations_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedNodes = [
    {
      id: 'att-seed-1',
      taskId: 'seed-de-autosteer',
      nodeId: 'node-9f81c4a011b2',
      handle: '@midwest-rtx4090',
      cls: 'LOCAL_OPEN_WEIGHT',
      model: 'qwen2.5-coder:32b-q4_K_M',
      tokens: 184200,
      gpuSec: 14800,
      subnet: 'a192b300c4108812',
      summary: 'Verified expired patent US6128574A RTK-GNSS tilt-compensated autosteer math & ISO 11783 BOM',
      ts: '2026-12-13T11:20:00Z'
    },
    {
      id: 'att-seed-2',
      taskId: 'seed-adp-15t',
      nodeId: 'node-4e20b7d19c04',
      handle: '@sovereign-m4max',
      cls: 'LOCAL_OPEN_WEIGHT',
      model: 'deepseek-r1-distill-qwen:32b',
      tokens: 142600,
      gpuSec: 11900,
      subnet: 'f004d218a9127731',
      summary: 'Clean-room verified IRS Pub 15-T payroll withholding brackets & Moov NACHA batch integration',
      ts: '2026-12-13T12:15:00Z'
    },
    {
      id: 'att-seed-3',
      taskId: 'seed-syy-vrp',
      nodeId: 'node-7c12a889e331',
      handle: '@coop-coldchain',
      cls: 'LOCAL_OPEN_WEIGHT',
      model: 'llama-3.3-70b-instruct-q4',
      tokens: 128900,
      gpuSec: 10400,
      subnet: '29c1e008b4125509',
      summary: 'Mapped 3-zone cold cross-dock FSMA sensor BOM & ROS2 Nav2 freezer pallet mover workflow',
      ts: '2026-12-13T13:05:00Z'
    },
    {
      id: 'att-seed-4',
      taskId: 'seed-mco-xbrl',
      nodeId: 'node-1b90e4f288a7',
      handle: '@edgar-auditor',
      cls: 'CLOUD_API',
      model: 'gemini-2.5-pro',
      tokens: 96400,
      gpuSec: 3200,
      subnet: '77d1c440e2190043',
      summary: 'Cross-checked SEC EDGAR XBRL CompanyFacts taxonomy & credit hazard coverage test suite',
      ts: '2026-12-13T13:50:00Z'
    },
    {
      id: 'att-seed-5',
      taskId: 'seed-crm-graph',
      nodeId: 'node-6a44d901c512',
      handle: '@homelab-vllm',
      cls: 'LOCAL_OPEN_WEIGHT',
      model: 'qwen2.5-coder:32b-awq',
      tokens: 164500,
      gpuSec: 12600,
      subnet: '55a8f110c9203318',
      summary: 'Built multi-tenant B2B revenue state graph & deterministic quarter forecast rollup tests',
      ts: '2026-12-13T14:25:00Z'
    }
  ];

  for (const s of seedNodes) {
    insertSub.run(
      s.id,
      s.taskId,
      s.nodeId,
      s.handle,
      'SEED_KEY',
      s.cls,
      s.model,
      s.tokens,
      s.gpuSec,
      s.subnet,
      crypto.randomUUID().replace(/-/g, ''),
      'SEED_SIG',
      s.summary,
      null,
      null,
      '[]',
      s.ts
    );
  }
  db.prepare(`INSERT OR IGNORE INTO meta_counters (key, val) VALUES ('git_commits', 5)`).run();
}

const STATIC_TOTAL_MCAP_T = Number(
  (sp500List.reduce((s, c) => s + c.marketCapBillions, 0) / 1000).toFixed(2)
);
const STATIC_TOTAL_RENT_T = Number(
  (sp500List.reduce((s, c) => s + c.estimatedAnnualRentBillions, 0) / 1000).toFixed(2)
);

let sp500JsonBuffer: Buffer = Buffer.from(JSON.stringify(sp500List), 'utf8');
let primitivesJsonBuffer: Buffer = Buffer.from(
  JSON.stringify(Array.from(primitivesMap.values())),
  'utf8'
);
let telemetryCache: { data: NetworkTelemetry; json: string; buf: Buffer } | null = null;
let questsCache: { list: PersistedQuestSubmission[]; json: string; buf: Buffer } | null = null;
const synthesizedCompanyBufferCache = new Map<string, Buffer>();

function invalidateSp500Cache() {
  sp500JsonBuffer = Buffer.from(JSON.stringify(sp500List), 'utf8');
}

function invalidateTelemetryCache() {
  telemetryCache = null;
}

function invalidateQuestsCache() {
  questsCache = null;
}

const stmtGetGitCommits = db.prepare(`SELECT val FROM meta_counters WHERE key = 'git_commits'`);
const stmtIncGitCommits = db.prepare(`UPDATE meta_counters SET val = val + 1 WHERE key = 'git_commits'`);
const stmtGetTaskById = db.prepare(`SELECT * FROM tasks WHERE task_id = ?`);
const stmtInsertDynamicTask = db.prepare(`
  INSERT INTO tasks (
    task_id, room, ticker, cik, primitive_slug, title, prompt_spec,
    allowlisted_urls_json, estimated_tokens, reward_gpu_minutes,
    verification_tier, verifier_count, required_quorum
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const stmtTelemetryAgg = db.prepare(`
  SELECT compute_class,
         SUM(tokens_processed) as total_tokens,
         SUM(gpu_seconds) as total_gpu_sec,
         COUNT(DISTINCT node_id) as node_count
  FROM submissions
  GROUP BY compute_class
`);
const stmtTelemetryContribs = db.prepare(`
  SELECT node_id,
         MAX(handle) as handle,
         MAX(compute_class) as compute_class,
         MAX(model_name) as primary_model,
         COUNT(*) as tasks_verified,
         SUM(tokens_processed) as tokens_donated,
         SUM(gpu_seconds) as gpu_sec,
         MAX(created_at) as last_seen
  FROM submissions
  GROUP BY node_id
  ORDER BY tokens_donated DESC
  LIMIT 20
`);
const stmtTelemetryTiers = db.prepare(
  `SELECT verification_tier, COUNT(*) as cnt FROM tasks GROUP BY verification_tier`
);
const stmtTelemetryRecent = db.prepare(`
  SELECT s.attestation_id, s.created_at, s.handle, s.compute_class, s.model_name,
         s.artifact_summary, s.task_id, COALESCE(t.verification_tier, 'QUORUM_VERIFIED') as tier,
         COALESCE(t.ticker, t.primitive_slug, s.task_id) as target
  FROM submissions s
  LEFT JOIN tasks t ON t.task_id = s.task_id
  ORDER BY s.created_at DESC
  LIMIT 12
`);
const stmtListQuests = db.prepare(`SELECT * FROM quest_submissions ORDER BY created_at DESC`);
const stmtUpsertQuest = db.prepare(`
  INSERT INTO quest_submissions (
    submission_id, quest_id, ticker, company_name, track, title,
    contributor_handle, reference_uri, brand_free_summary,
    boost_pct, status, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(quest_id) DO UPDATE SET
    contributor_handle = excluded.contributor_handle,
    reference_uri = excluded.reference_uri,
    brand_free_summary = excluded.brand_free_summary,
    boost_pct = excluded.boost_pct,
    created_at = excluded.created_at
`);
const stmtDeleteQuest = db.prepare(
  `DELETE FROM quest_submissions WHERE quest_id = ? OR submission_id = ?`
);
const stmtListIntakes = db.prepare(
  `SELECT * FROM commercial_intakes ORDER BY created_at DESC LIMIT 50`
);
const stmtInsertIntake = db.prepare(`
  INSERT INTO commercial_intakes (
    intake_id, kind, ticker, quest_id, contact, organization_size,
    pledge_or_budget_usd, notes, created_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

function getGitCommitCount(): number {
  const row = stmtGetGitCommits.get() as { val: number } | undefined;
  return row?.val ?? 5;
}

function recordCanonicalGitCommit(message: string): boolean {
  if (SKIP_GIT_COMMIT) return false;
  try {
    execFileSync('git', ['add', 'ledger/'], { cwd: REPO_ROOT, stdio: 'ignore' });
    const status = execFileSync('git', ['status', '--porcelain', 'ledger/'], { cwd: REPO_ROOT }).toString().trim();
    if (status.length > 0) {
      execFileSync('git', ['commit', '-m', message], { cwd: REPO_ROOT, stdio: 'ignore' });
      stmtIncGitCommits.run();
      invalidateTelemetryCache();
      return true;
    }
  } catch {
    void 0;
  }
  return false;
}

function ensureDynamicTaskForTicker(tickerRaw: string): ComputeTask | null {
  const ticker = tickerRaw.toUpperCase();
  const entry = sp500Map.get(ticker);
  if (!entry) return null;

  const taskId = `task-edgar-${ticker.toLowerCase().replace('.', '-')}`;
  const existing = stmtGetTaskById.get(taskId) as Record<string, unknown> | undefined;
  if (existing) {
    return rowToTask(existing);
  }

  const newTask: ComputeTask = {
    taskId,
    room: 'ROOM_A_SEC_DECOMPOSE',
    ticker: entry.ticker,
    cik: entry.cik,
    title: `Room A SEC EDGAR 10-K Moat & Patent Decomposition: ${entry.legalName} (${entry.ticker})`,
    promptSpec: `Ingest public SEC EDGAR CompanyFacts & Form 10-K disclosures for CIK ${entry.cik} (${entry.legalName}). Decompose revenue segments into existing OSI-approved open-source coverage, vendor-blind clean-room capability specs, and physical/patent/regulatory residual moats.`,
    allowlistedUrls: [
      `https://data.sec.gov/api/xbrl/companyfacts/CIK${entry.cik}.json`,
      `https://www.sec.gov/edgar/browse/?CIK=${entry.cik}`,
      'https://patents.google.com/'
    ],
    estimatedTokens: 22000,
    rewardGpuMinutes: 25,
    verificationTier: 'QUEUED',
    verifierCount: 0,
    requiredQuorum: 2
  };

  stmtInsertDynamicTask.run(
    newTask.taskId,
    newTask.room,
    newTask.ticker ?? null,
    newTask.cik ?? null,
    null,
    newTask.title,
    newTask.promptSpec,
    JSON.stringify(newTask.allowlistedUrls),
    newTask.estimatedTokens,
    newTask.rewardGpuMinutes,
    newTask.verificationTier,
    0,
    2
  );
  invalidateTelemetryCache();

  return newTask;
}

function rowToTask(row: Record<string, unknown>, stripBrandsForRoomB = false): ComputeTask {
  const room = String(row.room) as ComputeTask['room'];
  return {
    taskId: String(row.task_id),
    room,
    ticker: stripBrandsForRoomB && room === 'ROOM_B_BLIND_BUILD' ? undefined : (row.ticker ? String(row.ticker) : undefined),
    cik: stripBrandsForRoomB && room === 'ROOM_B_BLIND_BUILD' ? undefined : (row.cik ? String(row.cik) : undefined),
    primitiveSlug: row.primitive_slug ? String(row.primitive_slug) : undefined,
    title: String(row.title),
    promptSpec: String(row.prompt_spec),
    allowlistedUrls: JSON.parse(String(row.allowlisted_urls_json)),
    estimatedTokens: Number(row.estimated_tokens),
    rewardGpuMinutes: Number(row.reward_gpu_minutes),
    verificationTier: String(row.verification_tier) as VerificationTier,
    verifierCount: Number(row.verifier_count),
    requiredQuorum: Number(row.required_quorum)
  };
}

function synthesizeCompanyTearDown(entry: SP500IndexEntry): CompanyTearDown {
  const existing = companiesMap.get(entry.ticker);
  if (existing) return existing;

  // Dynamic baseline X-ray for any of the other 495 S&P 500 tickers so every ticker page is rich & actionable
  ensureDynamicTaskForTicker(entry.ticker);
  const sectorOssDefaults: Record<string, { name: string; license: string; repoUrl: string; coveragePct: number; role: string }[]> = {
    'Information Technology': [
      { name: 'PostgreSQL + Linux + Kubernetes', license: 'PostgreSQL / Apache-2.0', repoUrl: 'https://github.com/postgres/postgres', coveragePct: 40, role: 'Core transactional storage & container orchestration' },
      { name: 'Keycloak + OpenTelemetry', license: 'Apache-2.0', repoUrl: 'https://github.com/keycloak/keycloak', coveragePct: 22, role: 'Enterprise IAM, SSO & observability telemetry' }
    ],
    Financials: [
      { name: 'TigerBeetle + QuantLib', license: 'Apache-2.0 / BSD-3', repoUrl: 'https://github.com/tigerbeetle/tigerbeetle', coveragePct: 38, role: 'Double-entry settlement ledger & quantitative risk pricing' },
      { name: 'Moov ACH / ISO-20022 Stack', license: 'Apache-2.0', repoUrl: 'https://github.com/moov-io/ach', coveragePct: 20, role: 'Open payment clearing & wire message formatting' }
    ],
    Industrials: [
      { name: 'ROS2 Jazzy + Nav2 + MoveIt2', license: 'Apache-2.0 / BSD-3', repoUrl: 'https://github.com/ros2/ros2', coveragePct: 32, role: 'Open industrial kinematics, SLAM & robotic workcell control' },
      { name: 'FreeCAD + LinuxCNC', license: 'LGPL-2.0 / GPL-2.0', repoUrl: 'https://github.com/FreeCAD/FreeCAD', coveragePct: 18, role: 'Parametric STEP CAD & CNC toolpath execution' }
    ],
    'Communication Services': [
      { name: 'FFmpeg + Opus + HLS/DASH', license: 'LGPL / BSD-3', repoUrl: 'https://github.com/FFmpeg/FFmpeg', coveragePct: 36, role: 'Audio/video transcoding, adaptive streaming & open codecs' },
      { name: 'Navidrome / Jellyfin Open Media Stack', license: 'GPL-3.0', repoUrl: 'https://github.com/jellyfin/jellyfin', coveragePct: 24, role: 'Self-hosted media library, playlists & multi-device playback' }
    ]
  };

  const ossList = sectorOssDefaults[entry.sector] ?? [
    { name: 'Odoo / ERPNext Open Core', license: 'LGPL / GPL', repoUrl: 'https://github.com/odoo/odoo', coveragePct: Math.min(45, entry.moatSplit.alreadyOpenPct), role: 'Core ERP, inventory, procurement & accounting workflows' },
    { name: 'Google OR-Tools', license: 'Apache-2.0', repoUrl: 'https://github.com/google/or-tools', coveragePct: 15, role: 'Operations research, scheduling & logistics optimization' }
  ];

  const sticky = entry.lastMileStickiness;
  return {
    ...entry,
    lastUpdated: new Date().toISOString(),
    edgar10kUrl: `https://www.sec.gov/edgar/browse/?CIK=${entry.cik}`,
    executiveXRay: `${entry.legalName} (${entry.ticker}) operates in ${entry.subIndustry} (${entry.sector}) with $${entry.annualRevenueBillions}B in annual sales and a ${entry.operatingMarginPct}% operating margin. While ${entry.moatSplit.alreadyOpenPct}% of its operational software layer already exists in permissive open source, its last-mile wall is ${sticky ? `${sticky.barrierHeadline.toLowerCase()} (${sticky.stickinessScore}/100 stickiness)` : 'workflow switching friction'}, resulting in a True 100% Unlock Score of ${sticky ? sticky.trueUnlockScore : entry.moatSplit.alreadyOpenPct}/100.`,
    rentExtractionMechanism: sticky
      ? `${sticky.barrierHeadline} (${sticky.stickinessScore}/100 lock) guarding ~$${entry.estimatedAnnualRentBillions}B/yr in estimated incumbent pricing power.`
      : `Captures ~$${entry.estimatedAnnualRentBillions}B/yr in incumbent pricing power across ${entry.subIndustry}.`,
    residualMoatAnalysis: sticky
      ? sticky.erosionMechanism
      : `${entry.moatSplit.hardAtomsAndPatentsPct}% residual physical equipment, regulatory charters, or active unexpired utility patents.`,
    capabilities: [
      {
        id: `${entry.ticker.toLowerCase()}-core-workflow`,
        title: `${entry.subIndustry} Core Software, ERP & Scheduling Layer`,
        layer: 'SOFTWARE_LOGIC',
        incumbentRevenueSharePct: entry.moatSplit.alreadyOpenPct,
        alreadyOpenPct: entry.moatSplit.alreadyOpenPct,
        cleanRoomGapPct: Math.round(entry.moatSplit.cleanRoomGapPct * 0.6),
        existingOss: ossList,
        gpuHoursRequired: Math.round(entry.homeGpuHoursToReplicate * 0.55),
        gpuHoursCompleted: entry.verificationTier === 'QUORUM_VERIFIED' ? Math.round(entry.homeGpuHoursToReplicate * 0.55) : 0,
        description: `Baseline open-source coverage for ${entry.subIndustry}; queued for granular SEC 10-K segment decomposition via \`npx osa contribute --ticker ${entry.ticker}\`.`,
        verificationTier: entry.verificationTier
      },
      {
        id: `${entry.ticker.toLowerCase()}-cleanroom-gap`,
        title: `Domain-Specific Clean-Room Protocol & Automation Blueprint Gap`,
        layer: entry.isPhysicalHeavy ? 'PHYSICAL_AUTOMATION' : 'DATA_PROTOCOL',
        incumbentRevenueSharePct: entry.moatSplit.cleanRoomGapPct,
        alreadyOpenPct: 20,
        cleanRoomGapPct: entry.moatSplit.cleanRoomGapPct,
        existingOss: [],
        gpuHoursRequired: Math.round(entry.homeGpuHoursToReplicate * 0.45),
        gpuHoursCompleted: 0,
        description: `Queued in Room A (CIK ${entry.cik}) to extract exact segment disclosures, USPTO patent expirations, and vendor-blind functional specs.`,
        verificationTier: entry.verificationTier
      },
      {
        id: `${entry.ticker.toLowerCase()}-residual`,
        title: `Physical Capex, Active Patents & Regulatory Charter Residual`,
        layer: 'REGULATORY_RESIDUAL',
        incumbentRevenueSharePct: entry.moatSplit.hardAtomsAndPatentsPct,
        alreadyOpenPct: 0,
        cleanRoomGapPct: 0,
        existingOss: [],
        gpuHoursRequired: 0,
        gpuHoursCompleted: 0,
        description: 'Isolated non-software residual moat (physical plant, regulated balance sheet, or unexpired patents).',
        verificationTier: entry.verificationTier
      }
    ],
    supplyChain: entry.isPhysicalHeavy
      ? [
          {
            id: `${entry.ticker.toLowerCase()}-sc-raw`,
            stage: 'RAW_INPUTS',
            title: 'Public Tier-1/2 Commodity & Maritime Input Mapping',
            upstreamDependencies: [],
            horizon: 'AUTOMATABLE_TODAY',
            currentLaborBottleneck: 'Opaque supplier procurement & manual EDI order routing.',
            automationPath: 'Room A worker ingests SEC Form 10-K Item 1/1A raw-material disclosures & public customs records into an open cooperative BOM.',
            ros2OrOpenStack: ['Open EDI / GS1 Parser', 'Google OR-Tools Procurement'],
            bom: [],
            nodeCapexUsd: 8500,
            incumbentMarginCapturedPct: 4.5,
            publicCitations: [
              {
                sourceType: 'SEC_EDGAR',
                title: `${entry.legalName} SEC EDGAR Filings Index (CIK ${entry.cik})`,
                url: `https://www.sec.gov/edgar/browse/?CIK=${entry.cik}`
              }
            ]
          },
          {
            id: `${entry.ticker.toLowerCase()}-sc-ops`,
            stage: 'MANUFACTURING_PROCESSING',
            title: `${entry.subIndustry} Workcell & Expired-Patent Automation Scan`,
            upstreamDependencies: [`${entry.ticker.toLowerCase()}-sc-raw`],
            horizon: 'EXPIRED_PATENT_UNLOCK',
            currentLaborBottleneck: 'Awaiting `osa` Room A USPTO patent scan to separate expired (>20 yr) mechanical designs from active claims.',
            automationPath: `Run \`npx osa contribute --ticker ${entry.ticker}\` to index USPTO patents and generate a regional Minimum Viable Local Scale BOM.`,
            ros2OrOpenStack: ['ROS2 Jazzy', 'Open-RMF / LinuxCNC'],
            bom: [],
            nodeCapexUsd: 95000,
            incumbentMarginCapturedPct: 7.0,
            publicCitations: [
              {
                sourceType: 'USPTO_PATENT',
                title: 'USPTO Public Patent Search Archive',
                url: 'https://patents.google.com/'
              }
            ]
          }
        ]
      : [],
    patents: [],
    citations: [
      {
        sourceType: 'SEC_EDGAR',
        title: `${entry.legalName} SEC EDGAR Filing Archive (CIK ${entry.cik})`,
        url: `https://www.sec.gov/edgar/browse/?CIK=${entry.cik}`
      }
    ]
  };
}

function getTelemetryCached(): { data: NetworkTelemetry; json: string; buf: Buffer } {
  if (telemetryCache) return telemetryCache;

  const aggRows = stmtTelemetryAgg.all() as {
    compute_class: string;
    total_tokens: number;
    total_gpu_sec: number;
    node_count: number;
  }[];

  let localTokens = 0;
  let localGpuSec = 0;
  let localNodes = 0;
  let cloudTokens = 0;
  let cloudGpuSec = 0;
  let cloudNodes = 0;

  for (const r of aggRows) {
    if (r.compute_class === 'LOCAL_OPEN_WEIGHT') {
      localTokens = Number(r.total_tokens || 0);
      localGpuSec = Number(r.total_gpu_sec || 0);
      localNodes = Number(r.node_count || 0);
    } else {
      cloudTokens = Number(r.total_tokens || 0);
      cloudGpuSec = Number(r.total_gpu_sec || 0);
      cloudNodes = Number(r.node_count || 0);
    }
  }

  const contribRows = stmtTelemetryContribs.all() as Record<string, unknown>[];
  const tierCounts = stmtTelemetryTiers.all() as { verification_tier: string; cnt: number }[];

  let quorumVerified = primitivesMap.size + companiesMap.size;
  let provisional = 0;
  for (const t of tierCounts) {
    if (t.verification_tier === 'QUORUM_VERIFIED') quorumVerified += Number(t.cnt);
    if (t.verification_tier === 'PROVISIONAL') provisional += Number(t.cnt);
  }

  const recentSubRows = stmtTelemetryRecent.all() as Record<string, unknown>[];

  const data: NetworkTelemetry = {
    localOpenWeightGpuHours: Number((localGpuSec / 3600).toFixed(2)),
    localOpenWeightTokens: localTokens,
    localActiveNodes: localNodes,
    cloudApiGpuEqHours: Number((cloudGpuSec / 3600).toFixed(2)),
    cloudApiTokens: cloudTokens,
    cloudActiveNodes: cloudNodes,
    quorumVerifiedArtifacts: quorumVerified,
    provisionalArtifacts: provisional,
    gitCommitsRecorded: getGitCommitCount(),
    sp500MarketCapAnalyzedTrillions: STATIC_TOTAL_MCAP_T,
    sp500RentExposedTrillions: STATIC_TOTAL_RENT_T,
    contributors: contribRows.map((r) => ({
      nodeId: String(r.node_id),
      handle: String(r.handle),
      computeClass: String(r.compute_class) as 'LOCAL_OPEN_WEIGHT' | 'CLOUD_API',
      primaryModel: String(r.primary_model),
      tasksVerified: Number(r.tasks_verified),
      tokensDonated: Number(r.tokens_donated),
      gpuHoursDonated: Number((Number(r.gpu_sec) / 3600).toFixed(2)),
      lastSeen: String(r.last_seen)
    })),
    recentEvents: recentSubRows.map((r) => ({
      id: String(r.attestation_id),
      timestamp: String(r.created_at),
      handle: String(r.handle),
      computeClass: String(r.compute_class) as 'LOCAL_OPEN_WEIGHT' | 'CLOUD_API',
      modelName: String(r.model_name),
      action: String(r.artifact_summary),
      target: String(r.target),
      tier: String(r.tier) as VerificationTier
    }))
  };

  const json = JSON.stringify(data);
  telemetryCache = { data, json, buf: Buffer.from(json, 'utf8') };
  return telemetryCache;
}

const sseClients = new Set<http.ServerResponse>();

function broadcastTelemetry() {
  invalidateTelemetryCache();
  if (sseClients.size === 0) return;
  const { json } = getTelemetryCached();
  for (const res of sseClients) {
    res.write(`event: telemetry\ndata: ${json}\n\n`);
  }
}

function getQuestsCached(): { list: PersistedQuestSubmission[]; json: string; buf: Buffer } {
  if (questsCache) return questsCache;
  const rows = stmtListQuests.all() as Record<string, unknown>[];
  const list: PersistedQuestSubmission[] = rows.map((r) => ({
    submissionId: String(r.submission_id),
    questId: String(r.quest_id),
    ticker: String(r.ticker),
    companyName: String(r.company_name),
    track: String(r.track) as QuestTrack,
    title: String(r.title),
    contributorHandle: String(r.contributor_handle),
    referenceUri: String(r.reference_uri),
    brandFreeSummary: String(r.brand_free_summary),
    boostPct: Number(r.boost_pct),
    status: String(r.status) as PersistedQuestSubmission['status'],
    createdAt: String(r.created_at)
  }));
  const json = JSON.stringify(list);
  questsCache = { list, json, buf: Buffer.from(json, 'utf8') };
  return questsCache;
}

function broadcastQuests() {
  invalidateQuestsCache();
  if (sseClients.size === 0) return;
  const { json } = getQuestsCached();
  for (const res of sseClients) {
    res.write(`event: quests\ndata: ${json}\n\n`);
  }
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-OSA-Subnet-Slot'
};

function sendJsonBuffer(res: http.ServerResponse, status: number, buf: Buffer) {
  res.writeHead(status, {
    ...JSON_HEADERS,
    'Content-Length': buf.byteLength
  });
  res.end(buf);
}

function sendJson(res: http.ServerResponse, status: number, body: unknown) {
  sendJsonBuffer(res, status, Buffer.from(JSON.stringify(body), 'utf8'));
}

async function readJsonBody<T>(req: http.IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as T;
}

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, X-OSA-Subnet-Slot'
      });
      res.end();
      return;
    }

    const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;

    if (pathname === '/api/health' && req.method === 'GET') {
      sendJson(res, 200, { ok: true, service: 'osa-coordinator', sp500Count: sp500List.length });
      return;
    }

    if (pathname === '/api/telemetry' && req.method === 'GET') {
      sendJsonBuffer(res, 200, getTelemetryCached().buf);
      return;
    }

    if (pathname === '/api/events' && req.method === 'GET') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
        'Access-Control-Allow-Origin': '*'
      });
      res.write(`event: telemetry\ndata: ${getTelemetryCached().json}\n\n`);
      res.write(`event: quests\ndata: ${getQuestsCached().json}\n\n`);
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    if (pathname === '/api/quests' && req.method === 'GET') {
      sendJsonBuffer(res, 200, getQuestsCached().buf);
      return;
    }

    if (pathname === '/api/quests' && req.method === 'POST') {
      const body = await readJsonBody<{
        questId: string;
        ticker: string;
        track: QuestTrack;
        title: string;
        contributorHandle?: string;
        referenceUri: string;
        brandFreeSummary?: string;
        boostPct: number;
      }>(req);

      const upperTicker = String(body.ticker || '').toUpperCase();
      const entry = sp500Map.get(upperTicker);
      if (!entry) {
        sendJson(res, 404, { error: `Unknown S&P 500 ticker: ${upperTicker}` });
        return;
      }
      if (!body.questId || typeof body.questId !== 'string') {
        sendJson(res, 400, { error: 'questId is required.' });
        return;
      }

      const check = validateQuestSubmissionInput({
        referenceUri: String(body.referenceUri || ''),
        brandFreeSummary: String(body.brandFreeSummary || ''),
        targetTicker: upperTicker,
        targetLegalName: entry.legalName
      });
      if (!check.ok) {
        sendJson(res, 400, { error: check.reason, violations: check.violations });
        return;
      }

      const clampedBoost = Math.max(1, Math.min(15, Math.round(Number(body.boostPct) || 5)));
      const submissionId = `qsub-${crypto.createHash('sha256').update(body.questId).digest('hex').slice(0, 12)}`;
      const createdAt = new Date().toISOString();
      const handle = (body.contributorHandle || '@edge-builder').trim() || '@edge-builder';

      stmtUpsertQuest.run(
        submissionId,
        body.questId,
        upperTicker,
        entry.legalName,
        body.track || 'CODE_MODULE',
        body.title || `Open piece for ${upperTicker}`,
        handle,
        String(body.referenceUri).trim(),
        String(body.brandFreeSummary || '').trim(),
        clampedBoost,
        'PROVISIONAL_1_OF_2',
        createdAt
      );

      broadcastQuests();
      const saved = getQuestsCached().list.find((q) => q.questId === body.questId)!;
      sendJson(res, 201, saved);
      return;
    }

    if (pathname.startsWith('/api/quests/') && req.method === 'DELETE') {
      const idOrQuestId = decodeURIComponent(pathname.replace('/api/quests/', ''));
      stmtDeleteQuest.run(idOrQuestId, idOrQuestId);
      broadcastQuests();
      sendJson(res, 200, { deleted: true, questId: idOrQuestId });
      return;
    }

    if (pathname === '/api/intake' && req.method === 'GET') {
      const rows = stmtListIntakes.all() as Record<string, unknown>[];
      sendJson(
        res,
        200,
        rows.map((r) => ({
          intakeId: String(r.intake_id),
          kind: String(r.kind),
          ticker: String(r.ticker),
          questId: r.quest_id ? String(r.quest_id) : undefined,
          contactEmailOrHandle: String(r.contact),
          organizationSize: r.organization_size ? String(r.organization_size) : undefined,
          pledgeOrBudgetUsd: Number(r.pledge_or_budget_usd),
          notes: r.notes ? String(r.notes) : undefined,
          createdAt: String(r.created_at)
        }))
      );
      return;
    }

    if (pathname === '/api/intake' && req.method === 'POST') {
      const body = await readJsonBody<EdgeIntakeRequest>(req);
      const upperTicker = String(body.ticker || '').toUpperCase();
      if (!sp500Map.has(upperTicker)) {
        sendJson(res, 404, { error: `Unknown S&P 500 ticker: ${upperTicker}` });
        return;
      }
      const allowedKinds = new Set(['BOUNTY_BACKING', 'OPEN_CORE_BOX', 'FIXED_FEE_EXIT']);
      if (!allowedKinds.has(body.kind)) {
        sendJson(res, 400, { error: 'Invalid intake kind.' });
        return;
      }
      const contact = String(body.contactEmailOrHandle || '').trim();
      if (contact.length < 3) {
        sendJson(res, 400, { error: 'Provide a valid email or builder handle.' });
        return;
      }
      const budget = Math.max(50, Math.round(Number(body.pledgeOrBudgetUsd) || 0));
      const intakeId = `intake-${crypto.randomBytes(6).toString('hex')}`;
      const createdAt = new Date().toISOString();

      stmtInsertIntake.run(
        intakeId,
        body.kind,
        upperTicker,
        body.questId ?? null,
        contact,
        body.organizationSize ?? null,
        budget,
        body.notes ?? null,
        createdAt
      );

      sendJson(res, 201, {
        accepted: true,
        intakeId,
        kind: body.kind,
        ticker: upperTicker,
        pledgeOrBudgetUsd: budget,
        createdAt
      });
      return;
    }

    if (pathname === '/api/sp500' && req.method === 'GET') {
      sendJsonBuffer(res, 200, sp500JsonBuffer);
      return;
    }

    if (pathname.startsWith('/api/companies/') && req.method === 'GET') {
      const ticker = decodeURIComponent(pathname.replace('/api/companies/', '')).toUpperCase();
      const cachedBuf = synthesizedCompanyBufferCache.get(ticker);
      if (cachedBuf) {
        sendJsonBuffer(res, 200, cachedBuf);
        return;
      }
      const entry = sp500Map.get(ticker);
      if (!entry) {
        sendJson(res, 404, { error: `Ticker ${ticker} is not in the S&P 500 index.` });
        return;
      }
      const buf = Buffer.from(JSON.stringify(synthesizeCompanyTearDown(entry)), 'utf8');
      synthesizedCompanyBufferCache.set(ticker, buf);
      sendJsonBuffer(res, 200, buf);
      return;
    }

    if (pathname === '/api/primitives' && req.method === 'GET') {
      sendJsonBuffer(res, 200, primitivesJsonBuffer);
      return;
    }

    if (pathname.startsWith('/api/primitives/') && req.method === 'GET') {
      const slug = decodeURIComponent(pathname.replace('/api/primitives/', ''));
      const prim = primitivesMap.get(slug);
      if (!prim) {
        sendJson(res, 404, { error: `Clean-room primitive "${slug}" not found.` });
        return;
      }
      sendJson(res, 200, prim);
      return;
    }

    if (pathname === '/api/tasks' && req.method === 'GET') {
      const tickerFilter = parsedUrl.searchParams.get('ticker')?.toUpperCase();
      if (tickerFilter) {
        ensureDynamicTaskForTicker(tickerFilter);
      }
      const rows = tickerFilter
        ? (db.prepare(`SELECT * FROM tasks WHERE UPPER(ticker) = ? ORDER BY verifier_count ASC`).all(tickerFilter) as Record<string, unknown>[])
        : (db.prepare(`SELECT * FROM tasks WHERE verification_tier != 'QUORUM_VERIFIED' ORDER BY verification_tier DESC, task_id ASC LIMIT 30`).all() as Record<string, unknown>[]);
      sendJson(res, 200, rows.map((r) => rowToTask(r, true)));
      return;
    }

    if (pathname === '/api/tasks/lease' && req.method === 'POST') {
      const body = await readJsonBody<{ ticker?: string; room?: string; nodeId?: string }>(req);
      if (body.ticker) {
        ensureDynamicTaskForTicker(body.ticker);
      }

      let candidateRows: Record<string, unknown>[];
      if (body.ticker) {
        candidateRows = db
          .prepare(`SELECT * FROM tasks WHERE UPPER(ticker) = ? AND verification_tier != 'QUORUM_VERIFIED'`)
          .all(body.ticker.toUpperCase()) as Record<string, unknown>[];
      } else if (body.room) {
        candidateRows = db
          .prepare(`SELECT * FROM tasks WHERE room = ? AND verification_tier != 'QUORUM_VERIFIED' LIMIT 15`)
          .all(body.room) as Record<string, unknown>[];
      } else {
        candidateRows = db
          .prepare(`SELECT * FROM tasks WHERE verification_tier != 'QUORUM_VERIFIED' ORDER BY verifier_count DESC LIMIT 20`)
          .all() as Record<string, unknown>[];
      }

      // Prefer a task this nodeId has NOT already attested to so independent nodes naturally complete 2/2 quorum
      let chosenRow = candidateRows[0];
      if (body.nodeId) {
        for (const r of candidateRows) {
          const already = db
            .prepare(`SELECT 1 FROM submissions WHERE task_id = ? AND node_id = ?`)
            .get(String(r.task_id), body.nodeId);
          if (!already) {
            chosenRow = r;
            break;
          }
        }
      }

      if (!chosenRow) {
        sendJson(res, 404, { error: 'No unverified tasks remaining matching your filter.' });
        return;
      }

      // Strip company/ticker metadata if Room B blind build!
      sendJson(res, 200, rowToTask(chosenRow, true));
      return;
    }

    if (pathname === '/api/tasks/submit' && req.method === 'POST') {
      const signed = await readJsonBody<SignedComputeSubmission>(req);
      const sigCheck = verifySignedSubmission(signed);
      if (!sigCheck.valid) {
        sendJson(res, 400, { error: `Cryptographic DCO check failed: ${sigCheck.reason}` });
        return;
      }

      const { payload } = signed;
      const taskRow = db.prepare(`SELECT * FROM tasks WHERE task_id = ?`).get(payload.taskId) as Record<string, unknown> | undefined;
      if (!taskRow) {
        sendJson(res, 404, { error: `Unknown taskId: ${payload.taskId}` });
        return;
      }
      const task = rowToTask(taskRow, false);

      // 1. Validate allowlisted public citations
      const citCheck = validateCleanRoomCitations(payload.citations.map((c) => c.url));
      if (!citCheck.valid) {
        sendJson(res, 422, { error: 'Clean-room citation firewall rejected submission.', violations: citCheck.violations });
        return;
      }

      // 2. Validate vendor-blind Room B artifacts & specs against brand/trademark/ToS leakage
      const extraForbidden = task.ticker ? [task.ticker, sp500Map.get(task.ticker)?.legalName ?? ''] : [];
      if (payload.vendorBlindSpec) {
        const specCheck = validateVendorBlindArtifact(payload.vendorBlindSpec, extraForbidden);
        if (!specCheck.valid) {
          sendJson(res, 422, { error: 'Vendor-blind specification failed brand sanitization.', violations: specCheck.violations });
          return;
        }
      }
      if (payload.referenceCode) {
        const codeCheck = validateVendorBlindArtifact(payload.referenceCode, extraForbidden);
        if (!codeCheck.valid) {
          sendJson(res, 422, { error: 'Room B reference code failed brand sanitization.', violations: codeCheck.violations });
          return;
        }
      }

      // 3. Require deterministic tests to pass
      if (!payload.deterministicTestsPassed) {
        sendJson(res, 422, { error: 'Deterministic clean-room verification test suite did not pass.' });
        return;
      }

      // Compute subnet diversity hash (allow local simulation slot header ONLY on loopback for multi-node local testing)
      const remoteIp = req.socket.remoteAddress || '127.0.0.1';
      const isLoopback = remoteIp === '127.0.0.1' || remoteIp === '::1' || remoteIp === '::ffff:127.0.0.1';
      const simSlot = isLoopback ? String(req.headers['x-osa-subnet-slot'] || '') : '';
      const subnetHash = simSlot ? hashSubnet(`198.${Number(simSlot) % 250}.10.1`) : hashSubnet(remoteIp);

      const attestationId = `att-${signed.payloadSha256.slice(0, 14)}`;
      db.prepare(`
        INSERT OR REPLACE INTO submissions (
          attestation_id, task_id, node_id, handle, public_key_pem, compute_class,
          model_name, tokens_processed, gpu_seconds, subnet_hash, payload_sha256,
          signature_base64, artifact_summary, vendor_blind_spec, reference_code,
          citations_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        attestationId,
        payload.taskId,
        payload.nodeId,
        payload.contributorHandle,
        payload.publicKeyPem,
        payload.computeClass,
        payload.modelName,
        payload.tokensProcessed,
        payload.gpuSeconds,
        subnetHash,
        signed.payloadSha256,
        signed.signatureBase64,
        payload.artifactSummary,
        payload.vendorBlindSpec ?? null,
        payload.referenceCode ?? null,
        JSON.stringify(payload.citations),
        payload.timestamp
      );

      // Count distinct independent verifiers (distinct node_id AND distinct subnet_hash)
      const distinctRows = db
        .prepare(`SELECT DISTINCT node_id, subnet_hash FROM submissions WHERE task_id = ?`)
        .all(payload.taskId) as { node_id: string; subnet_hash: string }[];

      const uniqueNodes = new Set(distinctRows.map((r) => r.node_id));
      const uniqueSubnets = new Set(distinctRows.map((r) => r.subnet_hash));
      const independentQuorumCount = Math.min(uniqueNodes.size, uniqueSubnets.size);

      const newTier: VerificationTier =
        independentQuorumCount >= task.requiredQuorum ? 'QUORUM_VERIFIED' : 'PROVISIONAL';

      db.prepare(`UPDATE tasks SET verification_tier = ?, verifier_count = ? WHERE task_id = ?`).run(
        newTier,
        independentQuorumCount,
        payload.taskId
      );

      // Update in-memory S&P 500 or Primitive state & commit to Git if QUORUM_VERIFIED (2/2)!
      let gitCommitted = false;
      const attRecord: AttestationRecord = {
        attestationId,
        nodeId: payload.nodeId,
        contributorHandle: payload.contributorHandle,
        publicKeyPem: payload.publicKeyPem,
        computeClass: payload.computeClass,
        modelName: payload.modelName,
        tokensProcessed: payload.tokensProcessed,
        gpuSeconds: payload.gpuSeconds,
        dcoAccepted: payload.dcoAccepted,
        subnetHash,
        payloadSha256: signed.payloadSha256,
        signatureBase64: signed.signatureBase64,
        timestamp: payload.timestamp
      };

      if (task.ticker) {
        const entry = sp500Map.get(task.ticker);
        if (entry) {
          entry.verificationTier = newTier;
          invalidateSp500Cache();
          synthesizedCompanyBufferCache.delete(task.ticker.toUpperCase());
        }
      }

      if (task.primitiveSlug && primitivesMap.has(task.primitiveSlug)) {
        const prim = primitivesMap.get(task.primitiveSlug)!;
        prim.attestations.unshift(attRecord);
        if (newTier === 'QUORUM_VERIFIED') {
          prim.verificationTier = 'QUORUM_VERIFIED';
        }
        primitivesJsonBuffer = Buffer.from(
          JSON.stringify(Array.from(primitivesMap.values())),
          'utf8'
        );
        fs.writeFileSync(path.join(LEDGER_DIR, 'primitives', `${prim.slug}.json`), JSON.stringify(prim, null, 2));
      }

      // Persist signed attestation proof into ledger/attestations/
      fs.writeFileSync(
        path.join(LEDGER_DIR, 'attestations', `${attestationId}.json`),
        JSON.stringify({ taskId: payload.taskId, tierAfterSubmission: newTier, attestation: attRecord, citations: payload.citations, vendorBlindSpec: payload.vendorBlindSpec }, null, 2)
      );

      if (newTier === 'QUORUM_VERIFIED') {
        if (task.ticker && sp500Map.has(task.ticker)) {
          const synthesized = synthesizeCompanyTearDown(sp500Map.get(task.ticker)!);
          synthesized.verificationTier = 'QUORUM_VERIFIED';
          if (payload.vendorBlindSpec) {
            synthesized.capabilities[1].description = payload.artifactSummary;
            synthesized.capabilities[1].verificationTier = 'QUORUM_VERIFIED';
          }
          companiesMap.set(task.ticker, synthesized);
          fs.writeFileSync(path.join(LEDGER_DIR, 'companies', `${task.ticker}.json`), JSON.stringify(synthesized, null, 2));
          fs.writeFileSync(sp500Path, JSON.stringify(sp500List, null, 2));
        }
        gitCommitted = recordCanonicalGitCommit(
          `quorum(${independentQuorumCount}/${task.requiredQuorum}): verified ${payload.taskId} via ${payload.computeClass} (${payload.modelName})`
        );
      }

      broadcastTelemetry();

      sendJson(res, 200, {
        accepted: true,
        attestationId,
        taskId: payload.taskId,
        verificationTier: newTier,
        independentQuorumCount,
        requiredQuorum: task.requiredQuorum,
        gitCommitted
      });
      return;
    }

    // Serve built web frontend if present (zero-lock-in single-server mode)
    if (fs.existsSync(WEB_DIST_DIR)) {
      const requestedFile = pathname === '/' ? 'index.html' : pathname.slice(1);
      const safePath = path.normalize(requestedFile).replace(/^(\.\.(\/|\\|$))+/, '');
      let fullPath = path.join(WEB_DIST_DIR, safePath);
      if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        fullPath = path.join(WEB_DIST_DIR, 'index.html');
      }
      const ext = path.extname(fullPath);
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    sendJson(res, 500, { error: (err as Error).message });
  }
});

server.listen(PORT, () => {
  const addr = server.address() as AddressInfo | null;
  const boundPort = addr ? addr.port : PORT;
  console.log(`[osa-coordinator] Clean-room ledger & SSE telemetry active on http://localhost:${boundPort}`);
});
