// WireFrame Studio — Text Overlay Engine

globalThis.TextOverlay = {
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
