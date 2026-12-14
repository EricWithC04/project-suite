import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { app } from 'electron';
import { applyMigrations } from './migrations';

let database: DatabaseSync | null = null;
let resolvedDatabasePath: string | null = null;

export function resolveDatabasePath() {
  const fileName = app.isPackaged
    ? 'suite-project.sqlite'
    : 'suite-project.dev.sqlite';
  return path.join(app.getPath('userData'), 'data', fileName);
}

export function openDatabase() {
  if (database) {
    return database;
  }

  const databasePath = resolveDatabasePath();
  mkdirSync(path.dirname(databasePath), { recursive: true });

  const connection = new DatabaseSync(databasePath);
  connection.exec('PRAGMA foreign_keys = ON;');
  connection.exec('PRAGMA journal_mode = WAL;');
  connection.exec('PRAGMA busy_timeout = 5000;');
  applyMigrations(connection);

  database = connection;
  resolvedDatabasePath = databasePath;

  return connection;
}

export function getDatabase() {
  if (!database) {
    throw new Error('La base de datos no está inicializada.');
  }

  return database;
}

export function getDatabasePath() {
  return resolvedDatabasePath ?? resolveDatabasePath();
}

export function closeDatabase() {
  database?.close();
  database = null;
  resolvedDatabasePath = null;
}
