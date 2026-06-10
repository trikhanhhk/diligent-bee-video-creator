import type { SkeletonType } from './animation.js';

export interface CharacterAppearance {
  color?: string;
  hat?: boolean;
  weapon?: string;
  size?: 'small' | 'medium' | 'large';
  [key: string]: unknown;
}

export interface StoryboardCharacter {
  id: string;
  name?: string;
  type: SkeletonType;
  species?: string;
  appearance?: CharacterAppearance;
}

export interface CharacterEntity {
  id: string;
  projectId: string;
  name: string;
  type: SkeletonType;
  species?: string;
  description?: string;
  appearanceJson: CharacterAppearance;
}
