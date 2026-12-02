import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  AuthenticationStorage,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { LessThan, LessThanOrEqual, Repository } from 'typeorm';
import { SessionEntity } from './session.entity.js';

function toRecord(row: SessionEntity): SessionRecord {
  const record: SessionRecord = {
    id: row.id,
    userId: row.userId,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    lastActiveAt: row.lastActiveAt,
  };
  if (row.mfa !== null) {
    record.mfa = row.mfa;
  }
  if (row.metadata !== null) {
    record.metadata = row.metadata as Record<string, unknown>;
  }
  return record;
}

/**
 * Keeps sessions in MySQL through TypeORM. The two methods that decide a race
 * (`touchSession` and `deleteSession`) are single conditional statements, as
 * the package's store contract requires.
 */
@Injectable()
export class TypeOrmAuthenticationStore implements SessionStore {
  constructor(
    @InjectRepository(SessionEntity)
    private readonly sessions: Repository<SessionEntity>,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.sessions.findOneBy({ id });
    return row ? toRecord(row) : undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    await this.sessions.insert({
      id: record.id,
      userId: record.userId,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      lastActiveAt: record.lastActiveAt,
      mfa: record.mfa ?? null,
      metadata: record.metadata ?? null,
    });
    // Keep the table bounded without a separate job.
    await this.sessions.delete({
      expiresAt: LessThanOrEqual(record.createdAt),
    });
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    // Only forward, and only while the row exists: a request that read the
    // session before a sign-out must not bring it back.
    await this.sessions.update(
      { id, lastActiveAt: LessThan(lastActiveAt) },
      { lastActiveAt },
    );
  }

  async deleteSession(id: string): Promise<boolean> {
    const result = await this.sessions.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.sessions.findBy({ userId });
    return rows.map(toRecord);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.sessions.delete({ userId });
  }
}
