import type { Storyboard } from '@storystick/shared';
import { StoryboardValidator } from './storyboard-validator.js';

export interface LlmConfig {
  provider: 'deepseek' | 'openai';
  apiKey: string;
  apiUrl: string;
  model: string;
}

const SYSTEM_PROMPT = `You are a story director for an animated stickman video platform.
Given a story, create a storyboard as JSON ONLY. No markdown, no explanation.

Return this exact structure:
{
  "title": "string",
  "theme": "string",
  "music_category": "happy|sad|epic|battle|mystery|horror|funny|adventure",
  "characters": [
    {
      "id": "unique_id",
      "name": "display name",
      "type": "human|quadruped_small|quadruped_big|bird|snake|fish|insect|monster",
      "species": "optional for animals: tiger, lion, wolf, etc",
      "appearance": { "color": "hex or name", "hat": false }
    }
  ],
  "scenes": [
    {
      "scene_id": 1,
      "duration": 4,
      "background": "forest|mountain|river|lake|village|farm|house|castle|cave|desert|snow|temple|battlefield",
      "weather": "day|sunset|night|rain|fog|snow",
      "camera": "static|pan_left|pan_right|zoom_in|zoom_out|shake|follow_actor|cinematic",
      "follow_actor": "optional actor id for follow_actor camera",
      "narration": "narration text for this scene",
      "actions": [
        {
          "actor": "character_id",
          "animation": "idle|walk|run|talk|attack|jump|fall|cry|laugh|aim_bow|shoot|surprised|scared|celebrate|roar|eat|sleep|dead|hurt|escape",
          "start": 0,
          "end": 2
        }
      ]
    }
  ]
}

Rules:
- Use reusable skeleton types, not unique image assets
- Animals use species presets (tiger, lion, wolf, horse, etc.)
- Each scene needs narration text
- Actions have start/end times within scene duration
- Scene duration 3-8 seconds typically
- Vary backgrounds, cameras, and animations
- Select appropriate music_category for the story mood
- Return ONLY valid JSON`;

export class StoryboardPlanner {
  private validator = new StoryboardValidator();

  constructor(private readonly config: LlmConfig) {}

  async plan(story: string, theme?: string): Promise<Storyboard> {
    const userPrompt = theme
      ? `Theme: ${theme}\n\nStory:\n${story}`
      : `Story:\n${story}`;

    const response = await this.callLlm(SYSTEM_PROMPT, userPrompt);
    const storyboard = this.parseJson(response);
    const validation = this.validator.validate(storyboard);

    if (!validation.valid) {
      throw new Error(`Invalid storyboard: ${validation.errors.join('; ')}`);
    }

    return storyboard;
  }

  private async callLlm(system: string, user: string): Promise<string> {
    const response = await fetch(`${this.config.apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`LLM API error ${response.status}: ${error}`);
    }

    const data = await response.json() as {
      choices: Array<{ message: { content: string } }>;
    };

    return data.choices[0]?.message?.content ?? '';
  }

  private parseJson(text: string): Storyboard {
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned) as Storyboard;
  }
}
