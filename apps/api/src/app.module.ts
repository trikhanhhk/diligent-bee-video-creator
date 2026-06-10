import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { ProjectModule } from './modules/project/project.module.js';
import { VideoJobModule } from './modules/video-job/video-job.module.js';
import { QueueModule } from './modules/queue/queue.module.js';
import { PreviewModule } from './modules/preview/preview.module.js';
import { HealthController } from './health.controller.js';
import { ProjectEntity } from './entities/project.entity.js';
import { CharacterEntity } from './entities/character.entity.js';
import { VideoJobEntity } from './entities/video-job.entity.js';
import { ENV_FILE_PATHS } from './config/env.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ENV_FILE_PATHS,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.getOrThrow<string>('DATABASE_URL'),
        entities: [ProjectEntity, CharacterEntity, VideoJobEntity],
        synchronize: true,
      }),
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get('REDIS_HOST', 'localhost'),
          port: parseInt(config.get('REDIS_PORT', '6379'), 10),
        },
      }),
    }),
    ProjectModule,
    VideoJobModule,
    QueueModule,
    PreviewModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
