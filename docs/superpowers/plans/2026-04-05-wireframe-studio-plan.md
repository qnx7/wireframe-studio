# WireFrame Studio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a web-based video creator where users enter text, pick a template and style options, and get a TikTok-style video with AI-generated wireframe/neon clips and word-by-word text overlay.

**Architecture:** Vanilla JS frontend with a Node.js API proxy for Kling AI. The frontend handles text input, template selection, prompt building, text overlay rendering, and video export. The proxy protects the Kling API key and rate-limits generation requests.

**Tech Stack:** HTML, CSS, Vanilla JS, Node.js + Express (proxy), Kling AI API, Canvas 2D, MediaRecorder API

**Spec:** `docs/superpowers/specs/2026-04-05-wireframe-studio-design.md`

---

## File Map

| File | Responsibility |
|------|---------------|
| `index.html` | Editor UI structure — sidebar, preview area, top bar |
| `css/style.css` | All styling — dark theme, sidebar, preview phone frame, controls |
| `js/app.js` | State management, UI rendering, event binding, orchestration |
| `js/templates.js` | Template definitions (name, icon, basePrompt, sceneVariants, defaultColor) |
| `js/prompt-builder.js` | Combines template + user options into Kling prompts, calculates clip count |
| `js/kling-api.js` | API client — generate, poll, download clips via proxy |
| `js/text-overlay.js` | Word splitting, timing calculation, canvas text rendering with animations |
| `js/video-composer.js` | Sequential clip playback, composites video + text overlay on canvas |
| `js/exporter.js` | Offline canvas rendering → MediaRecorder → WebM download |
| `server/proxy.js` | Express server — proxies to Kling API, rate limits, CORS |
| `server/package.json` | Server dependencies (express, express-rate-limit, dotenv) |
| `server/.env.example` | Example environment file with KLING_API_KEY placeholder |
| `tests/prompt-builder.test.js` | Tests for prompt generation and clip count calculation |
| `tests/text-overlay.test.js` | Tests for word splitting, timing, and punctuation handling |

---

### Task 1: Project Scaffolding

**Files:**
- Create: `index.html`, `css/style.css`, `js/app.js`, `server/package.json`, `server/.env.example`, `.gitignore`

- [ ] **Step 1: Create directory structure**

```bash
mkdir -p css js assets/fonts server tests
```

- [ ] **Step 2: Create .gitignore**

```
node_modules/
server/.env
.superpowers/
temp-frames/
```

- [ ] **Step 3: Create minimal index.html**

```html
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WireFrame Studio</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
  <div id="app">
    <header class="top-bar">
      <div class="logo">WireFrame Studio</div>
      <div class="actions">
        <button id="btn-preview" class="btn btn-secondary">Preview</button>
        <button id="btn-export" class="btn btn-primary">Export Video</button>
      </div>
    </header>
    <main class="editor">
      <aside class="sidebar" id="sidebar"></aside>
      <section class="preview-area" id="preview-area"></section>
    </main>
  </div>

  <script src="js/templates.js"></script>
  <script src="js/prompt-builder.js"></script>
  <script src="js/kling-api.js"></script>
  <script src="js/text-overlay.js"></script>
  <script src="js/video-composer.js"></script>
  <script src="js/exporter.js"></script>
  <script src="js/app.js"></script>
</body>
</html>
```

- [ ] **Step 4: Create minimal style.css with dark theme base**

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #0a0a0f;
  --surface: #111;
  --surface-2: #1a1a2e;
  --border: #222;
  --border-2: #333;
  --text: #ccc;
  --text-muted: #888;
  --accent: #7dd3fc;
  --accent-purple: #c084fc;
  --accent-green: #34d399;
  --accent-orange: #fb923c;
  --accent-pink: #f472b6;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: var(--bg);
  color: var(--text);
  height: 100vh;
  overflow: hidden;
}

#app { display: flex; flex-direction: column; height: 100vh; }

.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.logo { color: var(--accent); font-weight: bold; font-size: 16px; }

.actions { display: flex; gap: 8px; }

.btn {
  padding: 6px 14px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  cursor: pointer;
}

.btn-secondary { background: #1e3a5f; color: var(--accent); }
.btn-primary { background: var(--accent); color: #000; font-weight: bold; }

.editor { display: flex; flex: 1; overflow: hidden; }

.sidebar {
  width: 280px;
  background: var(--surface);
  border-right: 1px solid var(--border);
  padding: 16px;
  overflow-y: auto;
  flex-shrink: 0;
}

.preview-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
}
```

- [ ] **Step 5: Create empty JS module files**

Create each JS file with a module comment header:

`js/templates.js`:
```js
// WireFrame Studio — Template Definitions
```

`js/prompt-builder.js`:
```js
// WireFrame Studio — Prompt Builder
```

`js/kling-api.js`:
```js
// WireFrame Studio — Kling AI API Client
```

`js/text-overlay.js`:
```js
// WireFrame Studio — Text Overlay Engine
```

`js/video-composer.js`:
```js
// WireFrame Studio — Video Composer
```

`js/exporter.js`:
```js
// WireFrame Studio — Video Exporter
```

`js/app.js`:
```js
// WireFrame Studio — Main Application
```

- [ ] **Step 6: Create server package.json and .env.example**

`server/package.json`:
```json
{
  "name": "wireframe-studio-proxy",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "node proxy.js"
  },
  "dependencies": {
    "express": "^4.21.0",
    "express-rate-limit": "^7.4.0",
    "dotenv": "^16.4.0",
    "cors": "^2.8.5"
  }
}
```

`server/.env.example`:
```
KLING_API_KEY=your_kling_api_key_here
KLING_API_BASE=https://api.klingai.com
PORT=3001
```

- [ ] **Step 7: Open index.html in browser to verify dark layout renders**

Run: Open `index.html` in browser.
Expected: Dark background, top bar with logo and buttons, empty sidebar and preview area.

- [ ] **Step 8: Commit**

```bash
git init
git add .gitignore index.html css/style.css js/*.js server/package.json server/.env.example
git commit -m "feat: scaffold project structure with dark theme layout"
```

---

### Task 2: Template Definitions

**Files:**
- Create: `js/templates.js`
- Test: `tests/prompt-builder.test.js` (template validation)

- [ ] **Step 1: Write template data**

`js/templates.js`:
```js
// WireFrame Studio — Template Definitions

const TEMPLATES = {
  motivational: {
    name: "Motivational",
    icon: "\u{1F9E0}",
    basePrompt: "3D wireframe holographic figure, {color} neon glow, dark background with subtle grid floor, tron aesthetic, cinematic lighting, 9:16 vertical format",
    sceneVariants: [
      "sitting on a couch in a living room, relaxed thoughtful pose, american flag on wall",
      "working intensely at a desk with glowing laptop, focused determination",
      "two figures in a modern kitchen having a deep conversation, neon wall art",
      "single figure standing powerfully on neon grid floor, arms crossed",
      "figure looking at multiple floating holographic screens, technology hub",
      "figure walking through a dark corridor with dramatic side lighting"
    ],
    defaultColor: "cyan"
  },
  story: {
    name: "Story",
    icon: "\u{1F4A1}",
    basePrompt: "3D wireframe holographic characters, {color} neon glow, dark cinematic environment, tron aesthetic, dramatic narrative lighting, 9:16 vertical format",
    sceneVariants: [
      "two figures sitting across from each other at a table, intense discussion",
      "figure standing alone at a window looking out at a neon cityscape",
      "group of three figures in a meeting room with holographic displays",
      "figure running through a dark alley with neon reflections on wet ground",
      "two figures embracing in an emotional moment, soft purple glow",
      "figure sitting on stairs alone, contemplative mood, dim lighting"
    ],
    defaultColor: "purple"
  },
  facts: {
    name: "Facts",
    icon: "\u{26A1}",
    basePrompt: "3D wireframe holographic figure, {color} neon glow, dark tech environment, tron aesthetic, clean futuristic lighting, 9:16 vertical format",
    sceneVariants: [
      "figure standing in front of a massive holographic data display",
      "figure pointing at floating charts and graphs, presenting information",
      "figure surrounded by orbiting data nodes and connection lines",
      "figure in a server room with rows of glowing equipment",
      "figure holding a glowing holographic globe, rotating data",
      "figure at a command center with multiple screens showing statistics"
    ],
    defaultColor: "green"
  },
  dramatic: {
    name: "Dramatic",
    icon: "\u{1F525}",
    basePrompt: "3D wireframe holographic figure, {color} neon glow, dark dramatic environment, tron aesthetic, high contrast cinematic lighting, 9:16 vertical format",
    sceneVariants: [
      "figure standing on edge of a cliff overlooking a neon abyss",
      "figure smashing through a wall of digital barriers, explosive energy",
      "figure meditating in center of a swirling vortex of data particles",
      "figure facing a massive looming shadow figure, confrontation",
      "figure rising from the ground surrounded by energy waves",
      "figure standing in rain on a rooftop, lightning illuminating the scene"
    ],
    defaultColor: "orange"
  }
};

const COLOR_MAP = {
  "#7dd3fc": "cyan",
  "#c084fc": "purple",
  "#34d399": "green",
  "#fb923c": "orange",
  "#f472b6": "pink"
};

const FONTS = ["Impact", "Anton", "Bebas Neue", "Oswald", "Montserrat"];

const ANIMATIONS = ["fade", "zoom", "slide"];
```

- [ ] **Step 2: Commit**

```bash
git add js/templates.js
git commit -m "feat: add template definitions with 4 templates and 6 scene variants each"
```

---

### Task 3: Prompt Builder with Tests

**Files:**
- Create: `js/prompt-builder.js`, `tests/prompt-builder.test.js`

- [ ] **Step 1: Write failing tests**

`tests/prompt-builder.test.js`:
```js
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Load templates and prompt builder as modules for testing
// We need to eval them since they use global vars (no ES modules in vanilla JS)
import { readFileSync } from 'node:fs';
const templatesCode = readFileSync('js/templates.js', 'utf-8');
const builderCode = readFileSync('js/prompt-builder.js', 'utf-8');
eval(templatesCode);
eval(builderCode);

describe('PromptBuilder', () => {
  describe('calculateClipCount', () => {
    it('returns correct count for short text at default speed', () => {
      // 10 words at 0.5s/word = 5s total = 1 clip
      const count = PromptBuilder.calculateClipCount(10, 0.5);
      assert.equal(count, 1);
    });

    it('returns correct count for longer text', () => {
      // 50 words at 0.5s/word = 25s total = 5 clips (ceil(25/5))
      const count = PromptBuilder.calculateClipCount(50, 0.5);
      assert.equal(count, 5);
    });

    it('caps at 12 clips maximum', () => {
      const count = PromptBuilder.calculateClipCount(500, 0.5);
      assert.equal(count, 12);
    });

    it('returns 1 for empty text', () => {
      const count = PromptBuilder.calculateClipCount(0, 0.5);
      assert.equal(count, 1);
    });
  });

  describe('maxWords', () => {
    it('calculates max words based on speed', () => {
      // 60s max / 0.5s per word = 120 words
      const max = PromptBuilder.maxWords(0.5);
      assert.equal(max, 120);
    });

    it('calculates max words at slow speed', () => {
      // 60s / 1.0s = 60 words
      const max = PromptBuilder.maxWords(1.0);
      assert.equal(max, 60);
    });

    it('calculates max words at fast speed', () => {
      // 60s / 0.3s = 200 words
      const max = PromptBuilder.maxWords(0.3);
      assert.equal(max, 200);
    });
  });

  describe('buildPrompts', () => {
    it('generates correct number of prompts', () => {
      const prompts = PromptBuilder.buildPrompts('motivational', '#7dd3fc', 3);
      assert.equal(prompts.length, 3);
    });

    it('includes color in prompt', () => {
      const prompts = PromptBuilder.buildPrompts('motivational', '#7dd3fc', 1);
      assert.ok(prompts[0].includes('cyan'));
    });

    it('includes scene variant in prompt', () => {
      const prompts = PromptBuilder.buildPrompts('motivational', '#7dd3fc', 1);
      // Should contain part of a scene variant
      assert.ok(prompts[0].length > 50);
    });

    it('cycles scene variants when clip count exceeds variants', () => {
      const prompts = PromptBuilder.buildPrompts('motivational', '#7dd3fc', 8);
      assert.equal(prompts.length, 8);
      // Variant index 6 and 7 should cycle back to 0 and 1
    });

    it('estimates cost correctly', () => {
      const cost = PromptBuilder.estimateCost(5);
      assert.ok(cost.min >= 0.50);
      assert.ok(cost.max <= 1.50);
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/prompt-builder.test.js`
Expected: FAIL — `PromptBuilder is not defined`

- [ ] **Step 3: Implement prompt-builder.js**

`js/prompt-builder.js`:
```js
// WireFrame Studio — Prompt Builder

const PromptBuilder = {
  CLIP_DURATION: 5,
  MAX_CLIPS: 12,
  MAX_VIDEO_DURATION: 60,
  COST_PER_CLIP: { min: 0.10, max: 0.30 },

  calculateClipCount(wordCount, speed) {
    if (wordCount <= 0) return 1;
    const totalDuration = wordCount * speed;
    const clips = Math.ceil(totalDuration / this.CLIP_DURATION);
    return Math.min(Math.max(clips, 1), this.MAX_CLIPS);
  },

  maxWords(speed) {
    return Math.floor(this.MAX_VIDEO_DURATION / speed);
  },

  buildPrompts(templateId, colorHex, clipCount) {
    const template = TEMPLATES[templateId];
    if (!template) throw new Error(`Unknown template: ${templateId}`);

    const colorName = COLOR_MAP[colorHex] || 'cyan';
    const basePrompt = template.basePrompt.replace('{color}', colorName);
    const variants = template.sceneVariants;

    const prompts = [];
    for (let i = 0; i < clipCount; i++) {
      const variant = variants[i % variants.length];
      prompts.push(`${basePrompt}, ${variant}`);
    }
    return prompts;
  },

  estimateCost(clipCount) {
    return {
      min: parseFloat((clipCount * this.COST_PER_CLIP.min).toFixed(2)),
      max: parseFloat((clipCount * this.COST_PER_CLIP.max).toFixed(2))
    };
  }
};
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/prompt-builder.test.js`
Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add js/prompt-builder.js tests/prompt-builder.test.js
git commit -m "feat: add prompt builder with clip count calculation and cost estimation"
```

---

### Task 4: Text Overlay Engine with Tests

**Files:**
- Create: `js/text-overlay.js`, `tests/text-overlay.test.js`

- [ ] **Step 1: Write failing tests**

`tests/text-overlay.test.js`:
```js
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { readFileSync } from 'node:fs';
eval(readFileSync('js/text-overlay.js', 'utf-8'));

describe('TextOverlay', () => {
  describe('splitWords', () => {
    it('splits text into words', () => {
      const words = TextOverlay.splitWords('Hello world test');
      assert.deepEqual(words, ['Hello', 'world', 'test']);
    });

    it('handles extra whitespace', () => {
      const words = TextOverlay.splitWords('  Hello   world  ');
      assert.deepEqual(words, ['Hello', 'world']);
    });

    it('returns empty array for empty string', () => {
      const words = TextOverlay.splitWords('');
      assert.deepEqual(words, []);
    });
  });

  describe('calculateTimings', () => {
    it('assigns correct duration per word', () => {
      const timings = TextOverlay.calculateTimings(['Hello', 'world'], 0.5);
      assert.equal(timings[0].duration, 0.5);
      assert.equal(timings[1].duration, 0.5);
    });

    it('gives punctuation words 1.5x duration', () => {
      const timings = TextOverlay.calculateTimings(['Hello.', 'world'], 0.5);
      assert.equal(timings[0].duration, 0.75); // 0.5 * 1.5
      assert.equal(timings[1].duration, 0.5);
    });

    it('sets correct start times', () => {
      const timings = TextOverlay.calculateTimings(['A', 'B', 'C'], 1.0);
      assert.equal(timings[0].start, 0);
      assert.equal(timings[1].start, 1.0);
      assert.equal(timings[2].start, 2.0);
    });

    it('handles punctuation in start time accumulation', () => {
      const timings = TextOverlay.calculateTimings(['Hey!', 'world'], 0.5);
      assert.equal(timings[0].start, 0);
      assert.equal(timings[0].duration, 0.75);
      assert.equal(timings[1].start, 0.75);
    });
  });

  describe('getWordAtTime', () => {
    it('returns correct word for given time', () => {
      const timings = TextOverlay.calculateTimings(['A', 'B', 'C'], 1.0);
      assert.equal(TextOverlay.getWordAtTime(timings, 0.5).word, 'A');
      assert.equal(TextOverlay.getWordAtTime(timings, 1.5).word, 'B');
      assert.equal(TextOverlay.getWordAtTime(timings, 2.5).word, 'C');
    });

    it('returns null after all words are done', () => {
      const timings = TextOverlay.calculateTimings(['A'], 1.0);
      const result = TextOverlay.getWordAtTime(timings, 2.0);
      assert.equal(result, null);
    });

    it('returns progress within word duration', () => {
      const timings = TextOverlay.calculateTimings(['Hello'], 1.0);
      const result = TextOverlay.getWordAtTime(timings, 0.5);
      assert.ok(result.progress >= 0.4 && result.progress <= 0.6);
    });
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/text-overlay.test.js`
Expected: FAIL — `TextOverlay is not defined`

- [ ] **Step 3: Implement text-overlay.js**

`js/text-overlay.js`:
```js
// WireFrame Studio — Text Overlay Engine

const TextOverlay = {
  splitWords(text) {
    return text.trim().split(/\s+/).filter(w => w.length > 0);
  },

  calculateTimings(words, speed) {
    const PUNCTUATION_MULTIPLIER = 1.5;
    const timings = [];
    let currentTime = 0;

    for (const word of words) {
      const hasPunctuation = /[.!?]$/.test(word);
      const duration = hasPunctuation ? speed * PUNCTUATION_MULTIPLIER : speed;
      timings.push({ word, start: currentTime, duration });
      currentTime += duration;
    }

    return timings;
  },

  getWordAtTime(timings, time) {
    for (const entry of timings) {
      if (time >= entry.start && time < entry.start + entry.duration) {
        const progress = (time - entry.start) / entry.duration;
        return { word: entry.word, progress, duration: entry.duration };
      }
    }
    return null;
  },

  render(ctx, word, progress, animation, font, canvasWidth, canvasHeight) {
    if (!word) return;

    ctx.save();
    ctx.font = `bold 72px ${font}, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const x = canvasWidth / 2;
    const y = canvasHeight * 0.65;

    let alpha = 1;
    let scale = 1;
    let offsetY = 0;

    switch (animation) {
      case 'fade':
        if (progress < 0.15) alpha = progress / 0.15;
        else if (progress > 0.85) alpha = (1 - progress) / 0.15;
        break;
      case 'zoom':
        if (progress < 0.15) {
          alpha = progress / 0.15;
          scale = 0.5 + 0.5 * (progress / 0.15);
        } else if (progress > 0.85) {
          alpha = (1 - progress) / 0.15;
        }
        break;
      case 'slide':
        if (progress < 0.15) {
          alpha = progress / 0.15;
          offsetY = 30 * (1 - progress / 0.15);
        } else if (progress > 0.85) {
          alpha = (1 - progress) / 0.15;
        }
        break;
    }

    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y + offsetY);
    ctx.scale(scale, scale);

    // Shadow for readability
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // White text with stroke
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.lineWidth = 4;
    ctx.strokeText(word.toUpperCase(), 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(word.toUpperCase(), 0, 0);

    ctx.restore();
  }
};
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/text-overlay.test.js`
Expected: All tests PASS

- [ ] **Step 5: Commit**

```bash
git add js/text-overlay.js tests/text-overlay.test.js
git commit -m "feat: add text overlay engine with word timing and animation rendering"
```

---

### Task 5: API Proxy Server

**Files:**
- Create: `server/proxy.js`

- [ ] **Step 1: Install server dependencies**

```bash
cd server && npm install && cd ..
```

- [ ] **Step 2: Implement proxy.js**

`server/proxy.js`:
```js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
app.use(cors());
app.use(express.json());

const KLING_API_KEY = process.env.KLING_API_KEY;
const KLING_API_BASE = process.env.KLING_API_BASE || 'https://api.klingai.com';
const PORT = process.env.PORT || 3001;

if (!KLING_API_KEY) {
  console.error('ERROR: KLING_API_KEY not set in .env file');
  process.exit(1);
}

// Rate limit only on generation endpoint
const generateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Too many generation requests. Max 10 per minute.' }
});

// Generate video clip
app.post('/api/generate', generateLimiter, async (req, res) => {
  try {
    const { prompt, duration = 5, aspect_ratio = '9:16' } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

    const response = await fetch(`${KLING_API_BASE}/v1/videos/text2video`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${KLING_API_KEY}`
      },
      body: JSON.stringify({
        prompt,
        duration: String(duration),
        aspect_ratio,
        model: 'kling-v1'
      })
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error('Generate error:', err.message);
    res.status(500).json({ error: 'Failed to generate video' });
  }
});

// Poll status (no rate limit)
app.get('/api/status/:taskId', async (req, res) => {
  try {
    const response = await fetch(`${KLING_API_BASE}/v1/videos/text2video/${req.params.taskId}`, {
      headers: { 'Authorization': `Bearer ${KLING_API_KEY}` }
    });
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error('Status error:', err.message);
    res.status(500).json({ error: 'Failed to check status' });
  }
});

// Download video (no rate limit)
app.get('/api/download/:taskId', async (req, res) => {
  try {
    const response = await fetch(`${KLING_API_BASE}/v1/videos/text2video/${req.params.taskId}`, {
      headers: { 'Authorization': `Bearer ${KLING_API_KEY}` }
    });
    const data = await response.json();

    if (data.data && data.data.video_url) {
      res.json({ video_url: data.data.video_url });
    } else {
      res.status(404).json({ error: 'Video not ready or not found' });
    }
  } catch (err) {
    console.error('Download error:', err.message);
    res.status(500).json({ error: 'Failed to download video' });
  }
});

// Serve static frontend files
app.use(express.static('..'));

app.listen(PORT, () => {
  console.log(`WireFrame Studio proxy running on http://localhost:${PORT}`);
});
```

- [ ] **Step 3: Verify server starts without API key (should show error)**

Run: `cd server && node proxy.js`
Expected: `ERROR: KLING_API_KEY not set in .env file` and process exits.

- [ ] **Step 4: Commit**

```bash
git add server/proxy.js
git commit -m "feat: add API proxy server with rate limiting and Kling API forwarding"
```

---

### Task 6: Kling API Client (Frontend)

**Files:**
- Create: `js/kling-api.js`

- [ ] **Step 1: Implement kling-api.js**

`js/kling-api.js`:
```js
// WireFrame Studio — Kling AI API Client

const KlingAPI = {
  BASE_URL: 'http://localhost:3001',
  POLL_INTERVAL: 3000,
  MAX_POLLS: 60,
  MAX_CONCURRENT: 3,
  MAX_RETRIES: 2,
  RETRY_DELAYS: [5000, 10000],

  async generate(prompt, duration = 5) {
    const response = await this._fetchWithRetry(`${this.BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, duration, aspect_ratio: '9:16' })
    });
    return response;
  },

  async pollUntilReady(taskId, onProgress) {
    for (let i = 0; i < this.MAX_POLLS; i++) {
      const data = await this._fetchWithRetry(`${this.BASE_URL}/api/status/${taskId}`);

      if (data.data && data.data.status === 'completed') {
        return data;
      }

      if (data.data && data.data.status === 'failed') {
        throw new Error(`Generation failed: ${data.data.error || 'Unknown error'}`);
      }

      if (onProgress) {
        onProgress(Math.round((i / this.MAX_POLLS) * 100));
      }

      await new Promise(r => setTimeout(r, this.POLL_INTERVAL));
    }

    throw new Error('Generation timed out after 3 minutes');
  },

  async downloadClip(taskId) {
    const data = await this._fetchWithRetry(`${this.BASE_URL}/api/download/${taskId}`);
    if (!data.video_url) throw new Error('No video URL returned');

    const videoResponse = await fetch(data.video_url);
    const blob = await videoResponse.blob();
    return URL.createObjectURL(blob);
  },

  async generateClips(prompts, onClipProgress) {
    const clips = [];
    const queue = prompts.map((prompt, index) => ({ prompt, index }));
    const active = [];

    const processNext = async () => {
      if (queue.length === 0) return;
      const { prompt, index } = queue.shift();

      try {
        if (onClipProgress) onClipProgress(index, 'generating');

        const genResult = await this.generate(prompt);
        const taskId = genResult.data?.task_id;
        if (!taskId) throw new Error('No task ID returned');

        await this.pollUntilReady(taskId, (progress) => {
          if (onClipProgress) onClipProgress(index, 'polling', progress);
        });

        const blobUrl = await this.downloadClip(taskId);
        clips[index] = { status: 'ready', blobUrl, prompt };

        if (onClipProgress) onClipProgress(index, 'ready');
      } catch (err) {
        clips[index] = { status: 'error', error: err.message, prompt };
        if (onClipProgress) onClipProgress(index, 'error', 0, err.message);
      }

      await processNext();
    };

    const workers = [];
    for (let i = 0; i < Math.min(this.MAX_CONCURRENT, prompts.length); i++) {
      workers.push(processNext());
    }

    await Promise.all(workers);
    return clips;
  },

  async _fetchWithRetry(url, options = {}, attempt = 0) {
    try {
      const response = await fetch(url, options);

      if (response.status >= 500 && attempt < this.MAX_RETRIES) {
        await new Promise(r => setTimeout(r, this.RETRY_DELAYS[attempt]));
        return this._fetchWithRetry(url, options, attempt + 1);
      }

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      return response.json();
    } catch (err) {
      if (err.name === 'TypeError' && attempt < this.MAX_RETRIES) {
        await new Promise(r => setTimeout(r, this.RETRY_DELAYS[attempt]));
        return this._fetchWithRetry(url, options, attempt + 1);
      }
      throw err;
    }
  }
};
```

- [ ] **Step 2: Commit**

```bash
git add js/kling-api.js
git commit -m "feat: add Kling API client with parallel generation, polling, and retry logic"
```

---

### Task 7: Editor UI — Sidebar Controls

**Files:**
- Modify: `index.html`
- Modify: `css/style.css`
- Modify: `js/app.js`

- [ ] **Step 1: Add sidebar HTML structure to app.js (dynamic rendering)**

`js/app.js`:
```js
// WireFrame Studio — Main Application

const App = {
  state: {
    text: '',
    template: 'motivational',
    color: '#7dd3fc',
    font: 'Impact',
    animation: 'fade',
    speed: 0.5,
    clips: [],
    generation: { status: 'idle', progress: 0, estimatedCost: 0 },
    export: { status: 'idle', progress: 0 }
  },

  setState(updates) {
    Object.assign(this.state, updates);
    this.render();
  },

  init() {
    this.renderSidebar();
    this.renderPreview();
    this.bindEvents();
  },

  renderSidebar() {
    const sidebar = document.getElementById('sidebar');
    const s = this.state;
    const maxWords = PromptBuilder.maxWords(s.speed);
    const wordCount = TextOverlay.splitWords(s.text).length;
    const clipCount = PromptBuilder.calculateClipCount(wordCount, s.speed);
    const cost = PromptBuilder.estimateCost(clipCount);

    sidebar.innerHTML = `
      <div class="control-group">
        <label class="control-label">Template</label>
        <div class="template-grid">
          ${Object.entries(TEMPLATES).map(([id, t]) => `
            <div class="template-card ${s.template === id ? 'active' : ''}" data-template="${id}">
              <div class="template-icon">${t.icon}</div>
              <div class="template-name">${t.name}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="control-group">
        <label class="control-label">Dein Text <span class="word-count ${wordCount > maxWords ? 'over-limit' : ''}">${wordCount}/${maxWords}</span></label>
        <textarea id="text-input" class="text-input" placeholder="Gib deinen Text hier ein...">${s.text}</textarea>
      </div>

      <div class="control-group">
        <label class="control-label">Farbschema</label>
        <div class="color-presets">
          ${Object.keys(COLOR_MAP).map(hex => `
            <div class="color-dot ${s.color === hex ? 'active' : ''}" data-color="${hex}" style="background: ${hex}"></div>
          `).join('')}
        </div>
      </div>

      <div class="control-group">
        <label class="control-label">Schriftart</label>
        <select id="font-select" class="select-input">
          ${FONTS.map(f => `<option value="${f}" ${s.font === f ? 'selected' : ''}>${f}</option>`).join('')}
        </select>
      </div>

      <div class="control-group">
        <label class="control-label">Text-Animation</label>
        <div class="animation-buttons">
          ${ANIMATIONS.map(a => `
            <button class="anim-btn ${s.animation === a ? 'active' : ''}" data-animation="${a}">${a.charAt(0).toUpperCase() + a.slice(1)}</button>
          `).join('')}
        </div>
      </div>

      <div class="control-group">
        <label class="control-label">Geschwindigkeit</label>
        <div class="speed-control">
          <span class="speed-label">Langsam</span>
          <input type="range" id="speed-slider" min="0.3" max="1.0" step="0.1" value="${s.speed}" class="slider">
          <span class="speed-label">Schnell</span>
        </div>
      </div>

      <div class="control-group">
        <div class="cost-preview">
          <span>${clipCount} Clips</span>
          <span>~$${cost.min.toFixed(2)}-${cost.max.toFixed(2)}</span>
        </div>
        <button id="btn-generate" class="btn btn-primary btn-full" ${wordCount === 0 || wordCount > maxWords ? 'disabled' : ''}>
          ${s.generation.status === 'generating' ? `Generiere... ${s.generation.progress}%` : 'Videos generieren'}
        </button>
      </div>
    `;

    this.bindSidebarEvents();
  },

  renderPreview() {
    const preview = document.getElementById('preview-area');
    const s = this.state;

    preview.innerHTML = `
      <div class="phone-frame">
        <div class="phone-screen" id="phone-screen">
          <canvas id="preview-canvas" width="1080" height="1920"></canvas>
          <video id="preview-video" muted playsinline></video>
          ${s.generation.status === 'idle' && s.clips.length === 0 ? `
            <div class="placeholder-message">
              <p>Gib Text ein und klicke "Videos generieren"</p>
            </div>
          ` : ''}
          ${s.generation.status === 'generating' ? `
            <div class="generating-overlay">
              <div class="spinner"></div>
              <p>Generiere Clips... ${s.generation.progress}%</p>
            </div>
          ` : ''}
        </div>
        <div class="phone-controls">
          <button id="btn-play" class="btn btn-secondary">Play</button>
        </div>
      </div>
      <div class="preview-info">9:16 Preview</div>
    `;
  },

  render() {
    this.renderSidebar();
    this.renderPreview();
  },

  bindSidebarEvents() {
    // Template selection
    document.querySelectorAll('.template-card').forEach(el => {
      el.addEventListener('click', () => {
        this.setState({ template: el.dataset.template, clips: [] });
      });
    });

    // Text input
    const textInput = document.getElementById('text-input');
    if (textInput) {
      textInput.addEventListener('input', (e) => {
        this.state.text = e.target.value;
        this.renderSidebar(); // Only re-render sidebar for word count
      });
    }

    // Color selection
    document.querySelectorAll('.color-dot').forEach(el => {
      el.addEventListener('click', () => {
        this.setState({ color: el.dataset.color, clips: [] });
      });
    });

    // Font selection
    const fontSelect = document.getElementById('font-select');
    if (fontSelect) {
      fontSelect.addEventListener('change', (e) => {
        this.state.font = e.target.value;
      });
    }

    // Animation buttons
    document.querySelectorAll('.anim-btn').forEach(el => {
      el.addEventListener('click', () => {
        this.state.animation = el.dataset.animation;
        this.renderSidebar();
      });
    });

    // Speed slider
    const speedSlider = document.getElementById('speed-slider');
    if (speedSlider) {
      speedSlider.addEventListener('input', (e) => {
        this.state.speed = parseFloat(e.target.value);
        this.renderSidebar();
      });
    }

    // Generate button
    const genBtn = document.getElementById('btn-generate');
    if (genBtn) {
      genBtn.addEventListener('click', () => this.startGeneration());
    }
  },

  bindEvents() {
    // Export button
    document.getElementById('btn-export').addEventListener('click', () => this.startExport());
    // Preview button
    document.getElementById('btn-preview').addEventListener('click', () => this.playPreview());
  },

  async startGeneration() {
    const s = this.state;
    const words = TextOverlay.splitWords(s.text);
    const clipCount = PromptBuilder.calculateClipCount(words.length, s.speed);
    const cost = PromptBuilder.estimateCost(clipCount);

    if (!confirm(`Dies generiert ${clipCount} Clips (~$${cost.min.toFixed(2)}-${cost.max.toFixed(2)}). Fortfahren?`)) {
      return;
    }

    const prompts = PromptBuilder.buildPrompts(s.template, s.color, clipCount);

    this.setState({
      generation: { status: 'generating', progress: 0, estimatedCost: cost },
      clips: prompts.map(p => ({ status: 'pending', blobUrl: null, prompt: p, error: null }))
    });

    try {
      const clips = await KlingAPI.generateClips(prompts, (index, status, progress) => {
        const updatedClips = [...this.state.clips];
        updatedClips[index] = { ...updatedClips[index], status };
        const readyCount = updatedClips.filter(c => c.status === 'ready').length;
        this.setState({
          clips: updatedClips,
          generation: {
            ...this.state.generation,
            progress: Math.round((readyCount / prompts.length) * 100)
          }
        });
      });

      this.setState({
        clips,
        generation: { status: 'done', progress: 100, estimatedCost: cost }
      });
    } catch (err) {
      this.setState({
        generation: { status: 'error', progress: 0, estimatedCost: cost }
      });
      alert(`Fehler: ${err.message}`);
    }
  },

  async playPreview() {
    const readyClips = this.state.clips.filter(c => c.status === 'ready');
    if (readyClips.length === 0) {
      alert('Keine Clips vorhanden. Generiere zuerst Videos.');
      return;
    }
    VideoComposer.play(
      readyClips.map(c => c.blobUrl),
      this.state
    );
  },

  async startExport() {
    const readyClips = this.state.clips.filter(c => c.status === 'ready');
    if (readyClips.length === 0) {
      alert('Keine Clips vorhanden. Generiere zuerst Videos.');
      return;
    }

    this.setState({ export: { status: 'exporting', progress: 0 } });

    try {
      await Exporter.export(
        readyClips.map(c => c.blobUrl),
        this.state,
        (progress) => {
          this.setState({ export: { status: 'exporting', progress } });
        }
      );
      this.setState({ export: { status: 'done', progress: 100 } });
    } catch (err) {
      this.setState({ export: { status: 'error', progress: 0 } });
      alert(`Export fehlgeschlagen: ${err.message}`);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
```

- [ ] **Step 2: Add sidebar control styles to style.css**

Append to `css/style.css`:
```css
/* Sidebar Controls */
.control-group { margin-bottom: 20px; }

.control-label {
  display: flex;
  justify-content: space-between;
  color: var(--text-muted);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 8px;
}

.word-count { color: var(--accent); }
.word-count.over-limit { color: #ef4444; }

.template-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }

.template-card {
  background: var(--surface-2);
  border: 1px solid var(--border-2);
  border-radius: 6px;
  padding: 8px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.2s;
}

.template-card.active {
  background: #1e3a5f;
  border-color: var(--accent);
}

.template-icon { font-size: 20px; }
.template-name { color: var(--text-muted); font-size: 11px; margin-top: 4px; }
.template-card.active .template-name { color: var(--accent); }

.text-input {
  width: 100%;
  background: var(--bg);
  border: 1px solid var(--border-2);
  border-radius: 6px;
  padding: 10px;
  color: var(--text);
  font-size: 13px;
  min-height: 80px;
  resize: vertical;
  font-family: inherit;
  line-height: 1.6;
}

.text-input:focus { outline: none; border-color: var(--accent); }

.color-presets { display: flex; gap: 8px; }

.color-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  transition: border-color 0.2s;
}

.color-dot.active { border-color: #fff; }

.select-input {
  width: 100%;
  background: var(--bg);
  border: 1px solid var(--border-2);
  border-radius: 6px;
  padding: 8px 10px;
  color: var(--text);
  font-size: 13px;
}

.animation-buttons { display: flex; gap: 6px; }

.anim-btn {
  background: var(--surface-2);
  border: 1px solid var(--border-2);
  border-radius: 4px;
  padding: 5px 10px;
  color: var(--text-muted);
  font-size: 12px;
  cursor: pointer;
}

.anim-btn.active {
  background: #1e3a5f;
  border-color: var(--accent);
  color: var(--accent);
}

.speed-control { display: flex; align-items: center; gap: 10px; }
.speed-label { color: var(--text-muted); font-size: 12px; }

.slider {
  flex: 1;
  -webkit-appearance: none;
  height: 4px;
  background: var(--border-2);
  border-radius: 2px;
  outline: none;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  background: var(--accent);
  border-radius: 50%;
  cursor: pointer;
}

.cost-preview {
  display: flex;
  justify-content: space-between;
  color: var(--text-muted);
  font-size: 12px;
  margin-bottom: 8px;
}

.btn-full { width: 100%; }
.btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* Preview Area */
.phone-frame {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.phone-screen {
  width: 216px;
  height: 384px;
  border: 2px solid var(--border-2);
  border-radius: 16px;
  overflow: hidden;
  background: #000;
  position: relative;
}

.phone-screen canvas {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  pointer-events: none;
}

.phone-screen video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}

.phone-controls { margin-top: 12px; }

.preview-info { color: #555; font-size: 12px; margin-top: 8px; }

.placeholder-message {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3;
  color: var(--text-muted);
  font-size: 13px;
  text-align: center;
  padding: 20px;
}

.generating-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 3;
  background: rgba(0,0,0,0.7);
  color: var(--text);
  font-size: 13px;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--border-2);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin { to { transform: rotate(360deg); } }
```

- [ ] **Step 3: Open index.html in browser to verify sidebar renders with all controls**

Run: Open `index.html` in browser.
Expected: Left sidebar with template grid, text area, color dots, font dropdown, animation buttons, speed slider, cost preview, and generate button. Center area shows phone frame with placeholder message.

- [ ] **Step 4: Commit**

```bash
git add js/app.js css/style.css
git commit -m "feat: add complete editor UI with sidebar controls and preview area"
```

---

### Task 8: Video Composer

**Files:**
- Create: `js/video-composer.js`

- [ ] **Step 1: Implement video-composer.js**

`js/video-composer.js`:
```js
// WireFrame Studio — Video Composer

const VideoComposer = {
  videoElement: null,
  canvas: null,
  ctx: null,
  clipUrls: [],
  currentClipIndex: 0,
  isPlaying: false,
  animationFrame: null,
  timings: null,
  startTime: 0,
  clipStartTime: 0,
  state: null,

  play(clipUrls, appState) {
    this.clipUrls = clipUrls;
    this.state = appState;
    this.currentClipIndex = 0;
    this.isPlaying = true;

    this.videoElement = document.getElementById('preview-video');
    this.canvas = document.getElementById('preview-canvas');
    this.ctx = this.canvas.getContext('2d');

    const words = TextOverlay.splitWords(appState.text);
    this.timings = TextOverlay.calculateTimings(words, appState.speed);

    this.startTime = performance.now() / 1000;
    this.playClip(0);
  },

  playClip(index) {
    if (index >= this.clipUrls.length) {
      this.stop();
      return;
    }

    this.currentClipIndex = index;
    this.videoElement.src = this.clipUrls[index];
    this.videoElement.muted = true;

    this.videoElement.onended = () => {
      this.playClip(index + 1);
    };

    this.videoElement.oncanplay = () => {
      this.videoElement.play();
      this.renderLoop();
    };

    this.videoElement.load();
  },

  renderLoop() {
    if (!this.isPlaying) return;

    const elapsed = (performance.now() / 1000) - this.startTime;

    // Clear and render text overlay
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const wordData = TextOverlay.getWordAtTime(this.timings, elapsed);
    if (wordData) {
      TextOverlay.render(
        this.ctx,
        wordData.word,
        wordData.progress,
        this.state.animation,
        this.state.font,
        this.canvas.width,
        this.canvas.height
      );
    }

    this.animationFrame = requestAnimationFrame(() => this.renderLoop());
  },

  stop() {
    this.isPlaying = false;
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    if (this.videoElement) {
      this.videoElement.pause();
    }
    if (this.ctx) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }
};
```

- [ ] **Step 2: Commit**

```bash
git add js/video-composer.js
git commit -m "feat: add video composer for sequential clip playback with text overlay"
```

---

### Task 9: Video Exporter

**Files:**
- Create: `js/exporter.js`

- [ ] **Step 1: Implement exporter.js**

`js/exporter.js`:
```js
// WireFrame Studio — Video Exporter

const Exporter = {
  async export(clipUrls, appState, onProgress) {
    const WIDTH = 1080;
    const HEIGHT = 1920;
    const FPS = 30;

    // Check codec support
    let mimeType = 'video/webm;codecs=vp9';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = 'video/webm;codecs=vp8';
      if (!MediaRecorder.isTypeSupported(mimeType)) {
        throw new Error('Dein Browser unterstützt keinen WebM-Export. Bitte nutze Chrome oder Edge.');
      }
    }

    // Create offscreen canvas
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext('2d');

    // Setup MediaRecorder
    const stream = canvas.captureStream(FPS);
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 5000000 });
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const exportDone = new Promise((resolve, reject) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'wireframe-studio-export.webm';
        a.click();
        URL.revokeObjectURL(url);
        resolve();
      };
      recorder.onerror = (e) => reject(e.error);
    });

    recorder.start();

    // Calculate text timings
    const words = TextOverlay.splitWords(appState.text);
    const timings = TextOverlay.calculateTimings(words, appState.speed);
    const totalDuration = timings.length > 0
      ? timings[timings.length - 1].start + timings[timings.length - 1].duration
      : 0;

    // Process each clip
    let elapsedTime = 0;
    for (let clipIndex = 0; clipIndex < clipUrls.length; clipIndex++) {
      const video = document.createElement('video');
      video.src = clipUrls[clipIndex];
      video.muted = true;

      await new Promise((resolve, reject) => {
        video.onloadeddata = resolve;
        video.onerror = reject;
        video.load();
      });

      const clipDuration = video.duration;
      const frameCount = Math.floor(clipDuration * FPS);
      const frameInterval = 1 / FPS;

      for (let frame = 0; frame < frameCount; frame++) {
        video.currentTime = frame * frameInterval;
        await new Promise(r => {
          video.onseeked = r;
        });

        // Draw video frame
        ctx.drawImage(video, 0, 0, WIDTH, HEIGHT);

        // Draw text overlay
        const wordData = TextOverlay.getWordAtTime(timings, elapsedTime);
        if (wordData) {
          TextOverlay.render(ctx, wordData.word, wordData.progress, appState.animation, appState.font, WIDTH, HEIGHT);
        }

        elapsedTime += frameInterval;

        // Report progress
        const totalFrames = clipUrls.length * (5 * FPS); // Approximate
        const currentFrame = clipIndex * (5 * FPS) + frame;
        if (onProgress) {
          onProgress(Math.round((currentFrame / totalFrames) * 100));
        }

        // Small yield to prevent UI freeze
        if (frame % 10 === 0) {
          await new Promise(r => setTimeout(r, 0));
        }
      }
    }

    recorder.stop();
    await exportDone;
  }
};
```

- [ ] **Step 2: Commit**

```bash
git add js/exporter.js
git commit -m "feat: add offline video exporter with codec negotiation and progress tracking"
```

---

### Task 10: Integration & Polish

**Files:**
- Modify: `js/app.js` (wire up Play button)
- Modify: `css/style.css` (export progress bar, loading states)

- [ ] **Step 1: Add export progress UI to renderPreview in app.js**

Add inside the `phone-controls` div in `renderPreview()`, after the play button:

```js
${s.export.status === 'exporting' ? `
  <div class="export-progress">
    <div class="progress-bar">
      <div class="progress-fill" style="width: ${s.export.progress}%"></div>
    </div>
    <span class="progress-text">Export: ${s.export.progress}%</span>
  </div>
` : ''}
```

- [ ] **Step 2: Add play button event binding**

In the `renderPreview()` method, after setting innerHTML, add:

```js
const playBtn = document.getElementById('btn-play');
if (playBtn) {
  playBtn.addEventListener('click', () => this.playPreview());
}
```

- [ ] **Step 3: Add progress bar styles to style.css**

```css
/* Export Progress */
.export-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.progress-bar {
  flex: 1;
  height: 4px;
  background: var(--border-2);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width 0.3s;
}

.progress-text {
  color: var(--text-muted);
  font-size: 11px;
  white-space: nowrap;
}
```

- [ ] **Step 4: Test full flow manually**

1. Open `index.html` — verify sidebar renders with all controls
2. Select different templates — verify highlighting changes
3. Type text — verify word count updates
4. Change colors — verify dot highlighting
5. Adjust speed slider — verify word limit updates
6. Click "Videos generieren" without proxy — verify error handling
7. Verify export button shows unsupported message in Safari

- [ ] **Step 5: Commit**

```bash
git add js/app.js css/style.css
git commit -m "feat: add export progress UI and wire up all interactive controls"
```

---

### Task 11: Final Cleanup & README

**Files:**
- Create: none (cleanup only)

- [ ] **Step 1: Clean up temp-frames directory**

```bash
rm -rf temp-frames
```

- [ ] **Step 2: Verify all files are committed**

```bash
git status
```

- [ ] **Step 3: Final commit if needed**

```bash
git add -A
git commit -m "chore: clean up temporary files"
```
