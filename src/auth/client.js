import { createAuthClient } from 'better-auth/react';

// Same-origin: the Vite dev proxy forwards /api/auth to the Express server,
// and in production the same server serves both. No baseURL override needed.
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
