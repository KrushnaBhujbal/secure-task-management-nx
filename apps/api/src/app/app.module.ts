import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TasksModule } from '../tasks/tasks.module';
import { AuthModule } from './auth/auth.module';
import { SeedModule } from '../db/seed/seed.module';
import { ENTITIES } from '../db/entities/entities';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      // Recommended: keep db in a dedicated data folder
      database: process.env.DB_PATH ?? 'apps/api/data/dev.sqlite',
      entities: ENTITIES,
      synchronize: true, // OK for take-home; mention migrations in README
      logging: false,
    }),
    AuthModule,
    SeedModule,
    TasksModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
