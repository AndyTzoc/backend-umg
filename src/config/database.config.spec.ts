import { ConfigService } from '@nestjs/config';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDatabaseOptions } from './database.config.js';

const dbKeys = [
  'DB_HOST',
  'DB_PORT',
  'DB_USERNAME',
  'DB_PASSWORD',
  'DB_DATABASE',
  'DB_SYNCHRONIZE',
];

describe('createDatabaseOptions', () => {
  let saved: Record<string, string | undefined>;

  beforeEach(() => {
    saved = Object.fromEntries(dbKeys.map((key) => [key, process.env[key]]));
    for (const key of dbKeys) {
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of dbKeys) {
      if (saved[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = saved[key];
      }
    }
  });

  it('connects to the local MySQL database from the environment', () => {
    const options = createDatabaseOptions(
      new ConfigService({
        DB_HOST: '127.0.0.1',
        DB_PORT: '3307',
        DB_USERNAME: 'app',
        DB_PASSWORD: 'secret',
        DB_DATABASE: 'umg_test',
      }),
    );

    expect(options).toMatchObject({
      type: 'mysql',
      host: '127.0.0.1',
      port: 3307,
      username: 'app',
      password: 'secret',
      database: 'umg_test',
      charset: 'utf8mb4',
      timezone: 'Z',
      autoLoadEntities: true,
    });
  });

  it('falls back to the local defaults when the environment is empty', () => {
    const options = createDatabaseOptions(new ConfigService({}));

    expect(options).toMatchObject({
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '',
      database: 'umg_ejemplo_db',
    });
  });

  it('never synchronizes the schema unless DB_SYNCHRONIZE is true', () => {
    expect(
      createDatabaseOptions(new ConfigService({ DB_SYNCHRONIZE: 'false' }))
        .synchronize,
    ).toBe(false);
    expect(createDatabaseOptions(new ConfigService({})).synchronize).toBe(
      false,
    );
    expect(
      createDatabaseOptions(new ConfigService({ DB_SYNCHRONIZE: 'true' }))
        .synchronize,
    ).toBe(true);
  });
});
