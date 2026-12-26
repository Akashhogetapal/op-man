/**
 * Control #2 — <op-button>
 * Saitama Slash-Reveal Save Button ("SAVE" -> rips open -> reveals "SAVED" inside!).
 * Rich lacquer-crimson button with crisp ink border & hero-yellow offset shadow.
 * Hover: diagonal light glint sweep + micro-shear tension coil + magnetic pull.
 * Click: fires a crisp Canvas 2D ink-and-yellow diagonal blade slash + cracks +
 * shockwave while the two crimson halves split open and hold wide to reveal
 * "SAVED" stamped inside the cracked core, then snaps smoothly back shut.
 *
 * Attributes:
 *   saved-label   Text revealed inside after ripping open (default: "SAVED")
 *   reset-ms      Ms before snapping back to default state (default: 1500)
 *   disabled      Boolean disabled state
 *
 * Events:
 *   click         Standard click event
 *   save          CustomEvent<{ saved: boolean }>
 */

import {
  crackBolts,
  diagonalSlash,
  fx,
  hoverTicks,
  shockwaveRing,
  speedLines,
} from '../core/fx';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    :host {
      display: inline-block;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .btn {
      position: relative;
      display: inline-grid;
      place-items: center;
      min-width: 168px;
      height: 52px;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
      overflow: visible;
      transform: translate3d(var(--mx, 0px), var(--my, 0px), 0);
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .btn:focus-visible {
      outline: 3px solid #141416;
      outline-offset: 6px;
      border-radius: 8px;
    }

    /* Hard hero-yellow offset shadow block */
    .shadow-block {
      position: absolute;
      inset: 0;
      background: #facc15;
      border: 2.5px solid #141416;
      border-radius: 7px;
      transform: translate3d(5px, 5px, 0);
      transition:
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 140ms ease;
      pointer-events: none;
    }

    /* Revealed interior panel ("✓ SAVED") exposed when the button cracks open */
    .core {
      position: absolute;
      inset: 0;
      border-radius: 7px;
      border: 2.5px solid #141416;
      background: #facc15;
      color: #141416;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.42rem;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.88rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      line-height: 1;
      overflow: hidden;
      opacity: 0;
      pointer-events: none;
      transition: opacity 120ms ease;
    }

    .core-check {
      width: 17px;
      height: 17px;
      flex-shrink: 0;
      stroke: #141416;
      stroke-width: 3.4;
      stroke-linecap: round;
      stroke-linejoin: round;
      fill: none;
    }

    /* Etched comic crack lines inside the revealed SAVED core */
    .core-cracks {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .core-cracks path {
      fill: none;
      stroke: #141416;
      stroke-linecap: round;
      stroke-linejoin: round;
      opacity: 0.45;
    }

    /* Two identical rich crimson halves sliced diagonally */
    .half {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 1.65rem;
      background: #c92a2a;
      color: #ffffff;
      border: 2.5px solid #141416;
      border-radius: 7px;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.92rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      line-height: 1;
      white-space: nowrap;
      overflow: hidden;
      will-change: transform, opacity;
      pointer-events: none;
      transition:
        transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 200ms ease,
        background-color 140ms ease;
    }

    /* Diagonal kinetic shine glint sweeping across both halves on hover */
    .half::after {
      content: "";
      position: absolute;
      top: -20%;
      left: -65%;
      width: 42%;
      height: 140%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.42) 50%,
        transparent 100%
      );
      transform: skewX(-24deg) translate3d(0, 0, 0);
      pointer-events: none;
      opacity: 0;
    }

    .half.top {
      clip-path: polygon(0 0, 100% 0, 100% 24%, 0 78%);
    }

    .half.bottom {
      clip-path: polygon(0 78%, 100% 24%, 100% 100%, 0 100%);
    }

    /* Resting "hit me" cue: pre-scored diagonal golden cut seam + corner tension ticks */
    .cut-seam {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 2;
      transition: opacity 150ms ease;
    }

    .cut-seam line {
      stroke: #facc15;
      stroke-width: 1.6;
      stroke-dasharray: 5 5;
      opacity: 0.65;
    }

    .btn:hover .cut-seam line {
      opacity: 1;
      stroke-dashoffset: -10;
      transition: stroke-dashoffset 260ms linear, opacity 140ms ease;
    }

    .btn.is-saved .cut-seam {
      opacity: 0;
    }

    .idle-ticks {
      position: absolute;
      top: -9px;
      right: -10px;
      width: 18px;
      height: 18px;
      pointer-events: none;
      z-index: 3;
      animation: ticks-pulse 2.2s ease-in-out infinite;
    }

    .btn.is-saved .idle-ticks {
      opacity: 0;
      animation: none;
    }

    @keyframes ticks-pulse {
      0%, 70%, 100% { transform: scale(0.92); opacity: 0.55; }
      85%           { transform: scale(1.14); opacity: 1; }
    }

    /* Hover micro-shear tension coil (only when not currently in SAVED state) */
    .btn:not(.is-saved):hover .half {
      background: #dc2626;
    }

    .btn:not(.is-saved):hover .half.top {
      transform: translate3d(-2.5px, -2.5px, 0) rotate(-0.5deg);
    }

    .btn:not(.is-saved):hover .half.bottom {
      transform: translate3d(1px, 1px, 0) rotate(0.5deg);
    }

    .btn:not(.is-saved):hover .core {
      opacity: 1;
    }

    .btn:not(.is-saved):hover .shadow-block {
      transform: translate3d(7.5px, 7.5px, 0);
    }

    .btn:not(.is-saved):hover .half::after {
      animation: glint-sweep 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes glint-sweep {
      0%   { opacity: 0.95; transform: skewX(-24deg) translate3d(0, 0, 0); }
      100% { opacity: 0;    transform: skewX(-24deg) translate3d(420%, 0, 0); }
    }

    /* SAVED STATE — the two crimson halves split apart & vanish to reveal "✓ SAVED" cleanly inside! */
    .btn.is-saved .core {
      opacity: 1;
      animation: saved-pop 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .btn.is-saved .shadow-block {
      background: #141416;
      transform: translate3d(4px, 4px, 0);
    }

    .btn.is-saved .half.top {
      transform: translate3d(-18px, -16px, 0) rotate(-4deg);
      opacity: 0;
    }

    .btn.is-saved .half.bottom {
      transform: translate3d(18px, 16px, 0) rotate(4deg);
      opacity: 0;
    }

    @keyframes saved-pop {
      0%   { transform: scale(0.92); }
      45%  { transform: scale(1.06); }
      100% { transform: scale(1); }
    }
  </style>

  <button class="btn" type="button">
    <span class="shadow-block" aria-hidden="true"></span>

    <!-- Revealed cracked core showing "✓ SAVED" -->
    <span class="core" aria-live="polite">
      <svg class="core-cracks" viewBox="0 0 168 52" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 36 L14 31 L22 34" stroke-width="1.8" />
        <path d="M168 14 L152 19 L144 15" stroke-width="1.8" />
        <path d="M152 19 L157 27" stroke-width="1.4" />
        <path d="M14 31 L9 23" stroke-width="1.4" />
      </svg>
      <svg class="core-check" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3.5 10.5 L8 15 L16.5 5.5" />
      </svg>
      <span class="saved-text">SAVED</span>
    </span>

    <span class="half top"><span class="label">SAVE</span></span>
    <span class="half bottom" aria-hidden="true"><span class="label">SAVE</span></span>

    <!-- Pre-scored diagonal blade seam + subtle manga "hit me" corner ticks -->
    <svg class="cut-seam" viewBox="0 0 168 52" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" y1="40.5" x2="168" y2="12.5" />
    </svg>
    <svg class="idle-ticks" viewBox="0 0 18 18" aria-hidden="true">
      <line x1="3" y1="11" x2="9" y2="3" stroke="#c92a2a" stroke-width="2.2" stroke-linecap="round" />
      <line x1="8" y1="14" x2="15" y2="8" stroke="#141416" stroke-width="2.2" stroke-linecap="round" />
    </svg>
  </button>
`;

export class OpButton extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['disabled', 'saved-label'];
  }

  private btn: HTMLButtonElement;
  private labels: NodeListOf<HTMLSpanElement>;
  private savedText: HTMLSpanElement;
  private observer: MutationObserver;
  private resetTimer: number | null = null;
  private isSaved = false;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.btn = root.querySelector('.btn')!;
    this.labels = root.querySelectorAll('.label');
    this.savedText = root.querySelector('.saved-text')!;
    this.observer = new MutationObserver(() => this.syncLabel());
  }

  connectedCallback(): void {
    this.btn.addEventListener('click', this.onClick);
    this.btn.addEventListener('mouseenter', this.onEnter);
    this.btn.addEventListener('mousemove', this.onMove);
    this.btn.addEventListener('mouseleave', this.onLeave);
    this.observer.observe(this, { childList: true, characterData: true, subtree: true });
    this.syncLabel();
    this.syncDisabled();
  }

  disconnectedCallback(): void {
    this.btn.removeEventListener('click', this.onClick);
    this.btn.removeEventListener('mouseenter', this.onEnter);
    this.btn.removeEventListener('mousemove', this.onMove);
    this.btn.removeEventListener('mouseleave', this.onLeave);
    this.observer.disconnect();
    if (this.resetTimer !== null) window.clearTimeout(this.resetTimer);
  }

  attributeChangedCallback(name: string): void {
    if (name === 'disabled') this.syncDisabled();
    if (name === 'saved-label') this.syncLabel();
  }

  get savedLabel(): string {
    return this.getAttribute('saved-label') || 'SAVED';
  }

  get resetMs(): number {
    const raw = Number(this.getAttribute('reset-ms') ?? 2600);
    return Math.max(400, Number.isFinite(raw) ? raw : 2600);
  }

  public reset(): void {
    this.resetState();
  }

  public replay(): void {
    this.resetState();
    window.requestAnimationFrame(() => this.onClick());
  }

  private syncLabel(): void {
    const text = (this.textContent || '').trim() || 'SAVE';
    this.labels.forEach((el) => {
      el.textContent = text;
    });
    this.savedText.textContent = this.savedLabel;
  }

  private syncDisabled(): void {
    this.btn.disabled = this.hasAttribute('disabled');
  }

  private onEnter = (): void => {
    if (this.isSaved || this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.right - 12, rect.top + 10, { count: 3, radius: 14, color: '#141416' }));
    fx.addMany(hoverTicks(rect.left + 12, rect.bottom - 10, { count: 3, radius: 14, color: '#c92a2a' }));
  };

  private onMove = (e: MouseEvent): void => {
    if (this.isSaved || this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    this.btn.style.setProperty('--mx', `${(nx * 4).toFixed(1)}px`);
    this.btn.style.setProperty('--my', `${(ny * 3).toFixed(1)}px`);
  };

  private onLeave = (): void => {
    this.btn.style.setProperty('--mx', '0px');
    this.btn.style.setProperty('--my', '0px');
  };

  private onClick = (): void => {
    if (this.hasAttribute('disabled')) return;

    // If already showing SAVED, clicking again snaps it back immediately
    if (this.isSaved) {
      this.resetState();
      return;
    }

    this.isSaved = true;
    this.btn.classList.add('is-saved');
    this.btn.style.setProperty('--mx', '0px');
    this.btn.style.setProperty('--my', '0px');
    this.dispatchEvent(new CustomEvent('save', { detail: { saved: true }, bubbles: true }));

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playPunch();

      const rect = this.btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // Clean diagonal blade slash + tight restrained shockwave & cracks
      fx.add(
        diagonalSlash(cx, cy, {
          length: Math.max(rect.width * 1.45, 220),
          angle: -0.34,
          duration: 0.25,
          color: '#141416',
          coreColor: '#facc15',
        }),
      );
      fx.add(shockwaveRing(cx, cy, { startRadius: 10, endRadius: 78, duration: 0.24, color: '#141416', lineWidth: 3.2 }));
      fx.addMany(crackBolts(cx, cy, { count: 4, length: 50, duration: 0.2, color: '#141416' }));
      fx.addMany(speedLines(cx, cy, { count: 7, minDist: 20, maxDist: 92, duration: 0.2 }));
    }

    if (this.resetTimer !== null) window.clearTimeout(this.resetTimer);
    this.resetTimer = window.setTimeout(() => this.resetState(), this.resetMs);
  };

  private resetState(): void {
    if (this.resetTimer !== null) {
      window.clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
    this.isSaved = false;
    this.btn.classList.remove('is-saved');
    this.dispatchEvent(new CustomEvent('save', { detail: { saved: false }, bubbles: true }));
  }
}

if (!customElements.get('op-button')) {
  customElements.define('op-button', OpButton);
}
