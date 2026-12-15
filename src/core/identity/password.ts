import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

/**
 * Genera un hash con scrypt de node:crypto en el formato `scrypt:<salt>:<hash>`.
 */
export async function hashPassword(password: string) {
  const salt = randomBytes(SALT_LENGTH).toString('hex');
  const derived = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;

  return `scrypt:${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [algorithm, salt, hash] = stored.split(':');

  if (algorithm !== 'scrypt' || !salt || !hash) {
    return false;
  }

  const expected = Buffer.from(hash, 'hex');
  const derived = (await scryptAsync(
    password,
    salt,
    expected.length,
  )) as Buffer;

  return (
    expected.length === derived.length && timingSafeEqual(expected, derived)
  );
}
