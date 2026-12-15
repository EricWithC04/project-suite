import { UserRepository } from './repositories/user.repository';
import { AuthenticationService } from './services/authentication.service';
import { SessionService } from './services/session.service';
import { UserService } from './services/user.service';

export interface Identity {
  users: UserService;
  sessions: SessionService;
  auth: AuthenticationService;
}

export function createIdentity(): Identity {
  const repository = new UserRepository();
  const sessions = new SessionService();
  const users = new UserService(repository);
  const auth = new AuthenticationService(repository, sessions, users);

  return { users, sessions, auth };
}

export { IdentityError } from './types';
export type {
  ChangePasswordInput,
  CreateUserInput,
  LoginInput,
  LoginResponse,
  UpdateUserInput,
  User,
} from './types';
