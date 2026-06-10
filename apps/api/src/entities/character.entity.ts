import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import type { SkeletonType, CharacterAppearance } from '@storystick/shared';
import { ProjectEntity } from './project.entity.js';

@Entity('characters')
export class CharacterEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'project_id' })
  projectId: string;

  @ManyToOne(() => ProjectEntity, (project) => project.characters, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project: ProjectEntity;

  @Column()
  name: string;

  @Column()
  type: SkeletonType;

  @Column({ nullable: true })
  species: string;

  @Column({ nullable: true })
  description: string;

  @Column('jsonb', { name: 'appearance_json', default: {} })
  appearanceJson: CharacterAppearance;
}
