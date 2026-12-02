import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';
import type { User } from '../users/user.js';

@Injectable()
export class CredentialsService {
  private readonly logger = new Logger(CredentialsService.name);

  constructor(
    private readonly users: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(name: string, email: string, password: string): Promise<User> {
    try {
      const user = await this.users.create(
        name,
        email,
        await this.passwordHasher.hash(password),
      );
      this.logger.log(`security_event=account_created userId=${user.id}`);
      return user;
    } catch (error) {
      if (error instanceof ConflictException) {
        this.logger.warn('security_event=account_creation_conflict');
      }
      throw error;
    }
  }

  /** The user, or `null` when the email or the password is wrong. */
  async verify(email: string, password: string): Promise<User | null> {
    const found = await this.users.findCredentials(email);
    // No account: verify() checks a dummy hash, so response time does not
    // reveal which addresses are registered.
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );

    if (!valid || !found) {
      this.logger.warn('security_event=sign_in_failed');
      return null;
    }

    // The cost settings changed since this hash was stored: upgrade it while
    // the plaintext is available.
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.users.updatePasswordHash(
        found.user.id,
        await this.passwordHasher.hash(password),
      );
    }

    this.logger.log(`security_event=sign_in_succeeded userId=${found.user.id}`);
    return found.user;
  }
}
