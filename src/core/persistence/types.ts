import type { QueryInterface, Sequelize, Transaction } from 'sequelize';

/**
 * Migración definida por un módulo.
 *
 * El nombre debe ser único en toda la aplicación (por ejemplo
 * `stock/001-create-categories`) y determinar el orden dentro del módulo.
 */
export interface Migration {
  name: string;
  up(queryInterface: QueryInterface, transaction: Transaction): Promise<void>;
  down(queryInterface: QueryInterface, transaction: Transaction): Promise<void>;
}

/**
 * Módulo que participa en la persistencia.
 *
 * El orden del arreglo de módulos se utiliza como orden de dependencias:
 * los modelos se registran y las migraciones se ejecutan respetando ese orden.
 */
export interface PersistenceModule {
  id: string;
  registerModels?(sequelize: Sequelize): void;
  migrations: Migration[];
}
