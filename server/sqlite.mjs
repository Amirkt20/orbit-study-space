import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';

/* Adapt the subset of D1 used by Orbit to SQLite. Shared query and transaction code stays in the Worker. */
export function database(filename = ':memory:') {
  const sql = new DatabaseSync(filename);
  sql.exec('PRAGMA foreign_keys=ON;PRAGMA busy_timeout=5000;PRAGMA journal_mode=WAL;');
  sql.exec('CREATE TABLE IF NOT EXISTS applied (file TEXT PRIMARY KEY NOT NULL);');
  const migrations = new URL('../drizzle/', import.meta.url);
  for (const name of readdirSync(migrations)
    .filter((n) => n.endsWith('.sql'))
    .sort()) {
    if (sql.prepare('SELECT 1 FROM applied WHERE file=?').get(name)) continue;
    sql.exec('BEGIN IMMEDIATE');
    try {
      sql.exec(readFileSync(new URL(name, migrations), 'utf8'));
      sql.prepare('INSERT INTO applied VALUES (?)').run(name);
      sql.exec('COMMIT');
    } catch (error) {
      sql.exec('ROLLBACK');
      throw error;
    }
  }
  return {
    prepare(text) {
      return {
        bind(...args) {
          const stmt = sql.prepare(text);
          return {
            first: () => stmt.get(...args),
            all: () => ({ results: stmt.all(...args) }),
            run: () => ({ meta: stmt.run(...args) }),
          };
        },
      };
    },
    batch(statements) {
      sql.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map((stmt) => stmt.run());
        sql.exec('COMMIT');
        return results;
      } catch (e) {
        sql.exec('ROLLBACK');
        throw e;
      }
    },
    close: () => sql.close(),
  };
}
