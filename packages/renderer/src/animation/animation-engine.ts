import type { AnimationName, FrameActor, SceneAction, SkeletonType, StoryboardCharacter } from '@storystick/shared';
import { getPoseAtProgress } from './keyframes.js';
import type { SkeletonPose } from './keyframes.js';

const ANIMAL_SKELETONS: SkeletonType[] = [
  'quadruped_small',
  'quadruped_big',
  'bird',
  'snake',
  'fish',
  'insect',
  'monster',
];

export interface AnimatedActor {
  id: string;
  skeleton: SkeletonType;
  species?: string;
  appearance: Record<string, unknown>;
  animation: AnimationName;
  progress: number;
  x: number;
  y: number;
  scale: number;
  flipX: boolean;
  pose: SkeletonPose;
}

export class AnimationEngine {
  static isAnimalSkeleton(skeleton: SkeletonType): boolean {
    return ANIMAL_SKELETONS.includes(skeleton);
  }

  static getActorAnimation(
    actorId: string,
    actions: SceneAction[],
    timeInScene: number,
    sceneDuration: number,
    defaultAnimation: AnimationName = 'idle',
  ): { animation: AnimationName; progress: number } {
    const activeAction = actions.find((action) => {
      const start = action.start ?? 0;
      const end = action.end ?? sceneDuration;
      return action.actor === actorId && timeInScene >= start && timeInScene < end;
    });

    if (!activeAction) {
      return { animation: defaultAnimation, progress: (timeInScene % 1) };
    }

    const start = activeAction.start ?? 0;
    const end = activeAction.end ?? sceneDuration;
    const duration = Math.max(end - start, 0.1);
    const progress = Math.min((timeInScene - start) / duration, 1);

    return { animation: activeAction.animation, progress };
  }

  static computeActors(
    characters: StoryboardCharacter[],
    actions: SceneAction[],
    timeInScene: number,
    sceneDuration: number,
  ): AnimatedActor[] {
    return characters.map((char, index) => {
      const { animation, progress } = this.getActorAnimation(
        char.id,
        actions,
        timeInScene,
        sceneDuration,
      );

      const action = actions.find(
        (a) => a.actor === char.id && timeInScene >= (a.start ?? 0) && timeInScene < (a.end ?? sceneDuration),
      );

      const baseX = action?.x ?? 200 + index * 180;
      const baseY = action?.y ?? 0;
      const isAnimal = this.isAnimalSkeleton(char.type);
      const pose = getPoseAtProgress(animation, progress, isAnimal);

      return {
        id: char.id,
        skeleton: char.type,
        species: char.species,
        appearance: char.appearance ?? {},
        animation,
        progress,
        x: baseX + (pose.bodyOffsetX ?? 0),
        y: baseY + (pose.bodyOffsetY ?? 0),
        scale: 1,
        flipX: false,
        pose,
      };
    });
  }

  static toFrameActors(actors: AnimatedActor[]): FrameActor[] {
    return actors.map((a) => ({
      id: a.id,
      skeleton: a.skeleton,
      species: a.species,
      appearance: a.appearance,
      animation: a.animation,
      progress: a.progress,
      x: a.x,
      y: a.y,
      scale: a.scale,
      flipX: a.flipX,
    }));
  }
}
