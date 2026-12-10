import http from 'node:http';
import pg from 'pg';
import app from './app.js';
if (!process.env.DATABASE_URL || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 12) { console.error('DATABASE_URL and an ADMIN_PASSWORD of at least 12 characters are required.'); process.exit(1); }
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
await pool.query(`CREATE TABLE IF NOT EXISTS results (id TEXT PRIMARY KEY, home INTEGER, away INTEGER, status TEXT NOT NULL DEFAULT 'scheduled')`);
await pool.query(`CREATE TABLE IF NOT EXISTS seeds (place INTEGER PRIMARY KEY, team TEXT NOT NULL UNIQUE)`);
function prepare(sql) {
  let i = 0; const query = sql.replace(/\?/g, () => '$' + (++i)); let values = [];
  return { bind(...args) { values = args; return this; }, async all() { const r = await pool.query(query, values); return { results: r.rows }; }, async run() { return pool.query(query, values); }, async execute(client) { return client.query(query, values); } };
}
const DB = { prepare, async batch(statements) { const client = await pool.connect(); try { await client.query('BEGIN'); for (const s of statements) await s.execute(client); await client.query('COMMIT'); } catch (e) { await client.query('ROLLBACK'); throw e; } finally { client.release(); } } };
const server = http.createServer(async (req, res) => {
  try {
    const chunks = []; let size = 0;
    for await (const chunk of req) { size += chunk.length; if (size > 16384) { res.writeHead(413); res.end(); return; } chunks.push(chunk); }
    const headers = new Headers(); for (const [key, value] of Object.entries(req.headers)) if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
    const init = { method: req.method, headers }; if (req.method !== 'GET' && req.method !== 'HEAD') init.body = Buffer.concat(chunks);
    const response = await app.fetch(new Request('http://localhost' + req.url, init), { DB, ADMIN_PASSWORD: process.env.ADMIN_PASSWORD });
    res.writeHead(response.status, Object.fromEntries(response.headers.entries())); res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) { console.error('Request failed', error); if (!res.headersSent) res.writeHead(500); res.end('Service unavailable'); }
});
server.listen(process.env.PORT || 10000, '0.0.0.0', () => console.log('Bison Ball is ready'));
