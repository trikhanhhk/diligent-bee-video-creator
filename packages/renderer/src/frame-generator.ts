import { promises as fs } from 'fs';
import path from 'path';
import type { Storyboard, StoryboardScene } from '@storystick/shared';
import { SceneRenderer } from './scene-renderer.js';

export interface FrameGeneratorOptions {
  width: number;
  height: number;
  fps: number;
  outputDir: string;
}

export interface SceneFrameResult {
  sceneId: number;
  frameCount: number;
  framePaths: string[];
  duration: number;
}

export class FrameGenerator {
  private sceneRenderer = new SceneRenderer();

  async generateSceneFrames(
    scene: StoryboardScene,
    characters: Storyboard['characters'],
    options: FrameGeneratorOptions,
    adjustedDuration?: number,
  ): Promise<SceneFrameResult> {
    const duration = adjustedDuration ?? scene.duration;
    const frameCount = Math.ceil(duration * options.fps);
    const sceneDir = path.join(options.outputDir, `scene_${scene.scene_id}`);
    await fs.mkdir(sceneDir, { recursive: true });

    const framePaths: string[] = [];

    for (let frame = 0; frame < frameCount; frame++) {
      const timeInScene = frame / options.fps;
      const canvas = this.sceneRenderer.renderFrame(scene, characters, timeInScene, {
        width: options.width,
        height: options.height,
        fps: options.fps,
      });

      const framePath = path.join(sceneDir, `frame_${String(frame).padStart(5, '0')}.png`);
      const buffer = canvas.toBuffer('image/png');
      await fs.writeFile(framePath, buffer);
      framePaths.push(framePath);
    }

    return {
      sceneId: scene.scene_id,
      frameCount,
      framePaths,
      duration,
    };
  }

  async generateAllScenes(
    storyboard: Storyboard,
    options: FrameGeneratorOptions,
    sceneDurations?: Map<number, number>,
  ): Promise<SceneFrameResult[]> {
    const results: SceneFrameResult[] = [];

    for (const scene of storyboard.scenes) {
      const duration = sceneDurations?.get(scene.scene_id);
      const result = await this.generateSceneFrames(
        scene,
        storyboard.characters,
        options,
        duration,
      );
      results.push(result);
    }

    return results;
  }
}
