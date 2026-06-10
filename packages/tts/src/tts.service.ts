import { promises as fs } from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { TtsProvider } from './tts.provider.js';

const execFileAsync = promisify(execFile);

export interface TtsConfig {
  apiUrl: string;
  apiKey?: string;
  defaultVoice: string;
  timeoutMs: number;
  ffprobePath: string;
}

export interface TtsInput {
  text: string;
  voiceId: string;
  language: string;
  speed?: number;
  outputPath: string;
}

export interface TtsResult {
  audioPath: string;
  duration: number;
}

interface TtsApiResponse {
  success?: boolean;
  audio_url?: string;
  duration?: number;
}

export class TtsService implements TtsProvider {
  constructor(private readonly config: TtsConfig) {}

  async generateSpeech(input: TtsInput): Promise<TtsResult> {
    const startTime = Date.now();
    const voiceId = input.voiceId || this.config.defaultVoice;

    await fs.mkdir(path.dirname(input.outputPath), { recursive: true });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (this.config.apiKey) {
        headers['Authorization'] = `Bearer ${this.config.apiKey}`;
      }

      const response = await fetch(`${this.config.apiUrl}/api/tts`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          text: input.text,
          voice_id: voiceId,
          language: input.language,
          speed: input.speed ?? 1.0,
          format: 'wav',
        }),
        signal: controller.signal,
      });

      const latency = Date.now() - startTime;
      const contentType = response.headers.get('content-type') ?? '';

      let audioPath: string;

      if (contentType.includes('audio/')) {
        const buffer = Buffer.from(await response.arrayBuffer());
        await fs.writeFile(input.outputPath, buffer);
        audioPath = input.outputPath;
      } else {
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`TTS API error ${response.status}: ${errorText}`);
        }

        const data = (await response.json()) as TtsApiResponse;

        if (data.audio_url) {
          audioPath = await this.downloadAudio(data.audio_url, input.outputPath);
        } else {
          throw new Error('TTS API returned no audio_url and no binary audio');
        }
      }

      const duration = await this.probeDuration(audioPath);

      console.log('[TTS]', {
        textLength: input.text.length,
        voiceId,
        duration,
        outputPath: audioPath,
        apiLatencyMs: latency,
      });

      return { audioPath, duration };
    } finally {
      clearTimeout(timeout);
    }
  }

  private async downloadAudio(url: string, outputPath: string): Promise<string> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to download audio from ${url}: ${response.status}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    await fs.writeFile(outputPath, buffer);
    return outputPath;
  }

  private async probeDuration(audioPath: string): Promise<number> {
    try {
      const { stdout } = await execFileAsync(this.config.ffprobePath, [
        '-v', 'error',
        '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1',
        audioPath,
      ]);
      const duration = parseFloat(stdout.trim());
      return isNaN(duration) ? 0 : duration;
    } catch {
      return 0;
    }
  }
}
