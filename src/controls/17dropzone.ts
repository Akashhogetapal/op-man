/**
 * Control #17 — <op-dropzone>
 * Tatsumaki "Tornado of Terror" — Telekinetic Esper File Dropzone.
 * Supports real drag-and-drop files, native file browsing, AND a 1-click
 * "✦ CRUSH METEOR" summon trigger so visitors can test the gravity crush instantly.
 *
 * Events:
 *   dropfile      CustomEvent<{ name: string; sizeLabel: string; count: number }>
 */

import { fx, hoverTicks, psychicVortex, telekineticCrush } from '../core/fx';

const SAMPLE_METEORS = [
  { name: 'meteor_z_city.bin', size: '4.8 MB' },
  { name: 'dark_matter_core.tar', size: '92.4 MB' },
  { name: 'esper_barrier_v3.wasm', size: '640 KB' },
  { name: 'monster_hq_rubble.glb', size: '18.2 MB' },
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
    }

    :host {
      display: block;
      width: 100%;
      min-width: 0;
      max-width: 450px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .zone {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.62rem;
      padding: 0.95rem 1rem;
      border: 2.5px dashed #141416;
      border-radius: 10px;
      background:
        radial-gradient(circle at 50% 42%, rgba(16, 185, 129, 0.14) 0%, rgba(16, 185, 129, 0.03) 55%, transparent 75%),
        #ffffff;
      box-shadow: 4px 4px 0 #141416;
      text-align: center;
      overflow: hidden;
      transition:
        border-color 140ms ease,
        background-color 140ms ease,
        box-shadow 140ms ease,
        transform 150ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    .zone.is-dragover {
      border-style: solid;
      border-color: #10b981;
      background: #ecfdf5;
      box-shadow: 6px 6px 0 #10b981;
      transform: scale(1.02);
    }

    .zone.is-crushing {
      animation: esper-implode 360ms cubic-bezier(0.22, 1.4, 0.36, 1);
    }

    @keyframes esper-implode {
      0%   { transform: scale(1); }
      38%  { transform: scale(0.93) rotate(-1deg); box-shadow: 2px 2px 0 #10b981; }
      75%  { transform: scale(1.03) rotate(0.5deg); box-shadow: 6px 6px 0 #141416; }
      100% { transform: scale(1); }
    }

    /* Ambient floating manga rock chunks in corners */
    .rock {
      position: absolute;
      width: 16px;
      height: 16px;
      pointer-events: none;
      filter: drop-shadow(0 0 4px rgba(16, 185, 129, 0.55));
      animation: rock-float 2.4s ease-in-out infinite;
    }

    .rock--tl { top: 10px; left: 12px; }
    .rock--tr { top: 12px; right: 14px; animation-delay: -0.8s; }
    .rock--bl { bottom: 12px; left: 16px; animation-delay: -1.5s; }
    .rock--br { bottom: 10px; right: 12px; animation-delay: -0.4s; }

    @keyframes rock-float {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      50%      { transform: translateY(-5px) rotate(12deg); }
    }

    .head-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .orb {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #141416;
      border: 2.2px solid #10b981;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.22);
      display: grid;
      place-items: center;
      color: #10b981;
      font-size: 0.9rem;
      font-weight: 900;
      flex-shrink: 0;
    }

    .headline {
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.82rem;
      letter-spacing: 0.04em;
      color: #141416;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .summon-btn,
    .browse-btn {
      appearance: none;
      min-height: 44px;
      padding: 0.42rem 0.82rem;
      border: 2.2px solid #141416;
      border-radius: 6px;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.72rem;
      letter-spacing: 0.06em;
      cursor: pointer;
      outline: none;
      transition:
        transform 120ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 120ms ease,
        background-color 120ms ease,
        color 120ms ease;
    }

    .summon-btn {
      background: #10b981;
      color: #141416;
      box-shadow: 3px 3px 0 #141416;
    }

    .summon-btn:hover {
      background: #facc15;
      transform: translate(-1px, -1px);
      box-shadow: 4px 4px 0 #141416;
    }

    .browse-btn {
      background: #ffffff;
      color: #141416;
      box-shadow: 2.5px 2.5px 0 #141416;
      font-family: "Plus Jakarta Sans", -apple-system, sans-serif;
      font-weight: 700;
    }

    .browse-btn:hover {
      background: #f4f4f5;
      transform: translate(-1px, -1px);
    }

    .summon-btn:focus-visible,
    .browse-btn:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 2px;
    }

    .payload {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      max-width: 100%;
      padding: 0.2rem 0.62rem;
      border: 1.8px solid #141416;
      border-radius: 5px;
      background: #f4f4f5;
      color: #141416;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.72rem;
      font-weight: 600;
    }

    .payload.is-crushed {
      background: #141416;
      color: #10b981;
      border-color: #10b981;
    }

    .payload-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 220px;
    }

    @media (max-width: 520px) {
      .rock {
        width: 12px;
        height: 12px;
        opacity: 0.75;
      }
      .rock--tl { top: 6px; left: 6px; }
      .rock--tr { top: 6px; right: 6px; }
    }

    input[type="file"] {
      display: none;
    }
  </style>

  <div class="zone">
    <svg class="rock rock--tl" viewBox="0 0 20 20" aria-hidden="true"><polygon points="3,8 9,2 18,6 15,16 5,17" fill="#141416" stroke="#10b981" stroke-width="2"/></svg>
    <svg class="rock rock--tr" viewBox="0 0 20 20" aria-hidden="true"><polygon points="4,5 14,3 17,12 10,18 3,13" fill="#ffffff" stroke="#141416" stroke-width="2"/></svg>
    <svg class="rock rock--bl" viewBox="0 0 20 20" aria-hidden="true"><polygon points="2,10 10,3 18,9 13,18 5,16" fill="#d4d4d8" stroke="#141416" stroke-width="2"/></svg>
    <svg class="rock rock--br" viewBox="0 0 20 20" aria-hidden="true"><polygon points="4,6 13,2 18,11 12,17 3,14" fill="#141416" stroke="#10b981" stroke-width="2"/></svg>

    <div class="head-row">
      <span class="orb" aria-hidden="true">✦</span>
      <span class="headline">ESPER TELEKINETIC CONTAINMENT</span>
    </div>

    <div class="actions">
      <button class="summon-btn" type="button">✦ CRUSH METEOR</button>
      <button class="browse-btn" type="button">Drop or Browse File</button>
    </div>

    <div class="payload" aria-live="polite">
      <span class="payload-name">AWAITING DEBRIS · 0 CRUSHED</span>
    </div>

    <input type="file" tabindex="-1" aria-hidden="true" />
  </div>
`;

export class OpDropzone extends HTMLElement {
  private zone: HTMLDivElement;
  private summonBtn: HTMLButtonElement;
  private browseBtn: HTMLButtonElement;
  private fileInput: HTMLInputElement;
  private payloadEl: HTMLDivElement;
  private payloadNameEl: HTMLSpanElement;
  private count = 0;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.zone = root.querySelector('.zone')!;
    this.summonBtn = root.querySelector('.summon-btn')!;
    this.browseBtn = root.querySelector('.browse-btn')!;
    this.fileInput = root.querySelector('input[type="file"]')!;
    this.payloadEl = root.querySelector('.payload')!;
    this.payloadNameEl = root.querySelector('.payload-name')!;
  }

  connectedCallback(): void {
    this.summonBtn.addEventListener('click', this.onSummon);
    this.browseBtn.addEventListener('click', this.onBrowse);
    this.fileInput.addEventListener('change', this.onFilePicked);
    this.zone.addEventListener('dragover', this.onDragOver);
    this.zone.addEventListener('dragleave', this.onDragLeave);
    this.zone.addEventListener('drop', this.onDrop);
    this.summonBtn.addEventListener('mouseenter', this.onEnter);
  }

  disconnectedCallback(): void {
    this.summonBtn.removeEventListener('click', this.onSummon);
    this.browseBtn.removeEventListener('click', this.onBrowse);
    this.fileInput.removeEventListener('change', this.onFilePicked);
    this.zone.removeEventListener('dragover', this.onDragOver);
    this.zone.removeEventListener('dragleave', this.onDragLeave);
    this.zone.removeEventListener('drop', this.onDrop);
    this.summonBtn.removeEventListener('mouseenter', this.onEnter);
  }

  public replay(): void {
    this.onSummon();
  }

  private onEnter = (): void => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = this.summonBtn.getBoundingClientRect();
    fx.addMany(hoverTicks(r.left + r.width / 2, r.top + 3, { count: 3, radius: 11, color: '#10b981' }));
  };

  private onSummon = (): void => {
    const pick = SAMPLE_METEORS[this.count % SAMPLE_METEORS.length];
    this.crushPayload(pick.name, pick.size);
  };

  private onBrowse = (): void => {
    this.fileInput.click();
  };

  private onFilePicked = (): void => {
    const f = this.fileInput.files?.[0];
    if (!f) return;
    this.crushPayload(f.name, this.formatBytes(f.size));
    this.fileInput.value = '';
  };

  private onDragOver = (e: DragEvent): void => {
    e.preventDefault();
    this.zone.classList.add('is-dragover');
  };

  private onDragLeave = (): void => {
    this.zone.classList.remove('is-dragover');
  };

  private onDrop = (e: DragEvent): void => {
    e.preventDefault();
    this.zone.classList.remove('is-dragover');
    const f = e.dataTransfer?.files?.[0];
    if (f) {
      this.crushPayload(f.name, this.formatBytes(f.size));
    } else {
      this.onSummon();
    }
  };

  private formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private crushPayload(name: string, sizeLabel: string): void {
    this.count += 1;
    this.payloadEl.classList.add('is-crushed');
    this.payloadNameEl.textContent = `✓ ${name} (${sizeLabel})`;

    this.dispatchEvent(
      new CustomEvent('dropfile', {
        detail: { name, sizeLabel, count: this.count },
        bubbles: true,
      }),
    );

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    fx.playPsychic();
    this.zone.classList.remove('is-crushing');
    void this.zone.offsetWidth;
    this.zone.classList.add('is-crushing');

    const rect = this.zone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    fx.addMany(telekineticCrush(cx, cy));
    fx.addMany(psychicVortex(cx, cy));
  }
}

if (!customElements.get('op-dropzone')) {
  customElements.define('op-dropzone', OpDropzone);
}
