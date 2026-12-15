import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { execFileSync, spawn } from 'node:child_process';
import {
  sortEntriesByUnlockScore,
  validateQuestSubmissionInput
} from '../packages/shared/dist/index.js';

const ROOT = '/home/jp/agents/opensourceanything';
const sp500 = JSON.parse(fs.readFileSync(path.join(ROOT, 'ledger/index/sp500.json'), 'utf8'));

function stats(samplesMs) {
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const n = sorted.length;
  const mean = sorted.reduce((a, b) => a + b, 0) / n;
  const variance = sorted.reduce((acc, x) => acc + (x - mean) ** 2, 0) / n;
  return {
    n,
    meanMs: Number(mean.toFixed(4)),
    medianMs: Number(sorted[Math.floor(n * 0.5)].toFixed(4)),
    p95Ms: Number(sorted[Math.floor(n * 0.95)].toFixed(4)),
    stddevMs: Number(Math.sqrt(variance).toFixed(4))
  };
}

const sampleText =
  'Standalone MIT TypeScript parser extracting W-2, 1099, and Schedule C lines plus double-entry chart-of-accounts CSV exports into an open PostgreSQL ledger citing https://www.irs.gov/pub/irs-pdf/f1040.pdf and https://github.com/postgres/postgres.';

function benchValidator() {
  let checksum = 0;
  const batch = () => {
    let okCount = 0;
    for (let i = 0; i < 100; i++) {
      const r1 = validateQuestSubmissionInput({
        referenceUri: 'https://github.com/postgres/postgres',
        brandFreeSummary: sampleText,
        targetTicker: 'INTU',
        targetLegalName: 'Intuit Inc.'
      });
      const r2 = validateQuestSubmissionInput({
        referenceUri: 'https://patents.google.com/patent/US6128574A/en',
        brandFreeSummary: 'Tilt-compensated RTK-GNSS tractor steering valve controller specification',
        targetTicker: 'F',
        targetLegalName: 'Ford Motor Company'
      });
      if (r1.ok && r2.ok) okCount++;
    }
    return okCount;
  };
  for (let w = 0; w < 10; w++) checksum += batch();
  const samples = [];
  for (let s = 0; s < 40; s++) {
    const t0 = performance.now();
    checksum += batch();
    samples.push(performance.now() - t0);
  }
  return { ...stats(samples), checksum };
}

function benchUnlockSort() {
  let checksum = 0;
  const boosts = { INTU: 7, DE: 9 };
  const batch = () => {
    let acc = 0;
    for (let i = 0; i < 20; i++) {
      const sorted = sortEntriesByUnlockScore(sp500, i % 2 === 0 ? {} : boosts);
      acc += sorted[0].marketCapBillions + sorted[499].marketCapBillions;
    }
    return acc;
  };
  for (let w = 0; w < 10; w++) checksum += batch();
  const samples = [];
  for (let s = 0; s < 40; s++) {
    const t0 = performance.now();
    checksum += batch();
    samples.push(performance.now() - t0);
  }
  return { ...stats(samples), checksum: Math.round(checksum) };
}

async function benchCoordinatorHttp(port) {
  let checksum = 0;
  const batch = async () => {
    let bytes = 0;
    for (let i = 0; i < 15; i++) {
      const a = await fetch(`http://127.0.0.1:${port}/api/sp500`).then((r) => r.text());
      const b = await fetch(`http://127.0.0.1:${port}/api/telemetry`).then((r) => r.text());
      bytes += a.length + b.length;
    }
    return bytes;
  };
  for (let w = 0; w < 3; w++) checksum += await batch();
  const samples = [];
  for (let s = 0; s < 15; s++) {
    const t0 = performance.now();
    checksum += await batch();
    samples.push(performance.now() - t0);
  }
  return { ...stats(samples), checksum };
}

async function benchCliContribute(port, tmpDir) {
  execFileSync(
    process.execPath,
    [
      path.join(ROOT, 'packages/osa-cli/dist/index.js'),
      'init',
      '--identity-dir',
      tmpDir,
      '--accept-dco',
      '--handle',
      '@bench-node'
    ],
    { stdio: 'ignore' }
  );
  const runOnce = (slot) => {
    const out = execFileSync(
      process.execPath,
      [
        path.join(ROOT, 'packages/osa-cli/dist/index.js'),
        'contribute',
        '--server',
        `http://127.0.0.1:${port}`,
        '--identity-dir',
        tmpDir,
        '--accept-dco',
        '--subnet-slot',
        String(slot)
      ],
      { encoding: 'utf8' }
    );
    return out.includes('Accepted!') ? 1 : 0;
  };
  let checksum = runOnce(1);
  const samples = [];
  for (let i = 0; i < 5; i++) {
    const t0 = performance.now();
    checksum += runOnce(i + 2);
    samples.push(performance.now() - t0);
  }
  return { ...stats(samples), checksum };
}

async function main() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'osa-bench-'));
  const tmpLedger = path.join(tmpDir, 'ledger');
  fs.cpSync(path.join(ROOT, 'ledger'), tmpLedger, { recursive: true });
  const dbPath = path.join(tmpDir, 'bench.sqlite');
  const port = 18845;
  const srv = spawn(process.execPath, [path.join(ROOT, 'apps/coordinator/dist/server.js')], {
    env: {
      ...process.env,
      PORT: String(port),
      OSA_DB_PATH: dbPath,
      OSA_LEDGER_DIR: tmpLedger,
      OSA_SKIP_GIT: '1'
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  await new Promise((r) => setTimeout(r, 450));
  try {
    const validator = benchValidator();
    const unlockSort = benchUnlockSort();
    const coordinatorHttp = await benchCoordinatorHttp(port);
    const cliContribute = await benchCliContribute(port, tmpDir);
    console.log(
      JSON.stringify(
        {
          timestamp: new Date().toISOString(),
          validator_200calls: validator,
          unlockSort_20sorts: unlockSort,
          coordinatorHttp_30reqs: coordinatorHttp,
          cliContribute_1run: cliContribute
        },
        null,
        2
      )
    );
  } finally {
    srv.kill();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
