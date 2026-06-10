import type { Storyboard } from '@storystick/shared';
import {
  SKELETON_TYPES,
  HUMAN_ANIMATIONS,
  ANIMAL_ANIMATIONS,
  BACKGROUND_TYPES,
  BACKGROUND_WEATHERS,
  CAMERA_TYPES,
  MUSIC_CATEGORIES,
} from '@storystick/shared';

const ANIMAL_SKELETONS = ['quadruped_small', 'quadruped_big', 'bird', 'snake', 'fish', 'insect', 'monster'];

export class StoryboardValidator {
  validate(storyboard: Storyboard): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!storyboard.title) errors.push('Missing title');
    if (!storyboard.scenes?.length) errors.push('No scenes defined');
    if (!storyboard.characters?.length) errors.push('No characters defined');

    if (storyboard.music_category && !MUSIC_CATEGORIES.includes(storyboard.music_category)) {
      errors.push(`Invalid music_category: ${storyboard.music_category}`);
    }

    for (const char of storyboard.characters ?? []) {
      if (!char.id) errors.push('Character missing id');
      if (!SKELETON_TYPES.includes(char.type)) {
        errors.push(`Invalid skeleton type for ${char.id}: ${char.type}`);
      }
    }

    for (const scene of storyboard.scenes ?? []) {
      if (!BACKGROUND_TYPES.includes(scene.background)) {
        errors.push(`Scene ${scene.scene_id}: invalid background ${scene.background}`);
      }
      if (scene.weather && !BACKGROUND_WEATHERS.includes(scene.weather)) {
        errors.push(`Scene ${scene.scene_id}: invalid weather ${scene.weather}`);
      }
      if (!CAMERA_TYPES.includes(scene.camera)) {
        errors.push(`Scene ${scene.scene_id}: invalid camera ${scene.camera}`);
      }
      if (!scene.narration) {
        errors.push(`Scene ${scene.scene_id}: missing narration`);
      }

      for (const action of scene.actions ?? []) {
        const char = storyboard.characters.find((c) => c.id === action.actor);
        if (!char) {
          errors.push(`Scene ${scene.scene_id}: unknown actor ${action.actor}`);
          continue;
        }
        const validAnims = ANIMAL_SKELETONS.includes(char.type)
          ? ANIMAL_ANIMATIONS
          : HUMAN_ANIMATIONS;
        if (!validAnims.includes(action.animation as never)) {
          errors.push(`Scene ${scene.scene_id}: invalid animation ${action.animation} for ${action.actor}`);
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }
}
