import type { CameraType } from '@storystick/shared';
import type { CameraState } from '@storystick/shared';
import type { AnimatedActor } from '../animation/animation-engine.js';

export class CameraEngine {
  compute(
    camera: CameraType,
    timeInScene: number,
    sceneDuration: number,
    actors: AnimatedActor[],
    followActorId?: string,
    width = 1080,
    _height = 1920,
  ): CameraState {
    const progress = sceneDuration > 0 ? timeInScene / sceneDuration : 0;
    const state: CameraState = {
      type: camera,
      offsetX: 0,
      offsetY: 0,
      scale: 1,
      shakeIntensity: 0,
    };

    switch (camera) {
      case 'pan_left':
        state.offsetX = progress * width * 0.3;
        break;
      case 'pan_right':
        state.offsetX = (1 - progress) * width * 0.3;
        break;
      case 'zoom_in':
        state.scale = 1 + progress * 0.5;
        break;
      case 'zoom_out':
        state.scale = 1.5 - progress * 0.5;
        break;
      case 'shake':
        state.shakeIntensity = 5;
        state.offsetX = Math.sin(timeInScene * 30) * 5;
        state.offsetY = Math.cos(timeInScene * 25) * 3;
        break;
      case 'follow_actor': {
        const target = actors.find((a) => a.id === followActorId) ?? actors[0];
        if (target) {
          state.followTarget = { x: target.x, y: target.y };
          state.offsetX = target.x - width / 2;
          state.offsetY = 0;
        }
        break;
      }
      case 'cinematic': {
        state.scale = 1 + Math.sin(progress * Math.PI) * 0.2;
        state.offsetX = Math.sin(progress * Math.PI * 2) * width * 0.1;
        break;
      }
      case 'static':
      default:
        break;
    }

    return state;
  }
}
