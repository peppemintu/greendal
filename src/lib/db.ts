import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import * as schema from './schema';

const file = process.env.DATABASE_PATH ?? path.join(process.cwd(), 'data', 'greendal.db');
fs.mkdirSync(path.dirname(file), { recursive: true });

const globalForDb = globalThis as unknown as { __greendalDb?: Database.Database };
const sqlite = globalForDb.__greendalDb ?? new Database(file);
if (process.env.NODE_ENV !== 'production') globalForDb.__greendalDb = sqlite;

/**
 * Switching a database to WAL needs an exclusive lock, and SQLite returns
 * SQLITE_BUSY for that straight away instead of waiting out the usual busy
 * timeout. `next build` loads this module in several workers at once, all
 * opening the same brand-new file, so one of them would lose the race and
 * fail the whole build ("database is locked"). WAL is stored in the file,
 * so skip the switch when it's already on, and retry briefly when it isn't.
 */
function enableWal(database: Database.Database) {
  for (let attempt = 0; ; attempt++) {
    try {
      if (database.pragma('journal_mode', { simple: true }) !== 'wal') {
        database.pragma('journal_mode = WAL');
      }
      return;
    } catch (error) {
      const busy = (error as { code?: string }).code === 'SQLITE_BUSY';
      if (!busy || attempt >= 50) throw error;
      // Synchronous 100 ms pause — this runs at module load, before anything is async.
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
  }
}

enableWal(sqlite);
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });
export { sqlite };
