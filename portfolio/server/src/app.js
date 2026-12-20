import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createProjectsRouter } from './projects.js';


const here = (p) => fileURLToPath(new URL(p, import.meta.url));

// options: { db, uploadDir, adminEmail, adminPassword, secret, trustProxy }
// Without `db` only the hero endpoints run.
export function createApp(options = {}) {
  const app = express();
    app.use(cors({
    origin: [
      'https://portfolio-olive-phi-16.vercel.app'
    ],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  }));
  app.set('trust proxy', options.trustProxy ?? 0);
  app.use(helmet({
    contentSecurityPolicy: {
     directives: {
    'connect-src': [
      "'self'",
      'https://portfolio-production-0ff9919a.up.railway.app'
    ],
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    'font-src': ["'self'", 'https://fonts.gstatic.com'],
    'img-src': ["'self'", 'data:', 'https:'],
    'upgrade-insecure-requests': null,
    },
    },
  }));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  // Read on each request, so edits to hero.json show on refresh.
  app.get('/api/hero', (_req, res) => res.json(JSON.parse(readFileSync(here('../content/hero.json'), 'utf8'))));
  if (options.db) app.use('/api', createProjectsRouter(options));
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

  // In production the API also serves the built React app (and /admin).
  const dist = here('../../client/dist');
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.use((req, res, next) => (req.method === 'GET' ? res.sendFile(join(dist, 'index.html')) : next()));
  }

  app.use((err, _req, res, _next) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    const error = status >= 500 ? 'Something went wrong.' : err.type === 'entity.too.large' ? 'Image must be under 3 MB.' : 'Invalid request.';
    res.status(status).json({ error });
  });
  return app;
}
