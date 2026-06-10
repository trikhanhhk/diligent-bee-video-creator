import type { HUMAN_ANIMATIONS, ANIMAL_ANIMATIONS, SKELETON_TYPES } from '../constants.js';

export type SkeletonType = (typeof SKELETON_TYPES)[number];
export type HumanAnimation = (typeof HUMAN_ANIMATIONS)[number];
export type AnimalAnimation = (typeof ANIMAL_ANIMATIONS)[number];
export type AnimationName = HumanAnimation | AnimalAnimation;

export interface SceneAction {
  actor: string;
  animation: AnimationName;
  start?: number;
  end?: number;
  x?: number;
  y?: number;
}

export interface KeyframePose {
  head: { x: number; y: number; rotation: number };
  torso: { x: number; y: number; rotation: number };
  leftArm: { x: number; y: number; rotation: number };
  rightArm: { x: number; y: number; rotation: number };
  leftLeg: { x: number; y: number; rotation: number };
  rightLeg: { x: number; y: number; rotation: number };
}

export interface FrameActor {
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
}
