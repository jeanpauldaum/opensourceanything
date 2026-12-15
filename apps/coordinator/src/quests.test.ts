import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_ENTRY = path.join(__dirname, 'server.js');

function startServerOnTempDb(dbPath: string): Promise<{ proc: ChildProcess; baseUrl: string }> {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, [SERVER_ENTRY], {
      env: { ...process.env, PORT: '0', OSA_DB_PATH: dbPath },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let stdoutBuf = '';
    let stderrBuf = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Server startup timeout. stderr=${stderrBuf}`));
    }, 6000);

    proc.stdout.on('data', (chunk: Buffer) => {
      stdoutBuf += chunk.toString('utf8');
      const match = stdoutBuf.match(/http:\/\/localhost:(\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve({ proc, baseUrl: `http://127.0.0.1:${match[1]}` });
      }
    });

    proc.stderr.on('data', (chunk: Buffer) => {
      stderrBuf += chunk.toString('utf8');
    });

    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited early with code ${code}: ${stderrBuf}`));
    });
  });
}

function stopServer(proc: ChildProcess): Promise<void> {
  return new Promise((resolve) => {
    if (proc.exitCode !== null) {
      resolve();
      return;
    }
    proc.once('exit', () => resolve());
    proc.kill('SIGTERM');
  });
}

test('Coordinator /api/quests enforces clean-room firewall, persists across SQLite restarts, and supports idempotent delete + /api/intake', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'osa-quests-test-'));
  const dbPath = path.join(tmpDir, 'test-coordinator.sqlite');

  const first = await startServerOnTempDb(dbPath);
  try {
    const badRes = await fetch(`${first.baseUrl}/api/quests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questId: 'quest-intu-tax-escape',
        ticker: 'INTU',
        track: 'DATA_ESCAPE',
        title: '1-click prior-year tax parser',
        contributorHandle: '@tester',
        referenceUri: 'https://login.turbotax.intuit.com/export',
        brandFreeSummary: 'Copies Intuit TurboTax tables',
        boostPct: 7
      })
    });
    assert.equal(badRes.status, 400);

    const goodRes = await fetch(`${first.baseUrl}/api/quests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questId: 'quest-intu-tax-escape',
        ticker: 'INTU',
        track: 'DATA_ESCAPE',
        title: 'Build a 1-click prior-year tax PDF & ledger CSV importer',
        contributorHandle: '@edge-tester',
        referenceUri: 'https://github.com/postgres/postgres',
        brandFreeSummary: 'Parses W-2 and Schedule C lines into integer-cents ledger tables',
        boostPct: 7
      })
    });
    assert.equal(goodRes.status, 201);
    const created = (await goodRes.json()) as { questId: string; boostPct: number; ticker: string };
    assert.equal(created.questId, 'quest-intu-tax-escape');
    assert.equal(created.boostPct, 7);
    assert.equal(created.ticker, 'INTU');

    const intakeRes = await fetch(`${first.baseUrl}/api/intake`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'OPEN_CORE_BOX',
        ticker: 'INTU',
        contactEmailOrHandle: 'ops@county-coop.org',
        organizationSize: '42 staff',
        pledgeOrBudgetUsd: 4800,
        notes: 'Batch 01 desk server reservation'
      })
    });
    assert.equal(intakeRes.status, 201);
  } finally {
    await stopServer(first.proc);
  }

  const second = await startServerOnTempDb(dbPath);
  try {
    const listRes = await fetch(`${second.baseUrl}/api/quests`);
    assert.equal(listRes.status, 200);
    const list = (await listRes.json()) as { questId: string; contributorHandle: string }[];
    assert.equal(list.length, 1);
    assert.equal(list[0].questId, 'quest-intu-tax-escape');
    assert.equal(list[0].contributorHandle, '@edge-tester');

    const intakeListRes = await fetch(`${second.baseUrl}/api/intake`);
    assert.equal(intakeListRes.status, 200);
    const intakes = (await intakeListRes.json()) as { kind: string; pledgeOrBudgetUsd: number }[];
    assert.equal(intakes.length, 1);
    assert.equal(intakes[0].kind, 'OPEN_CORE_BOX');
    assert.equal(intakes[0].pledgeOrBudgetUsd, 4800);

    const delRes = await fetch(`${second.baseUrl}/api/quests/quest-intu-tax-escape`, {
      method: 'DELETE'
    });
    assert.equal(delRes.status, 200);

    const afterDel = (await (await fetch(`${second.baseUrl}/api/quests`)).json()) as unknown[];
    assert.equal(afterDel.length, 0);
  } finally {
    await stopServer(second.proc);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
