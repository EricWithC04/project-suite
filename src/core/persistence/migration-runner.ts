import { DataTypes, QueryTypes } from 'sequelize';
import type { Sequelize } from 'sequelize';
import type { Migration, PersistenceModule } from './types';

const MIGRATIONS_TABLE = 'schema_migrations';

interface AppliedMigrationRow {
  version: string;
}

/**
 * Ejecuta las migraciones registradas por los módulos y lleva el control
 * de cuáles ya fueron aplicadas.
 */
export class MigrationRunner {
  constructor(private readonly sequelize: Sequelize) {}

  async run(modules: PersistenceModule[]) {
    const migrations = this.collectMigrations(modules);
    this.assertUniqueNames(migrations);

    const queryInterface = this.sequelize.getQueryInterface();

    if (!(await queryInterface.tableExists(MIGRATIONS_TABLE))) {
      await queryInterface.createTable(MIGRATIONS_TABLE, {
        version: {
          type: DataTypes.STRING,
          primaryKey: true,
          allowNull: false,
        },
        applied_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
      });
    }

    const appliedRows = await this.sequelize.query<AppliedMigrationRow>(
      `SELECT version FROM ${MIGRATIONS_TABLE}`,
      { type: QueryTypes.SELECT },
    );
    const applied = new Set(appliedRows.map((row) => row.version));
    const executed: string[] = [];

    for (const migration of migrations) {
      if (applied.has(migration.name)) {
        continue;
      }

      await this.sequelize.transaction(async (transaction) => {
        await migration.up(queryInterface, transaction);

        await queryInterface.bulkInsert(
          MIGRATIONS_TABLE,
          [{ version: migration.name, applied_at: new Date() }],
          { transaction },
        );
      });

      executed.push(migration.name);
    }

    return executed;
  }

  private collectMigrations(modules: PersistenceModule[]) {
    return modules.flatMap((module) => module.migrations);
  }

  private assertUniqueNames(migrations: Migration[]) {
    const names = new Set<string>();

    for (const migration of migrations) {
      if (names.has(migration.name)) {
        throw new Error(
          `La migración "${migration.name}" está registrada más de una vez.`,
        );
      }

      names.add(migration.name);
    }
  }
}
