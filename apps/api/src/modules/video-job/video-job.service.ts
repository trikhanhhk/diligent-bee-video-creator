import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Repository } from 'typeorm';
import { QUEUE_NAMES } from '@storystick/shared';
import { VideoJobEntity } from '../../entities/video-job.entity.js';
import { ProjectEntity } from '../../entities/project.entity.js';

@Injectable()
export class VideoJobService {
  constructor(
    @InjectRepository(VideoJobEntity)
    private readonly jobRepo: Repository<VideoJobEntity>,
    @InjectRepository(ProjectEntity)
    private readonly projectRepo: Repository<ProjectEntity>,
    @InjectQueue(QUEUE_NAMES.STORYBOARD)
    private readonly pipelineQueue: Queue,
  ) {}

  async create(projectId: string): Promise<VideoJobEntity> {
    const project = await this.projectRepo.findOne({ where: { id: projectId } });
    if (!project) throw new NotFoundException(`Project ${projectId} not found`);
    if (!project.storyboard) {
      throw new BadRequestException('Project must have a storyboard before generating video');
    }

    const job = this.jobRepo.create({
      projectId,
      status: 'pending',
      progress: 0,
    });
    const saved = await this.jobRepo.save(job);

    project.status = 'rendering';
    await this.projectRepo.save(project);

    await this.pipelineQueue.add('pipeline', {
      jobId: saved.id,
      projectId,
    }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });

    return saved;
  }

  async findByProject(projectId: string): Promise<VideoJobEntity[]> {
    return this.jobRepo.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<VideoJobEntity> {
    const job = await this.jobRepo.findOne({ where: { id } });
    if (!job) throw new NotFoundException(`Video job ${id} not found`);
    return job;
  }

  async updateProgress(id: string, progress: number, status?: VideoJobEntity['status']): Promise<void> {
    await this.jobRepo.update(id, {
      progress,
      ...(status ? { status } : {}),
    });
  }

  async markCompleted(id: string, videoPath: string): Promise<void> {
    await this.jobRepo.update(id, {
      status: 'completed',
      progress: 100,
      videoPath,
    });
    const job = await this.findOne(id);
    await this.projectRepo.update(job.projectId, { status: 'completed' });
  }

  async markFailed(id: string, error: string): Promise<void> {
    await this.jobRepo.update(id, {
      status: 'failed',
      error,
    });
    const job = await this.findOne(id);
    await this.projectRepo.update(job.projectId, { status: 'failed' });
  }
}
