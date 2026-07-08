import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.warn(
    'DATABASE_URL is not set. Copy .env.example to .env and set it to your Neon connection string.'
  );
}

// Neon requires TLS; rejectUnauthorized: false avoids local CA-chain issues
// while keeping the connection encrypted.
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
