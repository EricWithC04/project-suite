import { DataTypes } from 'sequelize';
import type { QueryInterface, Transaction } from 'sequelize';
import type { Migration } from '../../persistence/types';

export const createUsersMigration: Migration = {
  name: 'identity/001-create-users',

  async up(queryInterface: QueryInterface, transaction: Transaction) {
    await queryInterface.createTable(
      'users',
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        username: {
          type: DataTypes.STRING(32),
          allowNull: false,
          unique: true,
        },
        password_hash: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        must_change_password: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
      },
      { transaction },
    );
  },

  async down(queryInterface: QueryInterface, transaction: Transaction) {
    await queryInterface.dropTable('users', { transaction });
  },
};
