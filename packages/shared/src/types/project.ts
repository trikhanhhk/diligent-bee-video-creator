import type { MUSIC_CATEGORIES, PROJECT_STATUSES } from '../constants.js';
import type { Storyboard } from './storyboard.js';

export type MusicCategory = (typeof MUSIC_CATEGORIES)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface ProjectConfig {
  voiceId: string;
  language: string;
  theme?: string;
  musicCategory?: MusicCategory;
  speechSpeed?: number;
}

export interface ProjectEntity {
  id: string;
  title: string;
  content: string;
  status: ProjectStatus;
  config: ProjectConfig;
  storyboard?: Storyboard;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProjectDto {
  title: string;
  content: string;
  voiceId?: string;
  language?: string;
  theme?: string;
  musicCategory?: MusicCategory;
  speechSpeed?: number;
}

export interface UpdateProjectDto {
  title?: string;
  content?: string;
  voiceId?: string;
  language?: string;
  theme?: string;
  musicCategory?: MusicCategory;
  speechSpeed?: number;
}
