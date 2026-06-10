import {
  Controller,
  Get,
  Param,
  Query,
  Res,
  NotFoundException,
} from '@nestjs/common';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import path from 'path';
import { promises as fs } from 'fs';
import { SceneRenderer } from '@storystick/renderer';
import { VIDEO_WIDTH, VIDEO_HEIGHT, VIDEO_FPS } from '@storystick/shared';
import { ProjectEntity } from '../../entities/project.entity.js';
import { VideoJobEntity } from '../../entities/video-job.entity.js';

@Controller('preview')
export class PreviewController {
  private sceneRenderer = new SceneRenderer();

  constructor(
    private readonly config: ConfigService,
    @InjectRepository(ProjectEntity)
    private readonly projectRepo: Repository<ProjectEntity>,
    @InjectRepository(VideoJobEntity)
    private readonly jobRepo: Repository<VideoJobEntity>,
  ) {}

  @Get('projects/:id/scene/:sceneId')
  async previewScene(
    @Param('id') projectId: string,
    @Param('sceneId') sceneId: string,
    @Query('time') time: string,
    @Res() res: Response,
  ) {
    const project = await this.projectRepo.findOne({ where: { id: projectId } });
    if (!project?.storyboard) {
      throw new NotFoundException('Project or storyboard not found');
    }

    const scene = project.storyboard.scenes.find((s) => s.scene_id === parseInt(sceneId, 10));
    if (!scene) throw new NotFoundException('Scene not found');

    const timeInScene = parseFloat(time ?? '0');
    const canvas = this.sceneRenderer.renderFrame(
      scene,
      project.storyboard.characters,
      timeInScene,
      {
        width: parseInt(this.config.get('VIDEO_WIDTH', String(VIDEO_WIDTH)), 10),
        height: parseInt(this.config.get('VIDEO_HEIGHT', String(VIDEO_HEIGHT)), 10),
        fps: parseInt(this.config.get('VIDEO_FPS', String(VIDEO_FPS)), 10),
      },
    );

    res.set('Content-Type', 'image/png');
    res.send(canvas.toBuffer('image/png'));
  }

  @Get('projects/:id/storyboard')
  async getStoryboard(@Param('id') projectId: string) {
    const project = await this.projectRepo.findOne({
      where: { id: projectId },
      relations: ['characters'],
    });
    if (!project) throw new NotFoundException('Project not found');
    return {
      storyboard: project.storyboard,
      characters: project.characters,
    };
  }

  @Get('jobs/:jobId/video')
  async downloadVideo(@Param('jobId') jobId: string, @Res() res: Response) {
    const job = await this.jobRepo.findOne({ where: { id: jobId } });
    if (!job?.videoPath) throw new NotFoundException('Video not found');

    try {
      await fs.access(job.videoPath);
    } catch {
      throw new NotFoundException('Video file not found on disk');
    }

    res.set('Content-Type', 'video/mp4');
    res.set('Content-Disposition', `attachment; filename="${path.basename(job.videoPath)}"`);
    res.sendFile(path.resolve(job.videoPath));
  }
}
