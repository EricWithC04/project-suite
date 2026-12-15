import { identityPersistenceModule } from '../identity/persistence';
import { createDatabase, getDatabase } from './database';
import { MigrationRunner } from './migration-runner';
import type { PersistenceModule } from './types';

/**
 * Los módulos se declaran estáticamente.
 *
 * Al incorporar un módulo, agregarlo aquí respetando el orden de dependencias:
 * primero se registran sus modelos y luego se ejecutan sus migraciones.
 */
const modules: PersistenceModule[] = [identityPersistenceModule];

let initialized = false;

/**
 * Inicializa la conexión, registra los modelos de los módulos y aplica
 * las migraciones pendientes. Debe completarse antes de habilitar operaciones.
 */
export async function initializePersistence() {
  if (initialized) {
    return;
  }

  const database = createDatabase();

  await database.authenticate();

  await database.query('PRAGMA foreign_keys = ON;');
  await database.query('PRAGMA journal_mode = WAL;');
  await database.query('PRAGMA busy_timeout = 5000;');

  for (const module of modules) {
    module.registerModels?.(getDatabase());
  }

  await new MigrationRunner(database).run(modules);

  initialized = true;
}

export function isPersistenceInitialized() {
  return initialized;
}
