import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PreviewController } from './preview.controller.js';
import { ProjectEntity } from '../../entities/project.entity.js';
import { VideoJobEntity } from '../../entities/video-job.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([ProjectEntity, VideoJobEntity])],
  controllers: [PreviewController],
})
export class PreviewModule {}
