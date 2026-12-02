import { existsSync } from 'node:fs';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { SessionEntity } from './auth/session.entity.js';
import { CreateUsersAndSessions1795491283024 } from './migrations/1795491283024-CreateUsersAndSessions.js';
import { CreateProveedores1795660013629 } from './migrations/1795660013629-CreateProveedores.js';
import { ProveedorEntity } from './proveedores/proveedor.entity.js';
import { UserEntity } from './users/user.entity.js';

// The TypeORM CLI runs this file outside Nest, so load .env here too.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

/** Shared by the CLI and by a migration run in scripts; mirrors DB_* from .env. */
export const dataSourceOptions: DataSourceOptions = {
  type: 'mysql',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? '3306'),
  username: process.env.DB_USERNAME ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_DATABASE ?? 'umg_ejemplo_db',
  charset: 'utf8mb4',
  timezone: 'Z',
  entities: [UserEntity, SessionEntity, ProveedorEntity],
  migrations: [
    CreateUsersAndSessions1795491283024,
    CreateProveedores1795660013629,
  ],
  synchronize: false,
};

export default new DataSource(dataSourceOptions);
