import type { User } from '../types';

export interface Session {
  user: User;
  startedAt: Date;
}

/**
 * Sesión local en memoria. Se pierde al cerrar la aplicación o al hacer logout.
 */
export class SessionService {
  private current: Session | null = null;

  start(user: User) {
    this.current = { user, startedAt: new Date() };
    return this.current;
  }

  getCurrentUser() {
    return this.current?.user ?? null;
  }

  getSession() {
    return this.current;
  }

  updateUser(user: User) {
    if (this.current) {
      this.current = { ...this.current, user };
    }
  }

  clear() {
    this.current = null;
  }
}
