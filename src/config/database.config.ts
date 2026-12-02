import type { ConfigService } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';

/**
 * Builds the MySQL connection options from the environment (see `.env`).
 *
 * `synchronize` stays off by default: it can drop columns and data, so the
 * schema is created and changed with migrations instead.
 */
export function createDatabaseOptions(
  config: ConfigService,
): TypeOrmModuleOptions {
  return {
    type: 'mysql',
    host: config.get<string>('DB_HOST', 'localhost'),
    port: Number(config.get<string>('DB_PORT', '3306')),
    username: config.get<string>('DB_USERNAME', 'root'),
    password: config.get<string>('DB_PASSWORD', ''),
    database: config.get<string>('DB_DATABASE', 'umg_ejemplo_db'),
    charset: 'utf8mb4',
    // Store and read timestamps in UTC, not in the server's local time.
    timezone: 'Z',
    autoLoadEntities: true,
    synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true',
    // Keep a missing database from hanging the boot for ~30s.
    retryAttempts: 3,
    retryDelay: 2_000,
  };
}
