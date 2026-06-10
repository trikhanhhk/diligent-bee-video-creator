import type { AnimationName } from '@storystick/shared';

export interface LimbPose {
  rotation: number;
  length?: number;
}

export interface SkeletonPose {
  head: LimbPose;
  torso: LimbPose;
  leftArm: LimbPose;
  rightArm: LimbPose;
  leftLeg: LimbPose;
  rightLeg: LimbPose;
  bodyOffsetY?: number;
  bodyOffsetX?: number;
}

const IDLE: SkeletonPose = {
  head: { rotation: 0 },
  torso: { rotation: 0 },
  leftArm: { rotation: -0.2 },
  rightArm: { rotation: 0.2 },
  leftLeg: { rotation: 0 },
  rightLeg: { rotation: 0 },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPose(a: SkeletonPose, b: SkeletonPose, t: number): SkeletonPose {
  const limbs = ['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'] as const;
  const result = {} as SkeletonPose;
  for (const limb of limbs) {
    result[limb] = {
      rotation: lerp(a[limb].rotation, b[limb].rotation, t),
      length: lerp(a[limb].length ?? 1, b[limb].length ?? 1, t),
    };
  }
  result.bodyOffsetX = lerp(a.bodyOffsetX ?? 0, b.bodyOffsetX ?? 0, t);
  result.bodyOffsetY = lerp(a.bodyOffsetY ?? 0, b.bodyOffsetY ?? 0, t);
  return result;
}

const HUMAN_KEYFRAMES: Record<string, SkeletonPose[]> = {
  idle: [IDLE, { ...IDLE, torso: { rotation: 0.02 }, head: { rotation: 0.03 } }, IDLE],
  walk: [
    { ...IDLE, leftLeg: { rotation: -0.5 }, rightLeg: { rotation: 0.5 }, leftArm: { rotation: 0.4 }, rightArm: { rotation: -0.4 } },
    IDLE,
    { ...IDLE, leftLeg: { rotation: 0.5 }, rightLeg: { rotation: -0.5 }, leftArm: { rotation: -0.4 }, rightArm: { rotation: 0.4 } },
    IDLE,
  ],
  run: [
    { ...IDLE, leftLeg: { rotation: -0.8 }, rightLeg: { rotation: 0.6 }, leftArm: { rotation: 0.7 }, rightArm: { rotation: -0.7 }, torso: { rotation: 0.15 }, bodyOffsetY: -5 },
    { ...IDLE, torso: { rotation: 0.1 }, bodyOffsetY: -8 },
    { ...IDLE, leftLeg: { rotation: 0.8 }, rightLeg: { rotation: -0.6 }, leftArm: { rotation: -0.7 }, rightArm: { rotation: 0.7 }, torso: { rotation: 0.15 }, bodyOffsetY: -5 },
    { ...IDLE, torso: { rotation: 0.1 }, bodyOffsetY: -8 },
  ],
  talk: [
    IDLE,
    { ...IDLE, head: { rotation: 0.1 } },
    { ...IDLE, head: { rotation: -0.05 } },
    IDLE,
  ],
  attack: [
    IDLE,
    { ...IDLE, rightArm: { rotation: -1.5 }, torso: { rotation: -0.3 } },
    { ...IDLE, rightArm: { rotation: 1.2 }, torso: { rotation: 0.4 } },
    IDLE,
  ],
  jump: [
    IDLE,
    { ...IDLE, leftLeg: { rotation: -0.6 }, rightLeg: { rotation: -0.6 }, bodyOffsetY: 5 },
    { ...IDLE, leftLeg: { rotation: 0.3 }, rightLeg: { rotation: 0.3 }, leftArm: { rotation: -1.2 }, rightArm: { rotation: -1.2 }, bodyOffsetY: -30 },
    { ...IDLE, leftLeg: { rotation: 0.2 }, rightLeg: { rotation: 0.2 }, bodyOffsetY: -20 },
    IDLE,
  ],
  fall: [
    { ...IDLE, bodyOffsetY: -10 },
    { ...IDLE, torso: { rotation: 0.8 }, head: { rotation: 0.5 }, bodyOffsetY: 20 },
    { ...IDLE, torso: { rotation: 1.2 }, head: { rotation: 0.8 }, bodyOffsetY: 40, leftLeg: { rotation: 0.5 }, rightLeg: { rotation: -0.3 } },
  ],
  cry: [
    { ...IDLE, head: { rotation: 0.4 }, leftArm: { rotation: -0.8 }, rightArm: { rotation: -0.8 } },
    { ...IDLE, head: { rotation: 0.5 }, torso: { rotation: 0.1 }, bodyOffsetY: 3 },
    { ...IDLE, head: { rotation: 0.4 }, leftArm: { rotation: -0.8 }, rightArm: { rotation: -0.8 } },
  ],
  laugh: [
    IDLE,
    { ...IDLE, head: { rotation: -0.2 }, torso: { rotation: -0.1 }, bodyOffsetY: -3 },
    { ...IDLE, head: { rotation: 0.1 }, bodyOffsetY: 2 },
    { ...IDLE, head: { rotation: -0.2 }, torso: { rotation: -0.1 }, bodyOffsetY: -3 },
  ],
  aim_bow: [
    IDLE,
    { ...IDLE, leftArm: { rotation: -0.8 }, rightArm: { rotation: -1.0 }, torso: { rotation: -0.2 } },
    { ...IDLE, leftArm: { rotation: -1.0 }, rightArm: { rotation: -1.3 }, torso: { rotation: -0.3 } },
  ],
  shoot: [
    { ...IDLE, leftArm: { rotation: -1.0 }, rightArm: { rotation: -1.3 }, torso: { rotation: -0.3 } },
    { ...IDLE, leftArm: { rotation: -0.5 }, rightArm: { rotation: 0.5 }, torso: { rotation: 0.2 } },
    IDLE,
  ],
  surprised: [
    IDLE,
    { ...IDLE, head: { rotation: -0.15 }, leftArm: { rotation: -0.6 }, rightArm: { rotation: 0.6 }, bodyOffsetY: -5 },
    { ...IDLE, head: { rotation: -0.1 }, leftArm: { rotation: -0.5 }, rightArm: { rotation: 0.5 }, bodyOffsetY: -3 },
  ],
  scared: [
    { ...IDLE, head: { rotation: 0.2 }, leftArm: { rotation: -0.4 }, rightArm: { rotation: 0.4 }, bodyOffsetY: 2 },
    { ...IDLE, head: { rotation: 0.3 }, torso: { rotation: 0.1 }, leftArm: { rotation: -0.6 }, rightArm: { rotation: 0.3 }, bodyOffsetY: 5 },
  ],
  celebrate: [
    IDLE,
    { ...IDLE, leftArm: { rotation: -2.5 }, rightArm: { rotation: -2.5 }, bodyOffsetY: -10 },
    { ...IDLE, leftArm: { rotation: -2.0 }, rightArm: { rotation: -2.0 }, bodyOffsetY: -5 },
    { ...IDLE, leftArm: { rotation: -2.5 }, rightArm: { rotation: -2.5 }, bodyOffsetY: -10 },
    IDLE,
  ],
};

const ANIMAL_KEYFRAMES: Record<string, SkeletonPose[]> = {
  idle: [IDLE, { ...IDLE, torso: { rotation: 0.03 } }, IDLE],
  walk: HUMAN_KEYFRAMES.walk,
  run: HUMAN_KEYFRAMES.run,
  attack: [
    IDLE,
    { ...IDLE, head: { rotation: -0.5 }, torso: { rotation: -0.2 }, bodyOffsetX: 10 },
    { ...IDLE, head: { rotation: 0.8 }, torso: { rotation: 0.3 }, bodyOffsetX: 20 },
    IDLE,
  ],
  roar: [
    IDLE,
    { ...IDLE, head: { rotation: -0.6 }, torso: { rotation: -0.1 } },
    { ...IDLE, head: { rotation: -0.8 }, torso: { rotation: 0.05 } },
    { ...IDLE, head: { rotation: -0.6 }, torso: { rotation: -0.1 } },
    IDLE,
  ],
  eat: [
    IDLE,
    { ...IDLE, head: { rotation: 0.5 }, torso: { rotation: 0.1 } },
    { ...IDLE, head: { rotation: 0.6 }, torso: { rotation: 0.15 } },
    { ...IDLE, head: { rotation: 0.5 }, torso: { rotation: 0.1 } },
  ],
  sleep: [
    { ...IDLE, torso: { rotation: 0.3 }, head: { rotation: 0.4 }, bodyOffsetY: 15 },
    { ...IDLE, torso: { rotation: 0.35 }, head: { rotation: 0.45 }, bodyOffsetY: 15 },
  ],
  dead: [
    { ...IDLE, torso: { rotation: 1.5 }, head: { rotation: 0.8 }, bodyOffsetY: 30 },
  ],
  hurt: [
    IDLE,
    { ...IDLE, torso: { rotation: -0.3 }, head: { rotation: -0.2 }, bodyOffsetX: -10 },
    IDLE,
  ],
  escape: HUMAN_KEYFRAMES.run,
};

export function getPoseAtProgress(
  animation: AnimationName,
  progress: number,
  isAnimal: boolean,
): SkeletonPose {
  const keyframes = isAnimal
    ? (ANIMAL_KEYFRAMES[animation] ?? ANIMAL_KEYFRAMES.idle)
    : (HUMAN_KEYFRAMES[animation] ?? HUMAN_KEYFRAMES.idle);

  if (keyframes.length === 1) return keyframes[0];

  const totalSegments = keyframes.length - 1;
  const scaledProgress = progress * totalSegments;
  const segmentIndex = Math.min(Math.floor(scaledProgress), totalSegments - 1);
  const segmentProgress = scaledProgress - segmentIndex;

  return lerpPose(keyframes[segmentIndex], keyframes[segmentIndex + 1], segmentProgress);
}
