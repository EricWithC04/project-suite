import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { backup as sqliteBackup, DatabaseSync } from 'node:sqlite';

export async function createDatabaseBackup(
  database: DatabaseSync,
  destination: string,
) {
  mkdirSync(path.dirname(destination), { recursive: true });

  if (typeof sqliteBackup === 'function') {
    try {
      await sqliteBackup(database, destination);
      return;
    } catch {
      // Algunas versiones de Node exponen la función pero no la implementan.
    }
  }

  database.prepare('VACUUM INTO ?').run(destination);
}

export function verifyDatabaseBackup(databasePath: string) {
  const backup = new DatabaseSync(databasePath, { readOnly: true });

  try {
    const version = backup
      .prepare('SELECT sqlite_version() AS version')
      .get() as { version: string };
    const integrity = backup.prepare('PRAGMA integrity_check').get() as {
      integrity_check: string;
    };

    return {
      sqliteVersion: version.version,
      integrity: integrity.integrity_check,
    };
  } finally {
    backup.close();
  }
}
