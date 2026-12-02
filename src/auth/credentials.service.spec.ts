import { ConflictException, Logger } from '@nestjs/common';
import type { PasswordHasher } from '@nestjs/authentication';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CredentialsService } from './credentials.service.js';
import type { User } from '../users/user.js';
import type { UsersRepository } from '../users/users.repository.js';

const user: User = { id: 7, name: 'Ana', email: 'ana@example.com' };

function hasher(overrides: Partial<PasswordHasher> = {}) {
  return {
    hash: vi.fn(async () => '$scrypt$new'),
    verify: vi.fn(async () => true),
    needsRehash: vi.fn(() => false),
    ...overrides,
  } as unknown as PasswordHasher;
}

function users(overrides: Partial<UsersRepository> = {}) {
  return {
    create: vi.fn(async () => user),
    findCredentials: vi.fn(async () => ({ user, passwordHash: '$scrypt$old' })),
    updatePasswordHash: vi.fn(async () => undefined),
    ...overrides,
  } as unknown as UsersRepository;
}

describe('CredentialsService', () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });

  it('hashes the password and creates the account', async () => {
    const passwordHasher = hasher();
    const repository = users();
    const service = new CredentialsService(repository, passwordHasher);

    await expect(
      service.register('Ana', 'ana@example.com', 'secret123'),
    ).resolves.toEqual(user);
    expect(passwordHasher.hash).toHaveBeenCalledWith('secret123');
    expect(repository.create).toHaveBeenCalledWith(
      'Ana',
      'ana@example.com',
      '$scrypt$new',
    );
  });

  it('propagates the duplicate-email conflict', async () => {
    const repository = users({
      create: vi.fn(async () => {
        throw new ConflictException('Email already registered');
      }),
    });
    const service = new CredentialsService(repository, hasher());

    await expect(
      service.register('Ana', 'ana@example.com', 'secret123'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns the user when the password verifies', async () => {
    const passwordHasher = hasher();
    const service = new CredentialsService(users(), passwordHasher);

    await expect(
      service.verify('ana@example.com', 'secret123'),
    ).resolves.toEqual(user);
    expect(passwordHasher.verify).toHaveBeenCalledWith(
      'secret123',
      '$scrypt$old',
    );
  });

  it('returns null for a wrong password', async () => {
    const service = new CredentialsService(
      users(),
      hasher({ verify: vi.fn(async () => false) }),
    );

    await expect(
      service.verify('ana@example.com', 'wrong'),
    ).resolves.toBeNull();
  });

  it('still verifies a dummy hash for an unknown address', async () => {
    const passwordHasher = hasher({ verify: vi.fn(async () => false) });
    const repository = users({ findCredentials: vi.fn(async () => null) });
    const service = new CredentialsService(repository, passwordHasher);

    await expect(
      service.verify('nobody@example.com', 'secret123'),
    ).resolves.toBeNull();
    expect(passwordHasher.verify).toHaveBeenCalledWith('secret123', undefined);
  });

  it('upgrades a hash made with weaker parameters', async () => {
    const passwordHasher = hasher({
      needsRehash: vi.fn(() => true),
      hash: vi.fn(async () => '$scrypt$upgraded'),
    });
    const repository = users();
    const service = new CredentialsService(repository, passwordHasher);

    await service.verify('ana@example.com', 'secret123');

    expect(repository.updatePasswordHash).toHaveBeenCalledWith(
      7,
      '$scrypt$upgraded',
    );
  });
});
