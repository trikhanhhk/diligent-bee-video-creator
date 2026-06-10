import type { BackgroundType, BackgroundWeather } from './background.js';
import type { CameraType } from './camera.js';
import type { MusicCategory } from './project.js';
import type { StoryboardCharacter } from './character.js';
import type { SceneAction } from './animation.js';

export interface StoryboardScene {
  scene_id: number;
  duration: number;
  background: BackgroundType;
  weather?: BackgroundWeather;
  camera: CameraType;
  follow_actor?: string;
  narration: string;
  actions: SceneAction[];
}

export interface Storyboard {
  title: string;
  theme: string;
  music_category: MusicCategory;
  characters: StoryboardCharacter[];
  scenes: StoryboardScene[];
}
