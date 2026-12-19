import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/* ---------------- database ---------------- */
const SAMPLES = [
  { title: 'Fieldnotes', category: 'Product design', project_date: '2026-01-15', summary: 'A weekly planner that makes room for focused work.',
    notes: 'The idea was to make a busy week easier to scan. I used a compact week view to keep priorities and upcoming work in one place.', tools: 'Figma, React', preview_color: '#d8e1cf' },
  { title: 'Offbeat', category: 'Visual identity', project_date: '2026-03-06', summary: 'A flexible brand system for independent radio.',
    notes: 'I used oversized type and high contrast to give each show its own energy without losing the station’s identity.', tools: 'Illustrator, Figma', preview_color: '#282b50' },
  { title: 'Stillroom', category: 'Editorial website', project_date: '2026-06-24', summary: 'An editorial site built around slower reading.',
    notes: 'I gave the stories room to breathe with generous margins, quiet typography, and a layout that puts reading first.', tools: 'React, CSS', preview_color: '#e2d8ed' },
];

export function openDb(file, { seed = false } = {}) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT,
    project_date TEXT NOT NULL,
    summary TEXT,
    notes TEXT,
    tools TEXT,
    image_url TEXT,
    demo_url TEXT,
    repo_url TEXT,
    preview_color TEXT NOT NULL DEFAULT '#d8e1cf',
    published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`);
  // First run only: fill the diary with the three sample projects so it is not empty.
  if (seed && db.prepare('SELECT COUNT(*) AS n FROM projects').get().n === 0) {
    const insert = db.prepare('INSERT INTO projects (title, category, project_date, summary, notes, tools, preview_color) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const p of SAMPLES) insert.run(p.title, p.category, p.project_date, p.summary, p.notes, p.tools, p.preview_color);
  }
  return db;
}

/* ---------------- validation ---------------- */
const TEXT = { title: 80, category: 40, summary: 120, notes: 500, tools: 100 };
const isLink = (s) => { try { return ['http:', 'https:'].includes(new URL(s).protocol); } catch { return false; } };
const isUpload = (s) => /^\/api\/uploads\/[0-9a-f-]{36}\.(png|jpg|webp)$/.test(s);
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;

// Returns { data } or { error }. With partial=true only the fields that are present are checked.
export function parseProject(body, partial) {
  if (!body || typeof body !== 'object') return { error: 'Invalid request.' };
  const data = {};
  const text = (key) => (body[key] == null ? '' : typeof body[key] === 'string' ? body[key].trim() : null);

  for (const [key, max] of Object.entries(TEXT)) {
    if (!(key in body)) continue;
    const v = text(key);
    if (v === null || v.length > max) return { error: `${key} must be text of up to ${max} characters.` };
    data[key] = v || null;
  }
  for (const key of ['image_url', 'demo_url', 'repo_url']) {
    if (!(key in body)) continue;
    const v = text(key);
    if (v === null || v.length > 300) return { error: 'Links are too long.' };
    if (v && !(isLink(v) || (key === 'image_url' && isUpload(v)))) return { error: 'Links must start with https://' };
    data[key] = v || null;
  }
  if ('project_date' in body) {
    if (typeof body.project_date !== 'string' || !isDate(body.project_date)) return { error: 'Date is required.' };
    data.project_date = body.project_date;
  }
  if ('preview_color' in body) {
    if (typeof body.preview_color !== 'string' || !/^#[0-9a-f]{6}$/i.test(body.preview_color)) return { error: 'Colour must look like #d8e1cf.' };
    data.preview_color = body.preview_color;
  }
  if ('published' in body) {
    if (typeof body.published !== 'boolean') return { error: 'published must be true or false.' };
    data.published = body.published ? 1 : 0;
  }
  if (!partial) {
    if (!data.title) return { error: 'Title is required.' };
    if (!data.project_date) return { error: 'Date is required.' };
  } else if ('title' in data && !data.title) {
    return { error: 'Title is required.' };
  }
  return { data };
}

/* ---------------- sign-in tokens (no extra packages) ---------------- */
const SESSION_MS = 12 * 60 * 60 * 1000;
const sha = (s) => createHash('sha256').update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));

function sign(secret, payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`;
}
function verify(secret, token) {
  const [body, mac] = String(token).split('.');
  if (!body || !mac) return null;
  const want = createHmac('sha256', secret).update(body).digest();
  const got = Buffer.from(mac, 'base64url');
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    return payload.exp > Date.now() ? payload : null;
  } catch { return null; }
}

function makeLimiter(max, windowMs) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
    const hit = hits.get(req.ip) ?? { count: 0, reset: now + windowMs };
    hits.set(req.ip, hit);
    if (++hit.count > max) return res.status(429).json({ error: 'Too many attempts. Try again later.' });
    next();
  };
}

const IMAGE_TYPES = [
  { ext: 'png', test: (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) },
  { ext: 'jpg', test: (b) => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) },
  { ext: 'webp', test: (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' },
];

/* ---------------- routes ---------------- */
export function createProjectsRouter({ db, uploadDir, adminEmail, adminPassword, secret = randomBytes(32).toString('hex'), loginLimit = 10 }) {
  mkdirSync(uploadDir, { recursive: true });
  const r = express.Router();
  const out = (row) => ({ ...row, published: Boolean(row.published) });

  function dropImage(url) {
    const m = /^\/api\/uploads\/([0-9a-f-]{36}\.(?:png|jpg|webp))$/.exec(url || '');
    if (!m || db.prepare('SELECT 1 FROM projects WHERE image_url = ?').get(url)) return;
    try { unlinkSync(join(uploadDir, m[1])); } catch { /* already gone */ }
  }

  // Public
  r.get('/projects', (_req, res) => {
    res.json(db.prepare('SELECT * FROM projects WHERE published = 1 ORDER BY project_date ASC, id ASC').all().map(out));
  });
  r.use('/uploads', express.static(uploadDir, { index: false, maxAge: '7d', immutable: true }));

  // Sign in
  r.post('/admin/login', makeLimiter(loginLimit, 15 * 60 * 1000), express.json({ limit: '5kb' }), (req, res) => {
    if (!adminEmail || !adminPassword) {
      return res.status(503).json({ error: 'Admin login is not set up. Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env.' });
    }
    const { email = '', password = '' } = req.body ?? {};
    const okEmail = same(String(email).trim().toLowerCase(), adminEmail.toLowerCase());
    const okPassword = same(password, adminPassword);
    if (!(okEmail && okPassword)) return res.status(401).json({ error: 'Wrong email or password.' });
    res.json({ access_token: sign(secret, { exp: Date.now() + SESSION_MS }), expires_in: SESSION_MS / 1000, email: adminEmail });
  });

  // Everything below needs a valid token
  const admin = express.Router();
  admin.use((req, res, next) => {
    const token = req.get('authorization')?.replace(/^Bearer /, '') ?? '';
    if (!verify(secret, token)) return res.status(401).json({ error: 'Please sign in.' });
    next();
  });

  admin.post('/upload', express.raw({ type: ['image/png', 'image/jpeg', 'image/webp'], limit: '3mb' }), (req, res) => {
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(415).json({ error: 'Use a PNG, JPG or WebP image.' });
    const kind = IMAGE_TYPES.find((t) => t.test(req.body));
    if (!kind) return res.status(415).json({ error: 'That file is not a valid PNG, JPG or WebP image.' });
    const name = `${randomUUID()}.${kind.ext}`;
    writeFileSync(join(uploadDir, name), req.body, { flag: 'wx' });
    res.status(201).json({ url: `/api/uploads/${name}` });
  });

  admin.use(express.json({ limit: '20kb' }));
  admin.get('/projects', (_req, res) => {
    res.json(db.prepare('SELECT * FROM projects ORDER BY project_date DESC, id DESC').all().map(out));
  });
  admin.post('/projects', (req, res) => {
    const { data, error } = parseProject(req.body, false);
    if (error) return res.status(400).json({ error });
    const keys = Object.keys(data);
    const { lastInsertRowid } = db.prepare(`INSERT INTO projects (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`).run(...keys.map((k) => data[k]));
    res.status(201).json(out(db.prepare('SELECT * FROM projects WHERE id = ?').get(Number(lastInsertRowid))));
  });
  admin.patch('/projects/:id', (req, res) => {
    const id = Number(req.params.id);
    const before = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    if (!before) return res.status(404).json({ error: 'Project not found.' });
    const { data, error } = parseProject(req.body, true);
    if (error) return res.status(400).json({ error });
    const keys = Object.keys(data);
    if (keys.length) db.prepare(`UPDATE projects SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).run(...keys.map((k) => data[k]), id);
    if ('image_url' in data && data.image_url !== before.image_url) dropImage(before.image_url);
    res.json(out(db.prepare('SELECT * FROM projects WHERE id = ?').get(id)));
  });
  admin.delete('/projects/:id', (req, res) => {
    const id = Number(req.params.id);
    const before = db.prepare('SELECT image_url FROM projects WHERE id = ?').get(id);
    if (!before) return res.status(404).json({ error: 'Project not found.' });
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    dropImage(before.image_url);
    res.status(204).end();
  });

  r.use('/admin', admin);
  return r;
}
