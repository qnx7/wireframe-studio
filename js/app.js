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
          ${s.export.status === 'exporting' ? `
            <div class="export-progress">
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${s.export.progress}%"></div>
              </div>
              <span class="progress-text">Export: ${s.export.progress}%</span>
            </div>
          ` : ''}
        </div>
      </div>
      <div class="preview-info">9:16 Preview</div>
    `;

    const playBtn = document.getElementById('btn-play');
    if (playBtn) {
      playBtn.addEventListener('click', () => this.playPreview());
    }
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
        this.renderSidebar();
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
