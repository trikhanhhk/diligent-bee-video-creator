# StoryStick AI

Self-hosted story-to-video platform that transforms stories into animated stickman videos with voice narration, subtitles, and background music.

## Features

- **Procedural rendering** — All visuals generated via SVG/Canvas code (no image AI)
- **LLM story planning** — DeepSeek/OpenAI generates storyboard JSON
- **Stickman animation** — 8 skeleton types, 14 human + 10 animal animations
- **Species presets** — Tiger, lion, wolf, horse, etc. from reusable skeletons
- **Procedural backgrounds** — 13 environments with 6 weather variants
- **TTS integration** — External HTTP API (VieNeu, F5-TTS, custom)
- **FFmpeg composition** — H.264 MP4 at 1080x1920 (vertical video)
- **BullMQ pipeline** — Retryable async jobs for TTS, rendering, composition
- **Admin panel** — React + Ant Design web UI

## Architecture

```
apps/
  api/     NestJS backend (PostgreSQL, Redis, BullMQ)
  web/     React admin panel
packages/
  shared/      Shared types and constants
  renderer/    Procedural Canvas renderer
  storyboard/  LLM story planner
  tts/         HTTP TTS provider
  video/       FFmpeg composer + subtitles
```

## Pipeline

```
Story → LLM Planner → Storyboard JSON → Scene Renderer → Frame Generator
  → TTS (per scene) → Subtitle Generator → FFmpeg Composer → MP4
```

## Prerequisites

- Node.js 20+
- pnpm 9+
- PostgreSQL 16
- Redis 7
- FFmpeg & FFprobe

## Quick Start

```bash
# Start infrastructure
docker compose up -d

# Install dependencies
pnpm install

# Configure environment
cp .env.example .env
# Edit .env with your LLM API keys

# Build all packages
pnpm build

# Start API and Web (in separate terminals)
pnpm dev:api
pnpm dev:web
```

- API: http://localhost:3000
- Web: http://localhost:5173

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection | `postgresql://storystick:storystick@localhost:5432/storystick` |
| `REDIS_HOST` | Redis host | `localhost` |
| `LLM_PROVIDER` | `deepseek` or `openai` | `deepseek` |
| `DEEPSEEK_API_KEY` | DeepSeek API key | — |
| `TTS_API_URL` | External TTS endpoint | `http://localhost:8000` |
| `TTS_DEFAULT_VOICE` | Default voice ID | `vi_female_01` |
| `STORAGE_PATH` | File storage root | `./storage` |
| `MUSIC_PATH` | Background music folder | `./storage/music` |

## TTS API

The backend calls your external TTS service:

```
POST {TTS_API_URL}/api/tts
Authorization: Bearer {TTS_API_KEY}

{
  "text": "Narration text",
  "voice_id": "vi_female_01",
  "language": "vi",
  "speed": 1.0,
  "format": "wav"
}
```

Response: JSON with `audio_url` or binary `audio/wav`.

## Music

Place background music files in `storage/music/{category}/`:

```
storage/music/
  happy/
  sad/
  epic/
  battle/
  mystery/
  horror/
  funny/
  adventure/
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/projects` | Create project |
| GET | `/projects` | List projects |
| GET | `/projects/:id` | Get project |
| POST | `/projects/:id/storyboard` | Generate storyboard |
| POST | `/projects/:id/jobs` | Start video generation |
| GET | `/projects/:id/jobs` | List video jobs |
| GET | `/preview/projects/:id/scene/:sceneId` | Preview scene frame |
| GET | `/preview/jobs/:jobId/video` | Download video |

## License

MIT
