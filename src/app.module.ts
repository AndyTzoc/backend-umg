import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { AuthenticationModule } from '@nestjs/authentication';
import { createObserveModule } from '@nestjs/observe';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { createAuthenticationOptions } from './auth/auth.config.js';
import { AuthModule } from './auth/auth.module.js';
import { createDatabaseOptions } from './config/database.config.js';
import { ProveedoresModule } from './proveedores/proveedores.module.js';
import { UsersModule } from './users/users.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Loads .env into the configuration the rest of the app reads.
    ConfigModule.forRoot({ isGlobal: true }),
    // Local MySQL database; settings come from DB_* in .env.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: createDatabaseOptions,
    }),
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend-app-umg',
    }),
    // Session sign-in: a global guard, @Public() routes and the session cookie.
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: createAuthenticationOptions,
    }),
    UsersModule,
    AuthModule,
    ProveedoresModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Validates @Body({ schema }), @Query({ schema }) and friends, in main.ts
    // and in tests alike.
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
  ],
})
export class AppModule {}
