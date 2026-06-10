import { promises as fs } from 'fs';
import path from 'path';

export interface SubtitleEntry {
  sceneId: number;
  text: string;
  startTime: number;
  endTime: number;
}

export class SubtitleGenerator {
  formatTime(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
  }

  generate(entries: SubtitleEntry[]): string {
    return entries
      .map((entry, index) => {
        return [
          index + 1,
          `${this.formatTime(entry.startTime)} --> ${this.formatTime(entry.endTime)}`,
          entry.text,
          '',
        ].join('\n');
      })
      .join('\n');
  }

  async writeSrt(entries: SubtitleEntry[], outputPath: string): Promise<string> {
    const content = this.generate(entries);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, content, 'utf-8');
    return outputPath;
  }

  buildFromScenes(
    scenes: Array<{ sceneId: number; narration: string; duration: number }>,
  ): SubtitleEntry[] {
    let currentTime = 0;
    return scenes.map((scene) => {
      const entry: SubtitleEntry = {
        sceneId: scene.sceneId,
        text: scene.narration,
        startTime: currentTime,
        endTime: currentTime + scene.duration,
      };
      currentTime += scene.duration;
      return entry;
    });
  }
}
