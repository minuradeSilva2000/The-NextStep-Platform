import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = (process.env.DATABASE_URL || '').replace(
  'sslmode=require',
  'sslmode=verify-full'
);

export const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (_err) => {
  console.error('[database] Unexpected error on idle client', _err);
  process.exit(-1);
});

export const query = (text: string, params?: unknown[]) => pool.query(text, params);
