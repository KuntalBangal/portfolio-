import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../src/app.js';
import { openDb } from '../src/projects.js';

let server, base, token, uploadDir;
const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(32)]);

before(async () => {
  uploadDir = mkdtempSync(join(tmpdir(), 'pd-'));
  const app = createApp({ db: openDb(':memory:'), uploadDir, adminEmail: 'Me@Example.com', adminPassword: 'a-long-password', secret: 's', loginLimit: 6 });
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

const call = (method, path, body, headers = {}) => fetch(`${base}/${path}`, {
  method, headers: { ...(body && !Buffer.isBuffer(body) ? { 'content-type': 'application/json' } : {}), ...headers },
  body: body ? (Buffer.isBuffer(body) ? body : JSON.stringify(body)) : undefined,
});
const authed = (method, path, body, headers) => call(method, path, body, { authorization: `Bearer ${token}`, ...headers });
const mine = { title: 'Mine', project_date: '2026-05-01' };

test('sign in: wrong password fails, right one works, admin routes need a token', async () => {
  assert.equal((await call('POST', 'admin/login', { email: 'me@example.com', password: 'nope' })).status, 401);
  assert.equal((await call('GET', 'admin/projects')).status, 401);
  assert.equal((await call('GET', 'admin/projects', null, { authorization: 'Bearer abc.def' })).status, 401);
  const res = await call('POST', 'admin/login', { email: 'me@example.com', password: 'a-long-password' });
  assert.equal(res.status, 200);
  const body = await res.json();
  token = body.access_token;
  assert.equal((await authed('GET', 'admin/projects')).status, 200);
  // a token with a changed body is rejected
  const [, mac] = token.split('.');
  const forged = `${Buffer.from(JSON.stringify({ exp: Date.now() + 1e9 })).toString('base64url')}.${mac}`;
  assert.equal((await call('GET', 'admin/projects', null, { authorization: `Bearer ${forged}` })).status, 401);
});

test('create, validate, list, hide, edit, delete', async () => {
  assert.equal((await authed('POST', 'admin/projects', { title: '' , project_date: '2026-05-01' })).status, 400);
  assert.equal((await authed('POST', 'admin/projects', { ...mine, demo_url: 'javascript:alert(1)' })).status, 400);
  assert.equal((await authed('POST', 'admin/projects', { ...mine, project_date: '2026-02-31' })).status, 400);
  assert.equal((await authed('POST', 'admin/projects', { ...mine, image_url: '/api/uploads/../../etc/passwd' })).status, 400);

  const a = await (await authed('POST', 'admin/projects', { ...mine, tools: 'Figma, React', summary: '' })).json();
  const b = await (await authed('POST', 'admin/projects', { title: 'Earlier', project_date: '2026-01-01' })).json();
  assert.equal(a.published, true);
  assert.equal(a.summary, null);

  // public list: only published, oldest first
  assert.deepEqual((await (await call('GET', 'projects')).json()).map((p) => p.title), ['Earlier', 'Mine']);
  await authed('PATCH', `admin/projects/${a.id}`, { published: false });
  assert.deepEqual((await (await call('GET', 'projects')).json()).map((p) => p.title), ['Earlier']);
  assert.equal((await (await authed('GET', 'admin/projects')).json()).length, 2);

  const edited = await (await authed('PATCH', `admin/projects/${b.id}`, { title: 'Renamed' })).json();
  assert.equal(edited.title, 'Renamed');
  assert.equal(edited.project_date, '2026-01-01');
  assert.equal((await authed('PATCH', 'admin/projects/9999', { title: 'x' })).status, 404);
  assert.equal((await authed('DELETE', `admin/projects/${a.id}`)).status, 204);
  assert.equal((await authed('DELETE', `admin/projects/${a.id}`)).status, 404);
});

test('upload: checks the real file type, serves it, and removes it with its project', async () => {
  assert.equal((await authed('POST', 'admin/upload', Buffer.from('<script>'), { 'content-type': 'image/png' })).status, 415);
  assert.equal((await authed('POST', 'admin/upload', Buffer.from('hello'), { 'content-type': 'text/html' })).status, 415);
  assert.equal((await call('POST', 'admin/upload', png, { 'content-type': 'image/png' })).status, 401);
  assert.equal((await authed('POST', 'admin/upload', Buffer.alloc(3.5 * 1024 * 1024), { 'content-type': 'image/png' })).status, 413);

  const { url } = await (await authed('POST', 'admin/upload', png, { 'content-type': 'image/png' })).json();
  assert.match(url, /^\/api\/uploads\/[0-9a-f-]{36}\.png$/);
  assert.equal((await fetch(`${base.replace('/api', '')}${url}`)).status, 200);

  const p = await (await authed('POST', 'admin/projects', { ...mine, image_url: url })).json();
  assert.equal(readdirSync(uploadDir).length, 1);
  await authed('DELETE', `admin/projects/${p.id}`);
  assert.equal(readdirSync(uploadDir).length, 0);
});

test('login is rate limited', async () => {
  let last;
  for (let i = 0; i < 8; i++) last = (await call('POST', 'admin/login', { email: 'x', password: 'y' })).status;
  assert.equal(last, 429);
});
