// WireFrame Studio — Kling AI API Client

globalThis.KlingAPI = {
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
