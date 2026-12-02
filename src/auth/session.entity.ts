import type { MfaState } from '@nestjs/authentication';
import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

/**
 * A signed-in browser. The primary key is the SHA-256 of the cookie token,
 * never the token itself, so a leaked table cannot be replayed as cookies.
 */
@Entity('sessions')
@Index('sessions_user_id_idx', ['userId'])
@Index('sessions_expires_at_idx', ['expiresAt'])
export class SessionEntity {
  @PrimaryColumn({ type: 'char', length: 64 })
  id: string;

  @Column({ name: 'user_id', type: 'varchar', length: 36 })
  userId: string;

  @Column({ name: 'created_at', type: 'datetime', precision: 3 })
  createdAt: Date;

  @Column({ name: 'expires_at', type: 'datetime', precision: 3 })
  expiresAt: Date;

  @Column({ name: 'last_active_at', type: 'datetime', precision: 3 })
  lastActiveAt: Date;

  @Column({ type: 'varchar', length: 16, nullable: true })
  mfa: MfaState | null;

  // `object` instead of an index signature: TypeORM treats a Record as a
  // nested object when inserting.
  @Column({ type: 'json', nullable: true })
  metadata: object | null;
}
