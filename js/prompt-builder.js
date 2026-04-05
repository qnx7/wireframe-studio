// WireFrame Studio — Prompt Builder

globalThis.PromptBuilder = {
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
    const template = globalThis.TEMPLATES[templateId];
    if (!template) throw new Error(`Unknown template: ${templateId}`);

    const colorName = globalThis.COLOR_MAP[colorHex] || 'cyan';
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
