import type { Sequelize, Transaction } from 'sequelize';

/**
 * Administra transacciones compartidas entre repositorios de distintos módulos.
 */
export class TransactionManager {
  constructor(private readonly sequelize: Sequelize) {}

  execute<T>(callback: (transaction: Transaction) => Promise<T>): Promise<T> {
    return this.sequelize.transaction(callback);
  }
}
