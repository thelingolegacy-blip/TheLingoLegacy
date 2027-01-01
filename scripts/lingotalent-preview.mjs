#!/usr/bin/env node
/**
 * Local LINGOtalent preview. Not a production server and not a deploy.
 * Enables labeled SAMPLE preview identity only on this process.
 */
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { createLingotalentHandler } from '../src/lingotalent/handler.mjs';
import { createMemoryMedia, createSqliteAdapter } from '../src/lingotalent/sql-store.mjs';
import { seedSampleData } from '../src/lingotalent/seed.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.LINGOTALENT_PREVIEW_PORT || 8788);
const dataDir = join(root, '.wrangler/lingotalent-preview');
mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(join(dataDir, 'preview.sqlite'));
db.exec(readFileSync(join(root, 'migrations/lingotalent/0001_init.sql'), 'utf8'));
try {
  db.exec(readFileSync(join(root, 'migrations/lingotalent/0003_profile_visuals.sql'), 'utf8'));
} catch (error) {
  if (!String(error.message || error).includes('duplicate column')) throw error;
}
const store = createSqliteAdapter(db);
await seedSampleData(store);

const env = {
  LINGOTALENT_ENABLED: 'true',
  LINGOTALENT_PREVIEW_IDENTITY: 'true',
  LINGOTALENT_PREVIEW_SECRET: process.env.LINGOTALENT_PREVIEW_SECRET || 'local-preview-secret',
  LINGO_ENVIRONMENT: 'preview',
  CANONICAL_DOMAIN: 'preview.thelingolegacy.com',
};

const handleApi = createLingotalentHandler({ store, media: createMemoryMedia(), env });

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

function safePath(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const resolved = normalize(join(root, decoded));
  if (!resolved.startsWith(root)) return null;
  return resolved;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    if (url.pathname.startsWith('/api/lingotalent')) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = Buffer.concat(chunks);
      const request = new Request(`http://127.0.0.1:${port}${url.pathname}${url.search}`, {
        method: req.method,
        headers: req.headers,
        body: ['GET', 'HEAD'].includes(req.method || 'GET') ? undefined : body,
      });
      const response = await handleApi(request);
      res.writeHead(response.status, Object.fromEntries(response.headers.entries()));
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }

    let pathname = url.pathname;
    if (pathname.endsWith('/')) pathname += 'index.html';
    const filePath = safePath(pathname);
    if (!filePath || !existsSync(filePath) || !statSync(filePath).isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'content-type': types[extname(filePath)] || 'application/octet-stream' });
    res.end(readFileSync(filePath));
  } catch (error) {
    res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: 'Preview request failed.' }));
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`LINGOtalent local preview http://127.0.0.1:${port}/lingotalent/`);
});
