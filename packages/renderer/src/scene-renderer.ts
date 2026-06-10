import { createCanvas, type Canvas } from 'canvas';
import type { StoryboardScene, StoryboardCharacter } from '@storystick/shared';
import { BackgroundRenderer } from './backgrounds/background-renderer.js';
import { CharacterRenderer } from './characters/character-renderer.js';
import { AnimationEngine } from './animation/animation-engine.js';
import { CameraEngine } from './camera/camera-engine.js';
import { SpeciesPresets } from './characters/species-presets.js';

export interface RenderSceneOptions {
  width: number;
  height: number;
  fps: number;
}

export class SceneRenderer {
  private backgroundRenderer = new BackgroundRenderer();
  private characterRenderer = new CharacterRenderer();
  private cameraEngine = new CameraEngine();

  renderFrame(
    scene: StoryboardScene,
    characters: StoryboardCharacter[],
    timeInScene: number,
    options: RenderSceneOptions,
  ): Canvas {
    const { width, height } = options;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    const actors = AnimationEngine.computeActors(
      characters,
      scene.actions,
      timeInScene,
      scene.duration,
    );

    const camera = this.cameraEngine.compute(
      scene.camera,
      timeInScene,
      scene.duration,
      actors,
      scene.follow_actor,
      width,
      height,
    );

    const weather = scene.weather ?? 'day';
    const centerX = width / 2;
    const centerY = height / 2;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(camera.scale, camera.scale);
    ctx.translate(-centerX + camera.offsetX, -centerY + camera.offsetY);

    this.backgroundRenderer.render(
      ctx,
      scene.background,
      weather,
      width,
      height,
      camera.offsetX * 0.3,
      0,
      1,
    );

    const groundY = height * 0.65;
    const sortedActors = [...actors].sort((a, b) => a.y - b.y);

    for (const actor of sortedActors) {
      const preset = SpeciesPresets.get(actor.species);
      const actorScale = preset.scale * actor.scale;

      this.characterRenderer.render(
        ctx,
        actor.skeleton,
        actor.pose,
        actor.x,
        actor.y,
        groundY,
        actor.species,
        actor.appearance,
        actor.flipX,
        actorScale,
      );
    }

    ctx.restore();
    return canvas;
  }
}
