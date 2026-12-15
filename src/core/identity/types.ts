export interface User {
  id: number;
  username: string;
  mustChangePassword: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Representación interna del usuario. Nunca debe exponerse fuera de Identity.
 */
export interface UserRecord extends User {
  passwordHash: string;
}

export interface CreateUserInput {
  username: string;
  password: string;
  mustChangePassword?: boolean;
}

export interface UpdateUserInput {
  username?: string;
  isActive?: boolean;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface LoginResponse {
  user: User;
  requiresPasswordChange: boolean;
}

export type IdentityErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'USER_INACTIVE'
  | 'USERNAME_TAKEN'
  | 'USER_NOT_FOUND'
  | 'INVALID_PASSWORD'
  | 'INVALID_USERNAME'
  | 'SETUP_NOT_ALLOWED'
  | 'NO_SESSION';

export class IdentityError extends Error {
  constructor(
    readonly code: IdentityErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'IdentityError';
  }
}
