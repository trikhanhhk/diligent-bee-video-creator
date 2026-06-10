import axios from 'axios';
import type { CreateProjectDto, Storyboard } from '@storystick/shared';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
});

export interface Project {
  id: string;
  title: string;
  content: string;
  status: string;
  config: {
    voiceId: string;
    language: string;
    theme?: string;
    musicCategory?: string;
    speechSpeed?: number;
  };
  storyboard?: Storyboard;
  characters?: Array<{
    id: string;
    name: string;
    type: string;
    species?: string;
    appearanceJson: Record<string, unknown>;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface VideoJob {
  id: string;
  projectId: string;
  status: string;
  progress: number;
  videoPath?: string;
  error?: string;
  createdAt: string;
}

export const projectApi = {
  list: () => api.get<Project[]>('/projects').then((r) => r.data),
  get: (id: string) => api.get<Project>(`/projects/${id}`).then((r) => r.data),
  create: (data: CreateProjectDto) => api.post<Project>('/projects', data).then((r) => r.data),
  update: (id: string, data: Partial<CreateProjectDto>) =>
    api.put<Project>(`/projects/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/projects/${id}`),
  generateStoryboard: (id: string) =>
    api.post<Project>(`/projects/${id}/storyboard`).then((r) => r.data),
};

export const jobApi = {
  create: (projectId: string) =>
    api.post<VideoJob>(`/projects/${projectId}/jobs`).then((r) => r.data),
  list: (projectId: string) =>
    api.get<VideoJob[]>(`/projects/${projectId}/jobs`).then((r) => r.data),
  get: (projectId: string, jobId: string) =>
    api.get<VideoJob>(`/projects/${projectId}/jobs/${jobId}`).then((r) => r.data),
};

export const previewApi = {
  sceneImageUrl: (projectId: string, sceneId: number, time = 0) =>
    `${import.meta.env.VITE_API_URL ?? '/api'}/preview/projects/${projectId}/scene/${sceneId}?time=${time}`,
  videoDownloadUrl: (jobId: string) =>
    `${import.meta.env.VITE_API_URL ?? '/api'}/preview/jobs/${jobId}/video`,
};

export default api;
