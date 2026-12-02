import type { AuthenticationStorage, SessionRecord } from '@nestjs/authentication';
import { describe, expect, it, vi } from 'vitest';
import type { Repository } from 'typeorm';
import type { SessionEntity } from './session.entity.js';
import { TypeOrmAuthenticationStore } from './typeorm-authentication.store.js';

const now = new Date('2026-11-23T12:00:00.000Z');
const record: SessionRecord = {
  id: 'a'.repeat(64),
  userId: '7',
  createdAt: now,
  expiresAt: new Date(now.getTime() + 7 * 24 * 3600_000),
  lastActiveAt: now,
};

function entity(overrides: Partial<SessionEntity> = {}): SessionEntity {
  return {
    id: record.id,
    userId: record.userId,
    createdAt: record.createdAt,
    expiresAt: record.expiresAt,
    lastActiveAt: record.lastActiveAt,
    mfa: null,
    metadata: null,
    ...overrides,
  } as SessionEntity;
}

function sessions(overrides: Partial<Repository<SessionEntity>> = {}) {
  return {
    findOneBy: vi.fn(async () => null),
    insert: vi.fn(async () => undefined),
    delete: vi.fn(async () => ({ affected: 0, raw: [] })),
    update: vi.fn(async () => ({ affected: 1, raw: [] })),
    findBy: vi.fn(async () => []),
    ...overrides,
  } as unknown as Repository<SessionEntity>;
}

function storage() {
  return { registerSource: vi.fn() } as unknown as AuthenticationStorage;
}

describe('TypeOrmAuthenticationStore', () => {
  it('registers itself as the sessions source', () => {
    const target = storage();
    new TypeOrmAuthenticationStore(sessions(), target);

    expect(target.registerSource).toHaveBeenCalledWith({
      sessions: expect.any(TypeOrmAuthenticationStore),
    });
  });

  it('maps a row to a session record without nulls', async () => {
    const store = new TypeOrmAuthenticationStore(
      sessions({ findOneBy: vi.fn(async () => entity()) }),
      storage(),
    );

    const found = await store.getSession(record.id);

    expect(found).toEqual(record);
    expect(found).not.toHaveProperty('mfa');
    expect(found).not.toHaveProperty('metadata');
  });

  it('returns undefined for an unknown session', async () => {
    const store = new TypeOrmAuthenticationStore(sessions(), storage());

    await expect(store.getSession(record.id)).resolves.toBeUndefined();
  });

  it('inserts the session and clears expired rows', async () => {
    const repo = sessions();
    const store = new TypeOrmAuthenticationStore(repo, storage());

    await store.createSession(record);

    expect(repo.insert).toHaveBeenCalledWith({
      id: record.id,
      userId: '7',
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      lastActiveAt: record.lastActiveAt,
      mfa: null,
      metadata: null,
    });
    expect(repo.delete).toHaveBeenCalledWith({
      expiresAt: expect.anything(),
    });
  });

  it('touches a session only when it exists and the time moves forward', async () => {
    const repo = sessions();
    const store = new TypeOrmAuthenticationStore(repo, storage());
    const later = new Date(now.getTime() + 60_000);

    await store.touchSession(record.id, later);

    expect(repo.update).toHaveBeenCalledWith(
      { id: record.id, lastActiveAt: expect.anything() },
      { lastActiveAt: later },
    );
  });

  it('reports whether a sign-out deleted the session', async () => {
    const deleted = new TypeOrmAuthenticationStore(
      sessions({ delete: vi.fn(async () => ({ affected: 1, raw: [] })) }),
      storage(),
    );
    const alreadyGone = new TypeOrmAuthenticationStore(
      sessions({ delete: vi.fn(async () => ({ affected: 0, raw: [] })) }),
      storage(),
    );

    await expect(deleted.deleteSession(record.id)).resolves.toBe(true);
    await expect(alreadyGone.deleteSession(record.id)).resolves.toBe(false);
  });
});
