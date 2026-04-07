// WireFrame Studio — Video Composer

globalThis.VideoComposer = {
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
