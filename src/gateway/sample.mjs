/** A small fictional shop backend for trying the Gateway without connecting real code. */
import fs from 'node:fs';
import path from 'node:path';
import { gitOrThrow } from './repo-map.mjs';

const DATA = JSON.parse(fs.readFileSync(new URL('./sample-files.json', import.meta.url), 'utf8'));

export const SAMPLE_FILES = Object.freeze(DATA.files);

export const SAMPLE_TASK = Object.freeze({
  objective: 'Add retry handling to the billing client',
  summary: 'Retry loadInvoice up to three times, following the pattern used by the other clients.',
  files: DATA.fix,
});

/** Retrieval tasks with the files a developer would want in view. A nested list means any one of those files will do. */
export const SAMPLE_CHECKS = Object.freeze([
  { objective: 'Add retry handling to the billing client', relevant: ['src/clients/billing.mjs', ['src/clients/orders.mjs', 'src/clients/inventory.mjs', 'src/clients/catalog.mjs'], 'test/billing.test.mjs'] },
  { objective: 'Make checkout resilient when upstream fails', relevant: ['src/app/checkout.mjs', 'src/clients/inventory.mjs', 'test/checkout.test.mjs'] },
  { objective: 'Expire stale entries in profiles', relevant: ['src/data/profiles.mjs', ['src/data/prices.mjs', 'src/data/rates.mjs']] },
  { objective: 'Change how topRegions ranks results', relevant: ['src/reports/sales.mjs', ['src/reports/returns.mjs', 'src/reports/traffic.mjs']] },
  { objective: 'Show currency symbols in formatCents', relevant: ['src/lib/money.mjs', 'src/clients/billing.mjs'] },
  { objective: 'Fix normalize in the labels job', relevant: ['src/jobs/labels.mjs'] },
]);

export const SAMPLE_IDENTITY = ['-c', 'user.name=FractiSI Gateway', '-c', 'user.email=gateway@fractisi.invalid'];

export function createSampleRepo(dir) {
  fs.mkdirSync(dir, { recursive: true });
  gitOrThrow(dir, ['init', '-q', '-b', 'main']);
  const write = (filter) => {
    for (const [file, text] of Object.entries(SAMPLE_FILES)) {
      if (!filter(file)) continue;
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), text);
    }
  };
  write((f) => !f.includes('shipping') && !f.includes('reports'));
  gitOrThrow(dir, ['add', '-A']);
  gitOrThrow(dir, [...SAMPLE_IDENTITY, 'commit', '-q', '-m', 'Add shop clients and checkout']);
  write(() => true);
  gitOrThrow(dir, ['add', '-A']);
  gitOrThrow(dir, [...SAMPLE_IDENTITY, 'commit', '-q', '-m', 'Add shipping client and reports']);
  return dir;
}
