import 'server-only';
import { drizzle as pgDrizzle } from 'drizzle-orm/postgres-js';
import { drizzle as liteDrizzle } from 'drizzle-orm/pglite';
import postgres from 'postgres';
import * as schema from './schema';
import { BOOTSTRAP_SQL } from './bootstrap';

type DB = ReturnType<typeof pgDrizzle<typeof schema>>;
const g = globalThis as unknown as { __jbdb?: Promise<DB> };

/** PostgreSQL when DATABASE_URL is set; otherwise an embedded Postgres (PGlite) in ./.data for local development. */
async function connect(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const sql = postgres(url, { max: 5, prepare: false });
    await sql.unsafe(BOOTSTRAP_SQL);
    return pgDrizzle(sql, { schema });
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const dir = process.env.PGLITE_DIR || './.data/pglite';
  (await import('node:fs')).mkdirSync(dir, { recursive: true });
  const lite = new PGlite(dir);
  await lite.exec(BOOTSTRAP_SQL);
  return liteDrizzle(lite, { schema }) as unknown as DB;
}
export const db = () => (g.__jbdb ??= connect());
export { schema };
