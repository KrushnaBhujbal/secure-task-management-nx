import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app/app.module';
import { SeedService } from './seed.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'error', 'warn'],
  });

  try {
    const seed = app.get(SeedService);
    const res = await seed.seed();
    // eslint-disable-next-line no-console
    console.log(res);
  } finally {
    await app.close();
  }
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
