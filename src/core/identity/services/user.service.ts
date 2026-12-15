import { hashPassword, verifyPassword } from '../password';
import type { IUserRepository } from '../repositories/user.repository';
import type { CreateUserInput, UpdateUserInput } from '../types';
import { IdentityError } from '../types';
import { toPublicUser } from '../user.mapper';
import { normalizeUsername, requirePassword, requireText } from '../validation';

/**
 * Administración de usuarios locales.
 */
export class UserService {
  constructor(private readonly repository: IUserRepository) {}

  count() {
    return this.repository.count();
  }

  async list() {
    const users = await this.repository.list();
    return users.map((user) => toPublicUser(user));
  }

  async findById(id: number) {
    const user = await this.repository.findById(id);

    if (!user) {
      throw new IdentityError('USER_NOT_FOUND', 'El usuario no existe.');
    }

    return toPublicUser(user);
  }

  async create(input: CreateUserInput) {
    const username = normalizeUsername(input.username);
    const password = requirePassword(input.password);
    const existing = await this.repository.findByUsername(username);

    if (existing) {
      throw new IdentityError(
        'USERNAME_TAKEN',
        'El nombre de usuario ya está en uso.',
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await this.repository.create({
      username,
      passwordHash,
      mustChangePassword: input.mustChangePassword ?? true,
    });

    return toPublicUser(user);
  }

  async update(id: number, input: UpdateUserInput) {
    const current = await this.repository.findById(id);

    if (!current) {
      throw new IdentityError('USER_NOT_FOUND', 'El usuario no existe.');
    }

    const data: UpdateUserInput = {};

    if (input.username !== undefined) {
      data.username = normalizeUsername(input.username);
    }

    if (input.isActive !== undefined) {
      data.isActive = Boolean(input.isActive);
    }

    if (data.username && data.username !== current.username) {
      const existing = await this.repository.findByUsername(data.username);

      if (existing) {
        throw new IdentityError(
          'USERNAME_TAKEN',
          'El nombre de usuario ya está en uso.',
        );
      }
    }

    const updated = await this.repository.update(id, data);

    if (!updated) {
      throw new IdentityError('USER_NOT_FOUND', 'El usuario no existe.');
    }

    return toPublicUser(updated);
  }

  async changePassword(
    id: number,
    currentPassword: string,
    newPassword: string,
  ) {
    const user = await this.repository.findById(id);

    if (!user) {
      throw new IdentityError('USER_NOT_FOUND', 'El usuario no existe.');
    }

    const isValid = await verifyPassword(
      requireText(currentPassword, 'La contraseña actual'),
      user.passwordHash,
    );

    if (!isValid) {
      throw new IdentityError(
        'INVALID_PASSWORD',
        'La contraseña actual no es correcta.',
      );
    }

    const passwordHash = await hashPassword(
      requirePassword(newPassword, 'La nueva contraseña'),
    );
    const updated = await this.repository.updatePassword(
      id,
      passwordHash,
      false,
    );

    if (!updated) {
      throw new IdentityError('USER_NOT_FOUND', 'El usuario no existe.');
    }

    return toPublicUser(updated);
  }
}
