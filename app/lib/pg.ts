/**
 * app/lib/pg.ts
 *
 * PostgreSQL connection pool.
 * Primary database driver for Docker/self-hosted deployments.
 * Reads DATABASE_URL from environment; gracefully no-ops if unset.
 */

import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL || '';

export const isPgConfigured = Boolean(
  DATABASE_URL &&
  DATABASE_URL !== 'postgresql://postgres:yourpassword@localhost:5432/postgres'
);

let _pool: Pool | null = null;

function getPool(): Pool {
  if (!_pool) {
    if (!isPgConfigured) {
      throw new Error('DATABASE_URL is not configured. Set it in your environment.');
    }
    _pool = new Pool({
      connectionString: DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      ssl: DATABASE_URL.includes('supabase.co')
        ? { rejectUnauthorized: false }
        : false,
    });

    _pool.on('error', (err: Error) => {
      console.error('[pg] Unexpected pool error:', err.message);
    });
  }
  return _pool;
}

/**
 * Execute a parameterised SQL query against the primary PostgreSQL pool.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  const pool = getPool();
  return pool.query<T>(sql, params);
}

/**
 * Obtain a dedicated client for transaction use.
 * Always call client.release() in a finally block.
 */
export async function getClient(): Promise<PoolClient> {
  return getPool().connect();
}

/**
 * Run a callback inside a BEGIN/COMMIT transaction.
 * Automatically rolls back on error.
 */
export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
