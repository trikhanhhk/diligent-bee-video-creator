export interface TtsProvider {
  generateSpeech(input: {
    text: string;
    voiceId: string;
    language: string;
    speed?: number;
    outputPath: string;
  }): Promise<{
    audioPath: string;
    duration: number;
  }>;
}
