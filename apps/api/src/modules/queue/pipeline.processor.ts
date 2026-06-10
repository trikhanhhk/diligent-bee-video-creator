import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job } from 'bullmq';
import path from 'path';
import { QUEUE_NAMES, SCENE_AUDIO_PADDING_SEC, VIDEO_FPS, VIDEO_WIDTH, VIDEO_HEIGHT } from '@storystick/shared';
import { TtsService } from '@storystick/tts';
import { FrameGenerator } from '@storystick/renderer';
import { VideoComposer } from '@storystick/video';
import { ProjectEntity } from '../../entities/project.entity.js';
import { VideoJobService } from '../video-job/video-job.service.js';

interface PipelineJobData {
  jobId: string;
  projectId: string;
}

@Processor(QUEUE_NAMES.STORYBOARD)
export class PipelineProcessor extends WorkerHost {
  private readonly logger = new Logger(PipelineProcessor.name);

  constructor(
    private readonly config: ConfigService,
    private readonly videoJobService: VideoJobService,
    @InjectRepository(ProjectEntity)
    private readonly projectRepo: Repository<ProjectEntity>,
  ) {
    super();
  }

  async process(job: Job<PipelineJobData>): Promise<void> {
    const { jobId, projectId } = job.data;
    this.logger.log(`Starting pipeline for project ${projectId}, job ${jobId}`);

    try {
      await this.videoJobService.updateProgress(jobId, 5, 'processing');

      const project = await this.projectRepo.findOne({ where: { id: projectId } });
      if (!project?.storyboard) {
        throw new Error('Project has no storyboard');
      }

      const storagePath = this.config.get('STORAGE_PATH', './storage');
      const projectDir = path.join(storagePath, 'projects', projectId);
      const framesDir = path.join(projectDir, 'frames');
      const audioDir = path.join(projectDir, 'audio');
      const outputDir = path.join(projectDir, 'output');

      const ttsService = new TtsService({
        apiUrl: this.config.get('TTS_API_URL', 'http://localhost:8000'),
        apiKey: this.config.get('TTS_API_KEY'),
        defaultVoice: this.config.get('TTS_DEFAULT_VOICE', 'vi_female_01'),
        timeoutMs: parseInt(this.config.get('TTS_TIMEOUT_MS', '120000'), 10),
        ffprobePath: this.config.get('FFPROBE_PATH', 'ffprobe'),
      });

      const sceneDurations = new Map<number, number>();
      const audioPaths = new Map<number, string>();
      const totalScenes = project.storyboard.scenes.length;

      for (let i = 0; i < totalScenes; i++) {
        const scene = project.storyboard.scenes[i];
        const audioPath = path.join(audioDir, `scene_${scene.scene_id}.wav`);

        const ttsResult = await ttsService.generateSpeech({
          text: scene.narration,
          voiceId: project.config.voiceId,
          language: project.config.language,
          speed: project.config.speechSpeed,
          outputPath: audioPath,
        });

        const adjustedDuration = ttsResult.duration + SCENE_AUDIO_PADDING_SEC;
        sceneDurations.set(scene.scene_id, Math.max(adjustedDuration, scene.duration));
        audioPaths.set(scene.scene_id, ttsResult.audioPath);

        const ttsProgress = 5 + ((i + 1) / totalScenes) * 25;
        await this.videoJobService.updateProgress(jobId, ttsProgress);
      }

      const frameGenerator = new FrameGenerator();
      const frameResults = await frameGenerator.generateAllScenes(
        project.storyboard,
        {
          width: parseInt(this.config.get('VIDEO_WIDTH', String(VIDEO_WIDTH)), 10),
          height: parseInt(this.config.get('VIDEO_HEIGHT', String(VIDEO_HEIGHT)), 10),
          fps: parseInt(this.config.get('VIDEO_FPS', String(VIDEO_FPS)), 10),
          outputDir: framesDir,
        },
        sceneDurations,
      );

      await this.videoJobService.updateProgress(jobId, 70);

      const videoComposer = new VideoComposer({
        ffmpegPath: this.config.get('FFMPEG_PATH', 'ffmpeg'),
        ffprobePath: this.config.get('FFPROBE_PATH', 'ffprobe'),
        width: parseInt(this.config.get('VIDEO_WIDTH', String(VIDEO_WIDTH)), 10),
        height: parseInt(this.config.get('VIDEO_HEIGHT', String(VIDEO_HEIGHT)), 10),
        fps: parseInt(this.config.get('VIDEO_FPS', String(VIDEO_FPS)), 10),
        musicPath: this.config.get('MUSIC_PATH', './storage/music'),
      });

      const outputPath = path.join(outputDir, 'final.mp4');
      const composeResult = await videoComposer.compose({
        projectId,
        outputPath,
        musicCategory: project.config.musicCategory ?? project.storyboard.music_category ?? 'adventure',
        scenes: frameResults.map((fr) => {
          const scene = project.storyboard!.scenes.find((s) => s.scene_id === fr.sceneId)!;
          return {
            sceneId: fr.sceneId,
            frameDir: path.join(framesDir, `scene_${fr.sceneId}`),
            frameCount: fr.frameCount,
            audioPath: audioPaths.get(fr.sceneId),
            duration: fr.duration,
            narration: scene.narration,
          };
        }),
      });

      await this.videoJobService.updateProgress(jobId, 95);
      await this.videoJobService.markCompleted(jobId, composeResult.videoPath);

      this.logger.log(`Pipeline completed for project ${projectId}: ${composeResult.videoPath}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Pipeline failed for project ${projectId}: ${message}`);
      await this.videoJobService.markFailed(jobId, message);
      throw error;
    }
  }
}
