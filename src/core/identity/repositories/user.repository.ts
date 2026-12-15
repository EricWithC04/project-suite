import type { Transaction } from 'sequelize';
import { UserModel } from '../models/user.model';
import type { UserRecord } from '../types';

export interface CreateUserData {
  username: string;
  passwordHash: string;
  mustChangePassword: boolean;
}

export interface UpdateUserData {
  username?: string;
  isActive?: boolean;
}

export interface IUserRepository {
  findById(id: number, transaction?: Transaction): Promise<UserRecord | null>;
  findByUsername(
    username: string,
    transaction?: Transaction,
  ): Promise<UserRecord | null>;
  list(): Promise<UserRecord[]>;
  count(): Promise<number>;
  create(data: CreateUserData, transaction?: Transaction): Promise<UserRecord>;
  update(
    id: number,
    data: UpdateUserData,
    transaction?: Transaction,
  ): Promise<UserRecord | null>;
  updatePassword(
    id: number,
    passwordHash: string,
    mustChangePassword: boolean,
    transaction?: Transaction,
  ): Promise<UserRecord | null>;
}

export class UserRepository implements IUserRepository {
  async findById(id: number, transaction?: Transaction) {
    const user = await UserModel.findByPk(id, { transaction });
    return user ? this.toRecord(user) : null;
  }

  async findByUsername(username: string, transaction?: Transaction) {
    const user = await UserModel.findOne({ where: { username }, transaction });
    return user ? this.toRecord(user) : null;
  }

  async list() {
    const users = await UserModel.findAll({ order: [['username', 'ASC']] });
    return users.map((user) => this.toRecord(user));
  }

  count() {
    return UserModel.count();
  }

  async create(data: CreateUserData, transaction?: Transaction) {
    const user = await UserModel.create(data, { transaction });
    return this.toRecord(user);
  }

  async update(id: number, data: UpdateUserData, transaction?: Transaction) {
    const user = await UserModel.findByPk(id, { transaction });

    if (!user) {
      return null;
    }

    await user.update(data, { transaction });
    return this.toRecord(user);
  }

  async updatePassword(
    id: number,
    passwordHash: string,
    mustChangePassword: boolean,
    transaction?: Transaction,
  ) {
    const user = await UserModel.findByPk(id, { transaction });

    if (!user) {
      return null;
    }

    await user.update({ passwordHash, mustChangePassword }, { transaction });
    return this.toRecord(user);
  }

  private toRecord(user: UserModel): UserRecord {
    return {
      id: user.id,
      username: user.username,
      passwordHash: user.passwordHash,
      mustChangePassword: user.mustChangePassword,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
