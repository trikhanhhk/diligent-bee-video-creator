export const VIDEO_FPS = 12;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const SCENE_AUDIO_PADDING_SEC = 0.3;

export const SKELETON_TYPES = [
  'human',
  'quadruped_small',
  'quadruped_big',
  'bird',
  'snake',
  'fish',
  'insect',
  'monster',
] as const;

export const HUMAN_ANIMATIONS = [
  'idle',
  'walk',
  'run',
  'talk',
  'attack',
  'jump',
  'fall',
  'cry',
  'laugh',
  'aim_bow',
  'shoot',
  'surprised',
  'scared',
  'celebrate',
] as const;

export const ANIMAL_ANIMATIONS = [
  'idle',
  'walk',
  'run',
  'attack',
  'roar',
  'eat',
  'sleep',
  'dead',
  'hurt',
  'escape',
] as const;

export const BACKGROUND_TYPES = [
  'forest',
  'mountain',
  'river',
  'lake',
  'village',
  'farm',
  'house',
  'castle',
  'cave',
  'desert',
  'snow',
  'temple',
  'battlefield',
] as const;

export const BACKGROUND_WEATHERS = [
  'day',
  'sunset',
  'night',
  'rain',
  'fog',
  'snow',
] as const;

export const CAMERA_TYPES = [
  'static',
  'pan_left',
  'pan_right',
  'zoom_in',
  'zoom_out',
  'shake',
  'follow_actor',
  'cinematic',
] as const;

export const MUSIC_CATEGORIES = [
  'happy',
  'sad',
  'epic',
  'battle',
  'mystery',
  'horror',
  'funny',
  'adventure',
] as const;

export const PROJECT_STATUSES = [
  'draft',
  'planning',
  'storyboard_ready',
  'rendering',
  'completed',
  'failed',
] as const;

export const JOB_STATUSES = [
  'pending',
  'processing',
  'completed',
  'failed',
] as const;

export const QUEUE_NAMES = {
  STORYBOARD: 'storyboard',
  TTS: 'tts',
  RENDER_SCENE: 'render_scene',
  RENDER_FRAMES: 'render_frames',
  COMPOSE_VIDEO: 'compose_video',
  UPLOAD: 'upload',
} as const;
