// Standalone <qni-webgpu-circuit> matching qni-tutorial-webgpu/src/components/qni-webgpu-circuit.ts
import './qni-inline-gates.js';
const QNI_APP_BASE_URL = 'https://qniapp.github.io/qni-webgpu/';
let embedModulePromise;

function loadEmbedModule() {
  if (!embedModulePromise) {
    const base = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : import.meta.env.BASE_URL + '/';
    embedModulePromise = import(/* @vite-ignore */ `${base}qni-webgpu-9b959d6d/qni-embed.mjs`);
  }
  return embedModulePromise;
}

function buildQniAppUrl(circuitJson) {
  return QNI_APP_BASE_URL + '#' + encodeURIComponent(circuitJson);
}

function estimateEmbedHeight(circuit, paletteAttr, maxWireCount, showStatePanel, width) {
  let wires = 1;
  let hasParams = false;
  try {
    const parsedDoc = JSON.parse(circuit);
    const cols = parsedDoc.cols || [];
    hasParams = Boolean(parsedDoc.params && Object.keys(parsedDoc.params).length > 0);
    for (const col of cols) {
      for (let row = 0; row < col.length; row++) {
        const token = col[row];
        const span = typeof token === 'string'
          ? Number(token.match(/(?:QFT†?|Amps|Probability|Density)(\d+)$/)?.[1] ?? 1)
          : 1;
        if (token !== 1 && token !== null) wires = Math.max(wires, row + span);
      }
    }
  } catch (_) {}
  wires = Math.max(wires, Math.min(2, maxWireCount ?? 2));
  if (wires < Math.min(16, maxWireCount ?? 16)) wires++;
  let shift = 0;
  try {
    if (paletteAttr !== null) {
      const parsed = JSON.parse(paletteAttr);
      if (Array.isArray(parsed)) {
        const fit = Math.max(1, Math.floor((width - 16 - 64 + 8) / 48));
        const rows = Math.ceil(parsed.length / fit);
        shift = 128 - (rows ? rows * 40 + (rows - 1) * 8 + 40 : 0);
      }
    }
  } catch (_) {}
  const lastLine = 8 - shift + 256 + (hasParams ? 42 : 0) + 56 * (wires - 1);
  const bottom = lastLine + 52;
  return Math.ceil(Math.max(lastLine + 56, bottom + (showStatePanel ? 272 : 16)) + 8);
}

class QniWebgpuCircuit extends HTMLElement {
  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host { display: block; position: relative; width: 100%; }
        .frame {
          box-sizing: border-box; position: relative;
          height: var(--qni-frame-height, 360px);
          border: 2px solid #0EA5E9; border-radius: 6px 6px 6px 0;
          background: #FAFAFA; color: #404040; overflow: hidden;
        }
        canvas { display: block; width: 100%; height: 100%; }
        .status {
          position: absolute; inset: 14px; pointer-events: none;
          font-size: 14px; color: #57534e;
        }
        .hint {
          position: absolute; top: 8px; right: 8px; padding: 4px 12px;
          border-radius: 9999px; background: rgb(16 15 15 / 0.8); color: #fffcf0;
          font-size: 13px; pointer-events: none; opacity: 0; transition: opacity 150ms;
        }
        .hint.visible { opacity: 1; }
        .open-tab {
          box-sizing: border-box; width: fit-content; padding: 7px 15px;
          background: #0EA5E9; border-radius: 0 0 6px 6px;
        }
        .open-link {
          display: inline-flex; align-items: center; gap: 7px;
          color: #FFFFFF; font-weight: 600; font-size: 14px; text-decoration: none;
        }
        .open-link:hover { text-decoration: underline; }
      </style>
      <div class="frame">
        <canvas tabindex="0" aria-label="量子回路シミュレーター"></canvas>
        <div class="status">WebGPU 回路を読み込んでいます...</div>
        <div class="hint">クリックすると操作できます</div>
      </div>
      <div class="open-tab">
        <a class="open-link" target="_blank" rel="noopener">
          <span>Qniで開く</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 9V3h-6M21 3l-8 8M10 5H7.8C6.12 5 5.28 5 4.64 5.33c-.56.29-1.02.75-1.31 1.31C3 7.28 3 8.12 3 9.8v6.4c0 1.68 0 2.52.33 3.16.29.56.75 1.02 1.31 1.31.64.33 1.48.33 3.16.33h6.4c1.68 0 2.52 0 3.16-.33.56-.29 1.02-.75 1.31-1.31.33-.64.33-1.48.33-3.16V14"/>
          </svg>
        </a>
      </div>
    `;
    this.frame = shadow.querySelector('.frame');
    this.canvas = shadow.querySelector('canvas');
    this.status = shadow.querySelector('.status');
    this.hint = shadow.querySelector('.hint');
    this.openLink = shadow.querySelector('.open-link');
    this.active = false;
    this.runner = null;
    this.started = false;

    this.resizeObserver = new ResizeObserver(() => {
      this.updateAutoHeight();
      this.resizeCanvas();
    });

    this.frame.addEventListener('wheel', (e) => {
      if (!this.active) {
        e.stopPropagation();
        this.hint.classList.add('visible');
        clearTimeout(this.hintTimer);
        this.hintTimer = setTimeout(() => this.hint.classList.remove('visible'), 1200);
      }
    }, { capture: true, passive: true });
    this.frame.addEventListener('pointerdown', () => {
      this.active = true;
      this.hint.classList.remove('visible');
    }, { capture: true });
    window.addEventListener('pointerdown', (e) => {
      if (!this.contains(e.target)) this.active = false;
    });

    this.openLink.addEventListener('pointerdown', () => this.syncOpenLink());
    this.openLink.addEventListener('click', () => this.syncOpenLink());
  }

  connectedCallback() {
    const circuit = this.getAttribute('circuit') || '{"cols":[["H"]]}';
    this.openLink.href = buildQniAppUrl(circuit);
    this.updateAutoHeight();
    this.resizeCanvas();
    this.resizeObserver.observe(this);
    this.heightTimer = setInterval(() => {
      if (this.runner) this.updateAutoHeight();
    }, 250);

    this.observer = new IntersectionObserver((entries) => {
      if (entries.some(e => e.isIntersecting)) {
        this.observer.disconnect();
        this.boot();
      }
    }, { rootMargin: '250px' });
    this.observer.observe(this);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    this.resizeObserver.disconnect();
    clearInterval(this.heightTimer);
    if (this.runner) {
      this.runner.destroy();
      this.runner = null;
    }
  }

  updateAutoHeight() {
    const width = Math.max(1, this.getBoundingClientRect().width - 4);
    const paletteAttr = this.getAttribute('palette');
    let hasPalette = true;
    try {
      if (paletteAttr !== null) {
        const parsed = JSON.parse(paletteAttr);
        if (Array.isArray(parsed) && parsed.length === 0) hasPalette = false;
      }
    } catch (_) {}

    let height;
    if (this.runner) {
      try { height = this.runner.preferredHeight(width); }
      catch (_) { return; }
    } else {
      const circuit = this.getAttribute('circuit') || '{"cols":[["H"]]}';
      const rawMax = Number(this.getAttribute('max-wire-count'));
      const showStatePanel = this.getAttribute('show-state-panel') !== 'false';
      height = estimateEmbedHeight(
        circuit,
        paletteAttr,
        rawMax > 0 ? rawMax : undefined,
        showStatePanel,
        width,
      );
    }
    // Leave enough vertical room below the palette so hovering a gate
    // does not force its tooltip popup over the gate being dragged.
    if (hasPalette) {
      height = Math.max(height, 340);
    }
    const px = `${Math.ceil(height)}px`;
    if (this.frame.style.getPropertyValue('--qni-frame-height') !== px) {
      this.frame.style.setProperty('--qni-frame-height', px);
      this.resizeCanvas();
    }
  }

  resizeCanvas() {
    const { width, height } = this.canvas.getBoundingClientRect();
    const scale = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
  }

  syncOpenLink() {
    try {
      const json = this.runner ? this.runner.circuitJSON() : (this.getAttribute('circuit') || '{"cols":[["H"]]}');
      this.openLink.href = buildQniAppUrl(json);
    } catch (_) {}
  }

  async boot() {
    if (this.started) return;
    this.started = true;
    const circuit = this.getAttribute('circuit') || '{"cols":[["H"]]}';
    const showStatePanel = this.getAttribute('show-state-panel') !== 'false';
    const rawPalette = this.getAttribute('palette');
    const palette = rawPalette ? JSON.parse(rawPalette) : undefined;
    const rawMax = Number(this.getAttribute('max-wire-count'));
    const maxWireCount = rawMax > 0 ? rawMax : undefined;

    if (!navigator.gpu) {
      this.status.textContent = 'このブラウザでは WebGPU が無効です。下の「Qniで開く」から開くか、Chrome などの WebGPU 対応ブラウザでご覧ください。';
      return;
    }

    try {
      const mod = await loadEmbedModule();
      this.resizeCanvas();
      this.runner = await mod.startEmbed(this.canvas, circuit, {
        ...(palette ? { palette } : {}),
        ...(maxWireCount ? { maxWireCount } : {}),
        showStatePanel,
        onProgress: (p) => {
          if (p.stage === 'download' && p.total) {
            const pct = Math.min(100, Math.round((p.loaded / p.total) * 100));
            this.status.textContent = `Qni WebGPU を読み込み中... ${pct}%`;
          } else if (p.stage === 'compile') {
            this.status.textContent = 'WASM をコンパイル中...';
          } else if (p.stage === 'gpu') {
            this.status.textContent = 'WebGPU を初期化中...';
          }
        },
      });
      this.status.textContent = '';
      this.updateAutoHeight();
      this.resizeCanvas();
      this.syncOpenLink();
    } catch (err) {
      this.status.textContent = `埋め込みの起動に失敗しました（${err?.message || err}）。下の「Qniで開く」から直接開けます。`;
    }
  }
}

if (!customElements.get('qni-webgpu-circuit')) {
  customElements.define('qni-webgpu-circuit', QniWebgpuCircuit);
}
