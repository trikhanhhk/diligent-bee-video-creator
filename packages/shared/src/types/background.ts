import type { BACKGROUND_TYPES, BACKGROUND_WEATHERS } from '../constants.js';

export type BackgroundType = (typeof BACKGROUND_TYPES)[number];
export type BackgroundWeather = (typeof BACKGROUND_WEATHERS)[number];

export interface BackgroundConfig {
  type: BackgroundType;
  weather: BackgroundWeather;
  width: number;
  height: number;
}
