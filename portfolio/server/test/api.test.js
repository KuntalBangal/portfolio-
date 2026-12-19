import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

let server, base;
before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('hero endpoint returns the content shown in the design', async () => {
  const res = await fetch(`${base}/api/hero`);
  assert.equal(res.status, 200);
  const hero = await res.json();
  assert.equal(hero.name, 'Your Name');
  assert.equal(hero.quote.text, 'Well done is better than well said.');
});

test('health responds and unknown API routes are 404', async () => {
  assert.equal((await fetch(`${base}/api/health`)).status, 200);
  assert.equal((await fetch(`${base}/api/nope`)).status, 404);
});
