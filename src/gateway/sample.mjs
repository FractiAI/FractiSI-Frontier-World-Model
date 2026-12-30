/** A small fictional shop backend for trying the Gateway without connecting real code. */
import fs from 'node:fs';
import path from 'node:path';
import { gitOrThrow } from './repo-map.mjs';

const client = (fn, noun, { timeout = true, delay = 'pause' } = {}) => `import { send, ${delay} } from '../lib/transport.mjs';

export async function ${fn}(${noun}Id, options = {}) {
  const attempts = options.attempts ?? 3;
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await send('/${noun}s/' + ${noun}Id, { ${timeout ? 'timeoutMs: 2000' : 'region: "us"'} });
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await ${delay}(attempt * 10);
    }
  }
  throw lastError;
}
`;

const billing = `import { send } from '../lib/transport.mjs';
import { formatCents } from '../lib/money.mjs';

export async function loadInvoice(invoiceId) {
  const invoice = await send('/invoices/' + invoiceId, { timeoutMs: 2000 });
  return { ...invoice, display: formatCents(invoice.cents) };
}
`;

const billingFixed = `import { send, pause } from '../lib/transport.mjs';
import { formatCents } from '../lib/money.mjs';

export async function loadInvoice(invoiceId, options = {}) {
  const attempts = options.attempts ?? 3;
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const invoice = await send('/invoices/' + invoiceId, { timeoutMs: 2000 });
      return { ...invoice, display: formatCents(invoice.cents) };
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await pause(attempt * 10);
    }
  }
  throw lastError;
}
`;

const cache = (fn, key, ttl) => `const store = new Map();
const ${fn}Cache = store;

export function ${fn}(${key}, load, now = Date.now()) {
  const hit = ${fn}Cache.get(${key});
  if (hit${ttl ? ' && hit.expires > now' : ''}) return hit.value;
  const value = load(${key});
  ${fn}Cache.set(${key}, { value${ttl ? ', expires: now + 60000' : ''} });
  return value;
}
`;

const summary = (fn, items, field) => `export function ${fn}(${items}) {
  const totals = new Map();
  for (const item of ${items}) {
    if (!item.active) continue;
    const key = item.region;
    totals.set(key, (totals.get(key) || 0) + item.${field});
  }
  const rows = [...totals.entries()].map(([region, total]) => ({ region, total }));
  rows.sort((a, b) => b.total - a.total);
  if (rows.length === 0) return [];
  return rows.filter((row) => row.total > 0).slice(0, 10);
}
`;

export const SAMPLE_FILES = Object.freeze({
  'package.json': '{ "name": "acme-shop", "private": true, "type": "module", "scripts": { "test": "node --test" } }\n',
  'README.md': '# Acme shop\n\nFictional sample repository for FractiSI Gateway.\n',
  'src/lib/transport.mjs': `let failures = 0;
export function failNext(count) { failures = count; }
export async function send(route, settings = {}) {
  if (failures > 0) { failures -= 1; throw new Error('upstream unavailable'); }
  return { route, cents: 1250, settings };
}
export const pause = () => Promise.resolve();
export const sleep = pause;
`,
  'src/lib/money.mjs': `export function formatCents(cents) {
  return '$' + (cents / 100).toFixed(2);
}
`,
  'src/clients/orders.mjs': client('fetchOrder', 'order'),
  'src/clients/inventory.mjs': client('lookupStock', 'item', { delay: 'sleep' }),
  'src/clients/catalog.mjs': client('readProduct', 'product'),
  'src/clients/shipping.mjs': client('trackParcel', 'parcel', { timeout: false }),
  'src/clients/billing.mjs': billing,
  'src/data/prices.mjs': cache('priceFor', 'sku', true),
  'src/data/rates.mjs': cache('taxRate', 'zone', true),
  'src/data/profiles.mjs': cache('profileOf', 'userId', false),
  'src/reports/sales.mjs': summary('topRegions', 'sales', 'amount'),
  'src/reports/returns.mjs': summary('rankRefunds', 'refunds', 'value'),
  'src/reports/traffic.mjs': summary('busiestAreas', 'visits', 'count'),
  'src/jobs/cleanup.mjs': `export function normalize(rows) {
  try {
    const parsed = JSON.parse(rows);
    return parsed.map((row) => row.trim());
  } catch (error) {
    throw new Error('bad rows');
  }
}
`,
  'src/jobs/labels.mjs': `export function normalize(weight) {
  let total = 0;
  for (let i = 0; i < weight; i += 1) {
    if (i % 2) total += i;
    else total -= 1;
  }
  return total;
}
`,
  'src/app/checkout.mjs': `import { lookupStock } from '../clients/inventory.mjs';
import { priceFor } from '../data/prices.mjs';

export async function checkout(sku) {
  const stock = await lookupStock(sku);
  return { stock, price: priceFor(sku, () => 500) };
}
`,
  'src/app/account.mjs': `import { loadInvoice } from '../clients/billing.mjs';

export async function statement(ids) {
  const invoices = await Promise.all(ids.map((id) => loadInvoice(id)));
  return invoices.map((invoice) => invoice.display).join(', ');
}
`,
  'test/orders.test.mjs': `import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchOrder } from '../src/clients/orders.mjs';
import { failNext } from '../src/lib/transport.mjs';

test('orders recover from one failure', async () => {
  failNext(1);
  assert.equal((await fetchOrder(7)).route, '/orders/7');
});
`,
  'test/billing.test.mjs': `import test from 'node:test';
import assert from 'node:assert/strict';
import { loadInvoice } from '../src/clients/billing.mjs';

test('billing formats the invoice total', async () => {
  assert.equal((await loadInvoice(3)).display, '$12.50');
});
`,
  'test/checkout.test.mjs': `import test from 'node:test';
import assert from 'node:assert/strict';
import { checkout } from '../src/app/checkout.mjs';

test('checkout returns a price', async () => {
  assert.equal((await checkout('a1')).price, 500);
});
`,
});

export const SAMPLE_TASK = Object.freeze({
  objective: 'Add retry handling to the billing client',
  summary: 'Retry loadInvoice up to three times, following the pattern used by the other clients.',
  files: { 'src/clients/billing.mjs': billingFixed },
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
