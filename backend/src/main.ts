import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { mkdirSync } from 'fs';
import { AppModule } from './app.module';
import { uploadRoot } from './common/uploads';

function corsOrigins(): string[] {
  const configured =
    process.env.CORS_ORIGIN ||
    'http://localhost:5173,http://127.0.0.1:5173';
  return configured
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

async function bootstrap() {
  if (
    process.env.NODE_ENV === 'production' &&
    (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'dev-secret-change-me')
  ) {
    throw new Error(
      'JWT_SECRET must be set to a long random value when NODE_ENV=production.',
    );
  }
  if (!process.env.JWT_SECRET) {
    console.warn(
      'WARNING: JWT_SECRET is not set. A development-only fallback secret is being used. Set JWT_SECRET in backend/.env before sharing or deploying this project.',
    );
  }

  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors({
    origin: corsOrigins(),
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  mkdirSync(uploadRoot(), { recursive: true });

  const port = parseInt(process.env.PORT || '3000', 10);
  await app.listen(port);
  console.log(`API running at http://localhost:${port}/api`);
  console.log(`Static uploads at http://localhost:${port}/uploads`);
  console.log(`Allowed browser origins: ${corsOrigins().join(', ')}`);
}

bootstrap().catch((error: Error) => {
  console.error('');
  console.error('The API could not start.');
  console.error(`Reason: ${error.message}`);
  console.error('');
  console.error('Check the following:');
  console.error('1. PostgreSQL is running and the host/port in backend/.env are correct.');
  console.error('2. The database named in DB_NAME (or DATABASE_URL) exists.');
  console.error('3. DB_USER and DB_PASS are correct.');
  console.error('4. If this is a first run, create the database and run "npm run seed".');
  console.error('');
  process.exit(1);
});
