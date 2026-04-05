# WireFrame Studio — Design Spec

## Overview

A web-based template video creator that generates TikTok-style motivational videos with 3D wireframe/neon aesthetics. Users enter text, select a template and style options, and the app generates video clips via Kling AI, overlays word-by-word text animation, and exports the final video.

## Tech Stack

- **Frontend:** HTML + CSS + Vanilla JS (no framework)
- **Video Generation:** Kling AI API
- **Text Overlay:** Canvas 2D over `<video>` element
- **Video Export:** Canvas + MediaRecorder API (client-side)
- **API Proxy:** Node.js server (~20 lines) to protect Kling API key
- **Output Format:** 9:16 vertical (1080×1920), WebM — extensible to other formats later

## Browser Support

- **Target:** Chrome and Edge (latest). These fully support MediaRecorder with VP9.
- **Firefox:** Supported, may need VP8 fallback.
- **Safari:** Not supported for export in v1 (no MediaRecorder VP9/VP8). Safari users can preview but need the future server-side FFmpeg export path.
- **Codec negotiation:** Check `MediaRecorder.isTypeSupported('video/webm;codecs=vp9')`, fall back to `vp8`, show unsupported message if neither works.

## Architecture

### State Model

Central state object in `app.js`, updated via a simple `setState()` function that re-renders affected UI sections:

```js
{
  text: "",                    // User's full text
  template: "motivational",   // Selected template ID
  color: "#7dd3fc",           // Selected color
  font: "Impact",             // Selected font
  animation: "fade",          // Text animation type
  speed: 0.5,                 // Seconds per word
  clips: [                    // Generated video clips
    { id, status, blobUrl, prompt, error }
    // status: "pending" | "generating" | "ready" | "error"
  ],
  generation: {
    status: "idle",           // "idle" | "generating" | "done" | "error"
    progress: 0,              // 0-100
    estimatedCost: 0          // Shown before generation starts
  },
  export: {
    status: "idle",           // "idle" | "exporting" | "done" | "error"
    progress: 0
  }
}
```

State change rules:
- Changing text/font/animation/speed → re-render overlay only (no new API calls, clips are reused)
- Changing template/color → clips must be regenerated (new prompts)
- UI updates via a `render()` function that reads state and updates DOM

### Data Flow

```
User Input (text, template, options)
    ↓
Prompt Builder (template + options → Kling prompt)
    ↓
API Proxy (adds API key, forwards to Kling)
    ↓
Kling AI (generates 5-10s video clips, ~30-120s wait)
    ↓
Text Overlay (word-by-word animation over video)
    ↓
Video Composer (combine clips + text → final export)
```

### File Structure

```
Video Clone/
├── index.html              — Editor UI
├── css/
│   └── style.css           — All styling
├── js/
│   ├── app.js              — Main app, state management, UI logic
│   ├── prompt-builder.js   — Template → Kling prompt generation
│   ├── kling-api.js        — Kling AI API client (talks to proxy)
│   ├── text-overlay.js     — Word-by-word text animation
│   ├── video-composer.js   — Combine clips + text overlay
│   ├── exporter.js         — Final video export (MediaRecorder)
│   └── templates.js        — Template definitions
├── assets/
│   └── fonts/              — Bold display fonts
└── server/
    └── proxy.js            — Node.js API proxy for Kling
```

## Components

### 1. Editor UI

Two-panel layout:

**Left Sidebar (280px) — Settings:**
- Template selection (2×2 grid with icons): Motivational, Story, Facts, Dramatic
- Text input (textarea, full story text)
- Color scheme (preset circles): Cyan, Purple, Green, Orange, Pink
- Font selection (dropdown): Impact, Anton, Bebas Neue etc.
- Text animation (toggle buttons): Fade, Zoom, Slide
- Speed slider (slow ↔ fast)

**Center — Preview:**
- Phone-frame container (9:16 aspect ratio)
- Shows generated video with text overlay
- Play/Pause controls

**Top Bar:**
- App logo ("WireFrame Studio")
- Preview button
- Export Video button (primary CTA)

### 2. Prompt Builder

Each template defines base prompts for different scene types. The prompt builder combines:
- Template base prompt (wireframe aesthetic, neon colors, dark background)
- User's color choice (mapped to prompt terms like "cyan neon glow")
- Scene variation (the builder generates multiple scene prompts for longer texts)

**Template definition structure:**
```js
{
  name: "Motivational",
  icon: "🧠",
  basePrompt: "3D wireframe holographic figure, {color} neon glow, dark background, tron aesthetic, cinematic lighting, 9:16 vertical",
  sceneVariants: [
    "sitting on a couch, relaxed pose, room interior",
    "working at a desk with laptop, focused",
    "two figures in a kitchen, conversation",
    "single figure standing on neon grid floor, powerful pose",
    "figure looking at floating screens, technology",
    "figure walking through corridor, dramatic lighting"
  ],
  defaultColor: "cyan"
}
```

**Scene count logic:**
- The text is split into words
- Based on speed setting, calculate total video duration
- Each Kling clip is 5 seconds (fixed request duration)
- Number of clips needed = total duration / 5
- Prompt builder selects scene variants (cycling through if needed, but with enough variants to minimize repetition)

### 3. Kling API Client

- Sends video generation requests to the local API proxy
- Supports parallel generation (max 3 concurrent clips)
- Polls for completion status every 3 seconds, timeout after 3 minutes per clip
- Downloads finished video clips as blob URLs
- Clips cached in memory as blob URLs for the session — reused when only text/overlay settings change

**API flow:**
1. POST `/api/generate` with prompt, duration, aspect ratio
2. Receive task ID
3. Poll `/api/status/{taskId}` every 3s until complete (max 60 polls = 3 min)
4. GET `/api/download/{taskId}` to retrieve video

**Retry logic:**
- Automatic retry: up to 2 retries on 5xx or network errors, with 5s/10s backoff
- User-initiated retry: retry button shown on timeout or persistent failure
- 4xx errors (bad prompt, auth) are not retried automatically

### 4. Text Overlay

- Splits user text into words
- Calculates timing per word based on speed setting
- Punctuation words (ending in `.`, `!`, `?`) get 1.5× display time for natural pauses
- Renders on a Canvas layer positioned over the video element
- Bold, white text with dark shadow for readability
- Supports animations:
  - **Fade:** opacity 0→1→0
  - **Zoom:** scale 0.5→1.0 with fade
  - **Slide:** slide up from bottom with fade
- Text position: center-bottom of frame (like in the reference video)

### 5. Video Composer

- Plays Kling clips sequentially in a `<video>` element
- Captures the video + canvas overlay together using a combined canvas
- Draws each frame: video frame + text overlay
- Hard cuts between clips (v1 — matches the reference TikTok style)

**Audio handling (v1):** Kling clips may include generated audio. In v1, all Kling audio is muted — the exported video is silent. Background music support is a future feature (see Extensibility).

### 6. Exporter

- Uses offline rendering: draws frames to canvas at a controlled rate (not real-time) to prevent frame drops
- Composites video frame + text overlay per frame
- Encodes via `MediaRecorder` (VP9, fallback VP8)
- Fallback resolution: 720×1280 if 1080×1920 causes performance issues
- Shows progress bar during export
- Triggers download when complete

### 7. API Proxy (server/proxy.js)

Minimal Node.js Express server:
- Stores Kling API key in environment variable
- Proxies requests from frontend to Kling API
- Endpoints: `/api/generate`, `/api/status/:id`, `/api/download/:id` (whitelisted — no arbitrary URL proxying)
- CORS enabled for local development
- Rate limiting: max 10 requests/minute per IP on `/api/generate`, no limit on `/api/status` and `/api/download` (polling endpoints)
- Can be deployed as Cloudflare Worker for production

## Templates (Initial Set)

1. **Motivational** 🧠 — Person reflecting, growing, overcoming obstacles. Cyan default.
2. **Story** 💡 — Narrative scenes, multiple characters, conversations. Purple default.
3. **Facts** ⚡ — Single figure presenting information, tech aesthetic. Green default.
4. **Dramatic** 🔥 — Intense poses, dramatic lighting, high contrast. Orange default.

## User Customization Options

| Option | Type | Values |
|--------|------|--------|
| Template | Grid select | Motivational, Story, Facts, Dramatic |
| Text | Textarea | Free text input |
| Color scheme | Preset circles | Cyan, Purple, Green, Orange, Pink |
| Font | Dropdown | Impact, Anton, Bebas Neue, Oswald, Montserrat Black |
| Text animation | Toggle buttons | Fade, Zoom, Slide |
| Speed | Slider | 0.3s - 1.0s per word |

## Limits & Cost Preview

- **Clip duration:** Always request 5s clips from Kling API (fixed, predictable timing)
- **Max clip count:** 12 clips per video = 60s max duration (prevents runaway costs)
- **Max text length:** UI enforces a dynamic word limit based on speed setting (max words = 60s / speed). At 0.5s/word = 120 words max. UI shows remaining word count.
- **Cost preview:** Before generation, the UI shows estimated clip count and cost range
- Example: "This will generate 8 clips (~$0.80-2.40). Continue?"

## Error Handling

- **API timeout:** Show retry button, keep generated clips cached
- **Generation failure:** Show error message with option to regenerate specific clip
- **Export failure:** Fallback to lower resolution, show error state
- **No API key:** Show setup instructions on first visit

## Future Extensibility

- Additional output formats (16:9, 1:1) — change aspect ratio in prompt + canvas size
- User accounts / saved projects — add auth layer + localStorage or database
- More templates — add entries to templates.js
- More visual styles — modify base prompts (not just wireframe, but also cartoon, realistic etc.)
- Server-side export — add FFmpeg backend for MP4 output
- Background music — add audio track selection + mixing

## Cost Estimate

- ~$0.10-0.30 per Kling video clip
- A 60-second video needs ~6-12 clips = ~$0.60-3.60 per video
- No hosting cost if run locally
- API proxy on Cloudflare Workers: free tier sufficient for personal use
