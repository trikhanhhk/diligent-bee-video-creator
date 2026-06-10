import type { CAMERA_TYPES } from '../constants.js';

export type CameraType = (typeof CAMERA_TYPES)[number];

export interface CameraState {
  type: CameraType;
  offsetX: number;
  offsetY: number;
  scale: number;
  shakeIntensity: number;
  followTarget?: { x: number; y: number };
}
