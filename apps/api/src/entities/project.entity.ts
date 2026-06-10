import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import type { ProjectStatus, Storyboard, ProjectConfig } from '@storystick/shared';
import { CharacterEntity } from './character.entity.js';
import { VideoJobEntity } from './video-job.entity.js';

@Entity('projects')
export class ProjectEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  content: string;

  @Column({ default: 'draft' })
  status: ProjectStatus;

  @Column('jsonb', { default: {} })
  config: ProjectConfig;

  @Column('jsonb', { nullable: true })
  storyboard: Storyboard | null;

  @OneToMany(() => CharacterEntity, (char) => char.project)
  characters: CharacterEntity[];

  @OneToMany(() => VideoJobEntity, (job) => job.project)
  videoJobs: VideoJobEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
