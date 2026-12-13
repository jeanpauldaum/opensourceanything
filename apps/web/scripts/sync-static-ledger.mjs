import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcLedger = path.resolve(__dirname, '../../../ledger');
const destLedger = path.resolve(__dirname, '../public/ledger');

fs.rmSync(destLedger, { recursive: true, force: true });
fs.cpSync(srcLedger, destLedger, { recursive: true });
console.log('[web] Synced canonical Git ledger snapshot into public/ledger for offline/static resilience.');
