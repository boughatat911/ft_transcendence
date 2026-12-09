import type { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import session from 'express-session'

import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';
import { loadVaultSecrets } from './config/vault.loader.js';

async function bootstrap() {
  await loadVaultSecrets();
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors({
    origin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  });

  app.use(cookieParser(),
  session({
      secret: app.get(ConfigService).getOrThrow<string>('SESSION_SECRET'),
      resave: false,
      saveUninitialized: false,
    })
);
  // Bounded bulk product imports can exceed Express's default 100 KB.
  app.useBodyParser('json', { limit: '2mb' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 5000, "0.0.0.0");
}

void bootstrap();