import { betterAuth } from 'better-auth';
import dotenv from 'dotenv';
import { pool } from './db.js';

dotenv.config({ quiet: true });

export const auth = betterAuth({
  database: pool,
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || `http://localhost:${process.env.PORT || 4000}`,
  // The Vite dev server (5173) proxies /api to this server (4000), but the
  // browser's Origin header still reads 5173 — trust it in dev. In
  // production the app is served from a single origin, so only baseURL applies.
  trustedOrigins:
    process.env.NODE_ENV === 'production' ? undefined : ['http://localhost:5173'],
  emailAndPassword: {
    enabled: true,
  },
  // Render (and most PaaS hosts) sit behind a reverse proxy, so the real
  // client IP arrives via X-Forwarded-For rather than the socket address.
  // Without this, Better Auth can't tell users apart for rate limiting and
  // falls back to one shared bucket for everyone.
  advanced: {
    ipAddress: {
      ipAddressHeaders: ['x-forwarded-for'],
    },
  },
});
