import { verifyPassword } from '../password';
import type { IUserRepository } from '../repositories/user.repository';
import type { LoginInput, LoginResponse, User } from '../types';
import { IdentityError } from '../types';
import { toPublicUser } from '../user.mapper';
import { normalizeUsername, requireText } from '../validation';
import type { SessionService } from './session.service';
import type { UserService } from './user.service';

/**
 * Verificación de credenciales y administración de la sesión activa.
 */
export class AuthenticationService {
  constructor(
    private readonly repository: IUserRepository,
    private readonly sessions: SessionService,
    private readonly users: UserService,
  ) {}

  async login(input: LoginInput): Promise<LoginResponse> {
    const username = normalizeUsername(input.username);
    const password = requireText(input.password, 'La contraseña');
    const user = await this.repository.findByUsername(username);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new IdentityError(
        'INVALID_CREDENTIALS',
        'Usuario o contraseña incorrectos.',
      );
    }

    if (!user.isActive) {
      throw new IdentityError(
        'USER_INACTIVE',
        'El usuario se encuentra desactivado.',
      );
    }

    const publicUser = toPublicUser(user);
    this.sessions.start(publicUser);

    return {
      user: publicUser,
      requiresPasswordChange: user.mustChangePassword,
    };
  }

  logout() {
    this.sessions.clear();
  }

  getCurrentUser(): User | null {
    return this.sessions.getCurrentUser();
  }

  async changePassword(currentPassword: string, newPassword: string) {
    const currentUser = this.sessions.getCurrentUser();

    if (!currentUser) {
      throw new IdentityError(
        'NO_SESSION',
        'No hay una sesión activa para cambiar la contraseña.',
      );
    }

    const updated = await this.users.changePassword(
      currentUser.id,
      currentPassword,
      newPassword,
    );

    this.sessions.updateUser(updated);
    return updated;
  }
}
