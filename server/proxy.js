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
