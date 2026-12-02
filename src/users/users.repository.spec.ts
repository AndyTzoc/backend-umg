import { ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { Repository } from 'typeorm';
import { UserEntity } from './user.entity.js';
import { UsersRepository, normalizeEmail } from './users.repository.js';

function row(overrides: Partial<UserEntity> = {}): UserEntity {
  const entity = new UserEntity();
  entity.id = 1;
  entity.name = 'Ana';
  entity.email = 'ana@example.com';
  entity.passwordHash = '$scrypt$hash';
  entity.createdAt = new Date();
  entity.updatedAt = new Date();
  return Object.assign(entity, overrides);
}

function repository(overrides: Partial<Repository<UserEntity>> = {}) {
  return {
    create: vi.fn((value: Partial<UserEntity>) => row(value)),
    save: vi.fn(async (value: UserEntity) => value),
    findOneBy: vi.fn(async () => null),
    update: vi.fn(async () => ({ affected: 1 })),
    ...overrides,
  } as unknown as Repository<UserEntity>;
}

describe('normalizeEmail', () => {
  it('trims, lower-cases and normalises the address', () => {
    expect(normalizeEmail('  ANA@Example.COM ')).toBe('ana@example.com');
  });
});

describe('UsersRepository', () => {
  it('stores a normalised address and returns a user without the hash', async () => {
    const repo = repository();
    const users = new UsersRepository(repo);

    const user = await users.create(' Ana ', ' ANA@Example.COM ', '$hash');

    expect(repo.create).toHaveBeenCalledWith({
      name: 'Ana',
      email: 'ana@example.com',
      passwordHash: '$hash',
    });
    expect(user).toEqual({ id: 1, name: 'Ana', email: 'ana@example.com' });
    expect(user).not.toHaveProperty('passwordHash');
  });

  it('turns a MySQL unique-key violation into 409 Conflict', async () => {
    const repo = repository({
      save: vi.fn(async () => {
        throw Object.assign(new Error('duplicate'), {
          driverError: { code: 'ER_DUP_ENTRY', errno: 1062 },
        });
      }),
    });
    const users = new UsersRepository(repo);

    await expect(
      users.create('Ana', 'ana@example.com', '$hash'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('does not query a malformed or non-positive id', async () => {
    const repo = repository();
    const users = new UsersRepository(repo);

    await expect(users.findById('not-a-number')).resolves.toBeNull();
    await expect(users.findById('0')).resolves.toBeNull();
    expect(repo.findOneBy).not.toHaveBeenCalled();
  });

  it('returns credentials only to the password sign-in path', async () => {
    const repo = repository({
      findOneBy: vi.fn(async () =>
        row({ email: 'ana@example.com', passwordHash: '$scrypt$hash' }),
      ),
    });
    const users = new UsersRepository(repo);

    await expect(users.findCredentials('ANA@example.com')).resolves.toEqual({
      user: { id: 1, name: 'Ana', email: 'ana@example.com' },
      passwordHash: '$scrypt$hash',
    });
  });
});
