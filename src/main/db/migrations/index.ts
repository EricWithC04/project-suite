import type { DatabaseSync } from 'node:sqlite';
import initialMigration from './0001_app_metadata.sql?raw';

interface Migration {
  version: string;
  sql: string;
}

const migrations: Migration[] = [
  { version: '0001_app_metadata', sql: initialMigration },
];

export function applyMigrations(database: DatabaseSync) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);

  const findMigration = database.prepare(
    'SELECT version FROM schema_migrations WHERE version = ?',
  );
  const recordMigration = database.prepare(
    'INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)',
  );
  const applied: string[] = [];

  for (const migration of migrations) {
    const existing = findMigration.get(migration.version);

    if (existing) {
      continue;
    }

    database.exec('BEGIN IMMEDIATE');

    try {
      database.exec(migration.sql);
      recordMigration.run(migration.version, new Date().toISOString());
      database.exec('COMMIT');
      applied.push(migration.version);
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  }

  return applied;
}
