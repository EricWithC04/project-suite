import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import { Sequelize } from 'sequelize';

let database: Sequelize | null = null;
let storagePath: string | null = null;

/**
 * Ruta del archivo SQLite dentro del directorio de datos de la aplicación.
 */
export function resolveDatabasePath() {
  const fileName = app.isPackaged
    ? 'suite-project.sqlite'
    : 'suite-project.dev.sqlite';

  return path.join(app.getPath('userData'), 'data', fileName);
}

/**
 * Crea la única instancia de Sequelize compartida por Core y módulos.
 */
export function createDatabase() {
  if (database) {
    return database;
  }

  const databasePath = resolveDatabasePath();
  mkdirSync(path.dirname(databasePath), { recursive: true });

  database = new Sequelize({
    dialect: 'sqlite',
    storage: databasePath,
    logging: false,
  });
  storagePath = databasePath;

  return database;
}

/**
 * Devuelve la instancia compartida. Falla si la persistencia no fue inicializada.
 */
export function getDatabase() {
  if (!database) {
    throw new Error('La base de datos no está inicializada.');
  }

  return database;
}

export function getDatabasePath() {
  return storagePath ?? resolveDatabasePath();
}

export async function closeDatabase() {
  if (!database) {
    return;
  }

  await database.close();
  database = null;
  storagePath = null;
}
