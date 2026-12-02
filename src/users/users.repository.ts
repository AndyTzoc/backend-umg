import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './user.entity.js';
import type { User } from './user.js';

/** What password sign-in needs, and nothing else: the hash stays in this file. */
export interface UserCredentials {
  user: User;
  passwordHash: string;
}

/** Trim, Unicode-normalise and lower-case, so one address has one account. */
export function normalizeEmail(email: string): string {
  return email.trim().normalize('NFC').toLowerCase();
}

function toUser(row: UserEntity): User {
  return { id: row.id, name: row.name, email: row.email };
}

/** MySQL reports a unique-key violation as `ER_DUP_ENTRY` (1062). */
function isDuplicateEmail(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) {
    return false;
  }
  const driverError = (error as { driverError?: { code?: string; errno?: number } })
    .driverError;
  return driverError?.code === 'ER_DUP_ENTRY' || driverError?.errno === 1062;
}

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly users: Repository<UserEntity>,
  ) {}

  /**
   * Inserts the account. The unique index decides, not a lookup first: two
   * simultaneous sign-ups with one address would both pass a lookup.
   */
  async create(name: string, email: string, passwordHash: string): Promise<User> {
    const row = this.users.create({
      name: name.trim(),
      email: normalizeEmail(email),
      passwordHash,
    });

    try {
      return toUser(await this.users.save(row));
    } catch (error) {
      if (isDuplicateEmail(error)) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }

  async findById(id: string | number): Promise<User | null> {
    const numericId = typeof id === 'number' ? id : Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return null;
    }
    const row = await this.users.findOneBy({ id: numericId });
    return row ? toUser(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.users.findOneBy({ email: normalizeEmail(email) });
    return row ? toUser(row) : null;
  }

  /** For password sign-in only: the caller must not return or log `passwordHash`. */
  async findCredentials(email: string): Promise<UserCredentials | null> {
    const row = await this.users.findOneBy({ email: normalizeEmail(email) });
    return row ? { user: toUser(row), passwordHash: row.passwordHash } : null;
  }

  async updatePasswordHash(id: number, passwordHash: string): Promise<void> {
    await this.users.update({ id }, { passwordHash });
  }
}
