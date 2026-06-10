import { promises as fs } from 'fs';
import path from 'path';
import type { MusicCategory } from '@storystick/shared';

const AUDIO_EXTENSIONS = ['.mp3', '.wav', '.ogg', '.m4a'];

export class MusicSelector {
  constructor(private readonly musicBasePath: string) {}

  async selectRandom(category: MusicCategory): Promise<string | null> {
    const categoryPath = path.join(this.musicBasePath, category);

    try {
      const files = await fs.readdir(categoryPath);
      const audioFiles = files.filter((f) =>
        AUDIO_EXTENSIONS.some((ext) => f.toLowerCase().endsWith(ext)),
      );

      if (audioFiles.length === 0) return null;

      const selected = audioFiles[Math.floor(Math.random() * audioFiles.length)];
      return path.join(categoryPath, selected);
    } catch {
      return null;
    }
  }
}
