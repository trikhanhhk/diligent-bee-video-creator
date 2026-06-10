import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import type { JobStatus } from '@storystick/shared';
import { ProjectEntity } from './project.entity.js';

@Entity('video_jobs')
export class VideoJobEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'project_id' })
  projectId: string;

  @ManyToOne(() => ProjectEntity, (project) => project.videoJobs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project: ProjectEntity;

  @Column({ default: 'pending' })
  status: JobStatus;

  @Column({ type: 'float', default: 0 })
  progress: number;

  @Column({ name: 'video_path', nullable: true })
  videoPath: string;

  @Column({ nullable: true })
  error: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
