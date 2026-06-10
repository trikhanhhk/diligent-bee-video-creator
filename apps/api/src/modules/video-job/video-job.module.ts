import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bullmq';
import { QUEUE_NAMES } from '@storystick/shared';
import { VideoJobController } from './video-job.controller.js';
import { VideoJobService } from './video-job.service.js';
import { VideoJobEntity } from '../../entities/video-job.entity.js';
import { ProjectEntity } from '../../entities/project.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([VideoJobEntity, ProjectEntity]),
    BullModule.registerQueue({ name: QUEUE_NAMES.STORYBOARD }),
  ],
  controllers: [VideoJobController],
  providers: [VideoJobService],
  exports: [VideoJobService],
})
export class VideoJobModule {}
