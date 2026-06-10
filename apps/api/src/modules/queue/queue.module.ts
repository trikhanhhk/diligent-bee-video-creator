import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QUEUE_NAMES } from '@storystick/shared';
import { PipelineProcessor } from './pipeline.processor.js';
import { VideoJobModule } from '../video-job/video-job.module.js';
import { ProjectEntity } from '../../entities/project.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProjectEntity]),
    BullModule.registerQueue({
      name: QUEUE_NAMES.STORYBOARD,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      },
    }),
    BullModule.registerQueue({ name: QUEUE_NAMES.TTS }),
    BullModule.registerQueue({ name: QUEUE_NAMES.RENDER_SCENE }),
    BullModule.registerQueue({ name: QUEUE_NAMES.RENDER_FRAMES }),
    BullModule.registerQueue({ name: QUEUE_NAMES.COMPOSE_VIDEO }),
    BullModule.registerQueue({ name: QUEUE_NAMES.UPLOAD }),
    VideoJobModule,
  ],
  providers: [PipelineProcessor],
})
export class QueueModule {}
