import { registerUserModel } from './models/user.model';
import { createUsersMigration } from './migrations/001-create-users';
import type { PersistenceModule } from '../persistence/types';

export const identityPersistenceModule: PersistenceModule = {
  id: 'identity',
  registerModels: registerUserModel,
  migrations: [createUsersMigration],
};
