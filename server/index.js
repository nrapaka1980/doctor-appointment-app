import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './auth.js';
import treatmentsRouter from './routes/treatments.js';
import doctorsRouter from './routes/doctors.js';
import appointmentsRouter from './routes/appointments.js';

dotenv.config({ quiet: true });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 4000;
const distPath = path.join(__dirname, '..', 'dist');

// Render terminates TLS and proxies requests to this process, so trust its
// X-Forwarded-* headers for the real client IP/protocol.
app.set('trust proxy', 1);

// Better Auth needs the raw request body, so its handler must be mounted
// before express.json() runs.
app.all('/api/auth/*splat', toNodeHandler(auth));

app.use(express.json());

app.use('/api/treatments', treatmentsRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/appointments', appointmentsRouter);

// Serves the built React app. In dev, the Vite dev server (port 5173)
// serves the frontend directly and proxies /api here — this static
// block only matters once `npm run build` has produced dist/.
app.use(express.static(distPath));

// Catch-all SPA fallback. Deliberately unpathed (rather than app.get('*', ...))
// since Express 5's path-to-regexp no longer accepts a bare '*' pattern.
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) next(err);
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
