import { promises as fs } from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { MusicCategory } from '@storystick/shared';
import { SubtitleGenerator } from './subtitle-generator.js';
import { MusicSelector } from './music-selector.js';

const execFileAsync = promisify(execFile);

export interface VideoComposerConfig {
  ffmpegPath: string;
  ffprobePath: string;
  width: number;
  height: number;
  fps: number;
  musicPath: string;
}

export interface SceneComposeInput {
  sceneId: number;
  frameDir: string;
  frameCount: number;
  audioPath?: string;
  duration: number;
  narration: string;
}

export interface ComposeInput {
  projectId: string;
  outputPath: string;
  scenes: SceneComposeInput[];
  musicCategory: MusicCategory;
  watermarkPath?: string;
  logoPath?: string;
}

export interface ComposeResult {
  videoPath: string;
  duration: number;
  srtPath: string;
}

export class VideoComposer {
  private subtitleGenerator = new SubtitleGenerator();
  private musicSelector: MusicSelector;

  constructor(private readonly config: VideoComposerConfig) {
    this.musicSelector = new MusicSelector(config.musicPath);
  }

  async compose(input: ComposeInput): Promise<ComposeResult> {
    const workDir = path.dirname(input.outputPath);
    await fs.mkdir(workDir, { recursive: true });

    const sceneVideos: string[] = [];
    for (const scene of input.scenes) {
      const sceneVideoPath = path.join(workDir, `scene_${scene.sceneId}.mp4`);
      await this.renderSceneVideo(scene, sceneVideoPath);
      sceneVideos.push(sceneVideoPath);
    }

    const concatListPath = path.join(workDir, 'concat_list.txt');
    const concatContent = sceneVideos.map((p) => `file '${p}'`).join('\n');
    await fs.writeFile(concatListPath, concatContent);

    const rawVideoPath = path.join(workDir, 'raw_video.mp4');
    await execFileAsync(this.config.ffmpegPath, [
      '-y', '-f', 'concat', '-safe', '0',
      '-i', concatListPath,
      '-c', 'copy',
      rawVideoPath,
    ]);

    const srtPath = path.join(workDir, 'subtitles.srt');
    const subtitleEntries = this.subtitleGenerator.buildFromScenes(
      input.scenes.map((s) => ({
        sceneId: s.sceneId,
        narration: s.narration,
        duration: s.duration,
      })),
    );
    await this.subtitleGenerator.writeSrt(subtitleEntries, srtPath);

    const musicPath = await this.musicSelector.selectRandom(input.musicCategory);
    const finalArgs = this.buildFinalComposeArgs(
      rawVideoPath,
      srtPath,
      musicPath,
      input.outputPath,
      input.watermarkPath,
      input.logoPath,
    );

    await execFileAsync(this.config.ffmpegPath, finalArgs);

    const duration = await this.probeDuration(input.outputPath);

    return {
      videoPath: input.outputPath,
      duration,
      srtPath,
    };
  }

  private async renderSceneVideo(scene: SceneComposeInput, outputPath: string): Promise<void> {
    const framePattern = path.join(scene.frameDir, 'frame_%05d.png');
    const args = [
      '-y',
      '-framerate', String(this.config.fps),
      '-i', framePattern,
    ];

    if (scene.audioPath) {
      args.push('-i', scene.audioPath);
    }

    args.push(
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-s', `${this.config.width}x${this.config.height}`,
    );

    if (scene.audioPath) {
      args.push(
        '-c:a', 'aac',
        '-shortest',
      );
    } else {
      args.push('-t', String(scene.duration));
    }

    args.push(outputPath);

    await execFileAsync(this.config.ffmpegPath, args);
  }

  private buildFinalComposeArgs(
    videoPath: string,
    srtPath: string,
    musicPath: string | null,
    outputPath: string,
    watermarkPath?: string,
    logoPath?: string,
  ): string[] {
    const escapedSrt = srtPath.replace(/:/g, '\\:').replace(/'/g, "'\\''");
    let filterComplex = `subtitles='${escapedSrt}':force_style='FontSize=24,PrimaryColour=&HFFFFFF,OutlineColour=&H000000,Outline=2,Alignment=2,MarginV=80'`;

    const args = ['-y', '-i', videoPath];

    if (musicPath) {
      args.push('-i', musicPath);
      filterComplex += ';[0:a][1:a]amix=inputs=2:duration=first:dropout_transition=2[aout]';
      args.push('-filter_complex', filterComplex, '-map', '0:v', '-map', '[aout]');
    } else {
      args.push('-vf', filterComplex);
    }

    if (watermarkPath) {
      args.push('-i', watermarkPath);
    }
    if (logoPath) {
      args.push('-i', logoPath);
    }

    args.push(
      '-c:v', 'libx264',
      '-preset', 'fast',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-movflags', '+faststart',
      outputPath,
    );

    return args;
  }

  private async probeDuration(videoPath: string): Promise<number> {
    try {
      const { stdout } = await execFileAsync(this.config.ffprobePath, [
        '-v', 'error',
        '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1',
        videoPath,
      ]);
      return parseFloat(stdout.trim()) || 0;
    } catch {
      return 0;
    }
  }
}
