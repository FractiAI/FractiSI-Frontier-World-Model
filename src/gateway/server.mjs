/** Local dashboard server. Binds to loopback and requires a per-run token on every change. */
import crypto from 'node:crypto';
import http from 'node:http';
import os from 'node:os';
import { VIEWS, dashboardHtml, patternReport, receiptHtml } from './render.mjs';

const MAX_BODY = 2 * 1024 * 1024;

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(new Error('Request too large.')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(new URLSearchParams(Buffer.concat(chunks).toString('utf8'))));
    req.on('error', reject);
  });
}

export function createDashboard(ws, { token = crypto.randomBytes(24).toString('hex'), user = os.userInfo().username } = {}) {
  const actions = {
    sample: () => { ws.sample(); return ['map', 'Sample repository opened.']; },
    connect: (f) => { const r = ws.connect(f.get('path') || ''); return ['map', `Connected ${r.name}.`]; },
    use: (f) => { ws.use(f.get('id')); return ['map', '']; },
    refresh: () => { ws.refresh(); return ['map', 'Map refreshed.']; },
    disconnect: () => ['map', `Disconnected ${ws.disconnect()}.`],
    pattern: (f) => { ws.decidePattern(f.get('id'), f.get('status')); return ['patterns', '']; },
    task: (f) => { ws.createTask(f.get('objective')); return ['tasks', '']; },
    guided: () => { ws.guided(); return ['tasks', 'A prepared proposal is ready for review.']; },
    propose: (f) => { ws.propose(f.get('id'), { summary: f.get('summary'), author: user, files: { [f.get('path') || '']: (f.get('content') || '').replace(/\r\n/g, '\n') } }); return ['tasks', 'Proposal submitted.']; },
    approve: (f) => {
      if (!f.get('hash')) throw new Error('Missing review fingerprint.');
      const r = ws.approve(f.get('id'), { by: f.get('by'), hash: f.get('hash') });
      return ['receipts', '', r.id];
    },
    reject: (f) => ['receipts', '', ws.reject(f.get('id'), user).id],
    compare: () => { ws.compare(); return ['compare', '']; },
  };

  const server = http.createServer(async (req, res) => {
    const send = (status, body, type = 'text/html; charset=utf-8', extra = {}) => {
      res.writeHead(status, {
        'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin',
        'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'", ...extra,
      });
      res.end(body);
    };
    const port = server.address().port;
    const host = req.headers.host;
    if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) return send(403, 'Forbidden host', 'text/plain');
    const url = new URL(req.url, `http://${host}`);
    const q = (k) => url.searchParams.get(k) || '';
    const download = (name, body, type) => send(200, body, type, { 'content-disposition': `attachment; filename="${name}"` });
    try {
      ws.reload();
      if (req.method === 'POST') {
        if (req.headers.origin && req.headers.origin !== `http://${host}`) return send(403, 'Forbidden origin', 'text/plain');
        const form = await readBody(req);
        if (form.get('token') !== token) return send(403, 'This page expired. Reload the dashboard.', 'text/plain');
        const name = url.pathname.slice(1);
        if (!Object.hasOwn(actions, name)) return send(404, 'Not found', 'text/plain');
        let target;
        try {
          const [view, notice, id] = actions[name](form);
          target = new URLSearchParams({ view, ...(notice ? { notice } : {}), ...(id ? { id } : {}) });
        } catch (err) {
          const back = { pattern: 'patterns', task: 'tasks', guided: 'tasks', propose: 'tasks', approve: 'tasks', reject: 'tasks', compare: 'compare' }[name] || 'map';
          target = new URLSearchParams({ view: back, error: err.message });
        }
        return send(303, '', 'text/plain', { location: `/?${target}` });
      }
      if (req.method !== 'GET') return send(405, 'Method not allowed', 'text/plain');
      if (url.pathname === '/') return send(200, dashboardHtml(ws, { view: Object.hasOwn(VIEWS, q('view')) ? q('view') : 'map', id: q('id'), token, user, notice: q('notice'), error: q('error') }));
      if (url.pathname === '/export') return download('fractisi-gateway-export.json', JSON.stringify(ws.exportAll(), null, 2), 'application/json');
      if (url.pathname === '/report.md') return download('pattern-report.md', patternReport(ws.repo()), 'text/markdown; charset=utf-8');
      if (url.pathname === '/context') { const t = ws.task(q('id')); return download(`${t.id}-context.md`, ws.contextText(t.id), 'text/markdown; charset=utf-8'); }
      if (url.pathname === '/receipt') {
        const r = ws.receipt(q('id'));
        return q('format') === 'json' ? download(`${r.id}.json`, JSON.stringify(r, null, 2), 'application/json') : download(`${r.id}.html`, receiptHtml(r), 'text/html; charset=utf-8');
      }
      return send(404, 'Not found', 'text/plain');
    } catch (err) {
      return send(400, err.message, 'text/plain; charset=utf-8');
    }
  });
  return server;
}

export function startDashboard(ws, port = 4317) {
  const server = createDashboard(ws);
  return new Promise((resolve, reject) => {
    server.once('error', (err) => reject(err.code === 'EADDRINUSE' ? new Error(`Port ${port} is in use. Try --port ${Number(port) + 1}.`) : err));
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}
