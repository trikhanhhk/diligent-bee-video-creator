import { Controller, Get, Post, Param } from '@nestjs/common';
import { VideoJobService } from './video-job.service.js';

@Controller('projects/:projectId/jobs')
export class VideoJobController {
  constructor(private readonly videoJobService: VideoJobService) {}

  @Post()
  create(@Param('projectId') projectId: string) {
    return this.videoJobService.create(projectId);
  }

  @Get()
  findByProject(@Param('projectId') projectId: string) {
    return this.videoJobService.findByProject(projectId);
  }

  @Get(':jobId')
  findOne(@Param('jobId') jobId: string) {
    return this.videoJobService.findOne(jobId);
  }
}
