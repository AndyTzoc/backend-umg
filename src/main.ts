import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  // Rejects state-changing requests from another site's page (403), including
  // the public sign-in route; same list as session.trustedOrigins.
  app.enableCsrfProtection({
    trustedOrigins: [process.env.FRONTEND_URL ?? 'http://localhost:3000'],
  });

  app.enableShutdownHooks();
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
