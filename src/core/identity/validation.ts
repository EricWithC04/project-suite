import { IdentityError } from './types';

const USERNAME_PATTERN = /^[a-z0-9._-]{3,32}$/;
const MIN_PASSWORD_LENGTH = 8;

export function normalizeUsername(value: unknown) {
  if (typeof value !== 'string') {
    throw new IdentityError(
      'INVALID_USERNAME',
      'El nombre de usuario no es válido.',
    );
  }

  const username = value.trim().toLowerCase();

  if (!USERNAME_PATTERN.test(username)) {
    throw new IdentityError(
      'INVALID_USERNAME',
      'El usuario debe tener entre 3 y 32 caracteres: letras, números, punto, guion o guion bajo.',
    );
  }

  return username;
}

export function requirePassword(value: unknown, label = 'La contraseña') {
  if (typeof value !== 'string' || value.length < MIN_PASSWORD_LENGTH) {
    throw new IdentityError(
      'INVALID_PASSWORD',
      `${label} debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    );
  }

  return value;
}

export function requireText(value: unknown, label: string) {
  if (typeof value !== 'string') {
    throw new IdentityError('INVALID_PASSWORD', `${label} no es válida.`);
  }

  return value;
}
