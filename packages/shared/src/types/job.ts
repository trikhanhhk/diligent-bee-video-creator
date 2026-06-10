import type { JOB_STATUSES } from '../constants.js';

export type JobStatus = (typeof JOB_STATUSES)[number];

export interface VideoJobEntity {
  id: string;
  projectId: string;
  status: JobStatus;
  progress: number;
  videoPath?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SceneAudioResult {
  sceneId: number;
  audioPath: string;
  duration: number;
}

export interface RenderProgress {
  jobId: string;
  projectId: string;
  stage: string;
  progress: number;
  message?: string;
}
