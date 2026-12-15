import type { User, UserRecord } from './types';

export function toPublicUser(record: UserRecord): User {
  return {
    id: record.id,
    username: record.username,
    mustChangePassword: record.mustChangePassword,
    isActive: record.isActive,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}
