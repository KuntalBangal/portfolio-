import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { openDb } from './projects.js';

const { PORT = 4000, ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET, TRUST_PROXY = 0 } = process.env;
const dataDir = process.env.DATA_DIR || fileURLToPath(new URL('../data/', import.meta.url));

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) console.warn('ADMIN_EMAIL / ADMIN_PASSWORD are not set in server/.env, so the admin page cannot sign in.');
else if (ADMIN_PASSWORD.length < 10) console.warn('ADMIN_PASSWORD is short. Use at least 10 characters.');

const app = createApp({
  db: openDb(join(dataDir, 'portfolio.db'), { seed: true }),
  uploadDir: join(dataDir, 'uploads'),
  adminEmail: ADMIN_EMAIL,
  adminPassword: ADMIN_PASSWORD,
  secret: SESSION_SECRET || undefined,
  trustProxy: Number(TRUST_PROXY),
});
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
