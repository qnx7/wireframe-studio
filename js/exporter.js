// WireFrame Studio — Video Exporter

globalThis.Exporter = {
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
