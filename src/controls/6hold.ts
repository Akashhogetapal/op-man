/**
 * Control #6 — <op-hold>
 * Wide "BREAK LIMITER" Horizontal Hold-to-Shatter Bar.
 * Press & hold: crimson -> hero-yellow energy surges across the bar while
 * progressive comic fracture cracks creep across the surface (40% -> 70% -> 90%),
 * the bar trembles harder, and Canvas 2D energy streaks suck inward.
 * At 100%: 2-frame B&W impact flash -> the bar physically SHATTERS into 4
 * jagged polygon shards revealing "LIMITER BROKEN" stamped underneath!
 *
 * Attributes:
 *   duration      Hold duration in ms to reach 100% (default: 900)
 *   label         Default label text (default: "HOLD TO BREAK")
 *   broken-label  Revealed label after shattering (default: "LIMITER BROKEN")
 *   disabled      Boolean disabled state
 *
 * Events:
 *   detonate      CustomEvent<{ count: number }>
 */

import {
  chargePullSpark,
  crackBolts,
  fx,
  hoverTicks,
  shockwaveRing,
  smokePuffs,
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

    .hold-btn {
      position: relative;
      width: 222px;
      height: 52px;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
      touch-action: none;
      overflow: visible;
      transform: translate3d(var(--mx, 0px), var(--my, 0px), 0);
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .hold-btn:focus-visible .shell {
      outline: 3px solid #c92a2a;
      outline-offset: 5px;
    }

    /* Revealed stamped layer underneath once the bar shatters at 100% */
    .under-layer {
      position: absolute;
      inset: 0;
      border-radius: 7px;
      border: 2.5px dashed #141416;
      background: #facc15;
      color: #141416;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.8rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      opacity: 0;
      transform: scale(0.92);
      transition: opacity 150ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }

    .hold-btn.is-broken .under-layer {
      opacity: 1;
      transform: scale(1);
    }

    /* Main interactive horizontal bar shell (hides instantly when shattered into 4 shards) */
    .shell {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 7px;
      border: 3px solid #141416;
      background: #ffffff;
      box-shadow: 4px 4px 0 #141416;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0.95rem;
      will-change: transform;
      transition:
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1),
        opacity 80ms linear;
    }

    .hold-btn:hover .shell {
      box-shadow: 6px 6px 0 #facc15;
    }

    .hold-btn.is-broken .shell {
      opacity: 0;
      pointer-events: none;
    }

    /* Diagonal hover glint sweep */
    .shell::after {
      content: "";
      position: absolute;
      top: -25%;
      left: -65%;
      width: 38%;
      height: 150%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(250, 204, 21, 0.48) 48%,
        rgba(255, 255, 255, 0.72) 55%,
        transparent 100%
      );
      transform: skewX(-24deg) translate3d(0, 0, 0);
      pointer-events: none;
      opacity: 0;
    }

    .hold-btn:not(.is-charging):not(.is-broken):hover .shell::after {
      animation: bar-glint 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes bar-glint {
      0%   { opacity: 0.95; transform: skewX(-24deg) translate3d(0, 0, 0); }
      100% { opacity: 0;    transform: skewX(-24deg) translate3d(440%, 0, 0); }
    }

    /* Surging crimson -> hero-yellow energy fill */
    .fill {
      position: absolute;
      inset: 0 auto 0 0;
      width: 0%;
      background: #c92a2a;
      border-right: 2.5px solid #141416;
      pointer-events: none;
      transition: background 120ms ease;
    }

    .hold-btn.is-hot .fill {
      background: linear-gradient(90deg, #c92a2a 0%, #dc2626 68%, #facc15 100%);
    }

    /* Progressive comic cracks that creep across the bar as charge builds! */
    .cracks {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 2;
    }

    .cracks path {
      fill: none;
      stroke: #141416;
      stroke-linecap: round;
      stroke-linejoin: round;
      opacity: 0;
      transition: opacity 90ms ease;
    }

    .hold-btn.crack-1 .c1 { opacity: 1; }
    .hold-btn.crack-2 .c1,
    .hold-btn.crack-2 .c2 { opacity: 1; }
    .hold-btn.crack-3 .c1,
    .hold-btn.crack-3 .c2,
    .hold-btn.crack-3 .c3 { opacity: 1; }

    /* Bar labels (dark on white, invert cleanly over crimson fill) */
    .bar-label,
    .bar-pct {
      position: relative;
      z-index: 3;
      pointer-events: none;
      transition: color 90ms ease;
    }

    .bar-label {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.78rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #141416;
    }

    .bar-pct {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.72rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: #66666e;
    }

    .hold-btn.is-charging .bar-label {
      color: #ffffff;
      text-shadow: 1.5px 1.5px 0 #141416;
    }

    .hold-btn.is-charging .bar-pct {
      color: #141416;
      background: #facc15;
      padding: 0.1rem 0.35rem;
      border: 1.5px solid #141416;
      border-radius: 3px;
    }

    /* 2-frame B&W anime impact flash right before shatter */
    .invert-flash {
      position: absolute;
      inset: 0;
      border-radius: 7px;
      background: #ffffff;
      mix-blend-mode: difference;
      opacity: 0;
      pointer-events: none;
      z-index: 5;
    }

    @keyframes flash-bw {
      0%   { opacity: 1; }
      50%  { opacity: 1; }
      100% { opacity: 0; }
    }

    .invert-flash.is-flashing {
      animation: flash-bw 85ms steps(2) forwards;
    }

    /* 4 jagged shatter shards that blast outward at 100%! */
    .shard {
      position: absolute;
      inset: 0;
      border-radius: 7px;
      border: 3px solid #141416;
      background: linear-gradient(90deg, #c92a2a 0%, #dc2626 70%, #facc15 100%);
      opacity: 0;
      pointer-events: none;
      z-index: 4;
      will-change: transform, opacity;
    }

    .shard.s1 { clip-path: polygon(0 0, 52% 0, 42% 55%, 0 48%); }
    .shard.s2 { clip-path: polygon(52% 0, 100% 0, 100% 52%, 42% 55%); }
    .shard.s3 { clip-path: polygon(0 48%, 42% 55%, 56% 100%, 0 100%); }
    .shard.s4 { clip-path: polygon(42% 55%, 100% 52%, 100% 100%, 56% 100%); }

    @keyframes fly-s1 {
      0%   { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg); }
      100% { opacity: 0; transform: translate3d(-26px, -24px, 0) rotate(-14deg) scale(0.92); }
    }
    @keyframes fly-s2 {
      0%   { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg); }
      100% { opacity: 0; transform: translate3d(28px, -22px, 0) rotate(13deg) scale(0.92); }
    }
    @keyframes fly-s3 {
      0%   { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg); }
      100% { opacity: 0; transform: translate3d(-24px, 24px, 0) rotate(11deg) scale(0.92); }
    }
    @keyframes fly-s4 {
      0%   { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg); }
      100% { opacity: 0; transform: translate3d(26px, 26px, 0) rotate(-12deg) scale(0.92); }
    }

    .hold-btn.is-shattering .shard.s1 { animation: fly-s1 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    .hold-btn.is-shattering .shard.s2 { animation: fly-s2 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    .hold-btn.is-shattering .shard.s3 { animation: fly-s3 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    .hold-btn.is-shattering .shard.s4 { animation: fly-s4 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  </style>

  <button class="hold-btn" type="button" aria-label="Hold to break limiter">
    <!-- Revealed badge underneath after shatter -->
    <span class="under-layer" aria-live="polite">LIMITER BROKEN</span>

    <!-- Main charging horizontal bar -->
    <span class="shell">
      <span class="fill" aria-hidden="true"></span>

      <!-- Progressive 3-stage comic fracture lines -->
      <svg class="cracks" viewBox="0 0 222 52" preserveAspectRatio="none" aria-hidden="true">
        <path class="c1" d="M88 0 L95 18 L86 30" stroke-width="2.2" />
        <path class="c1" d="M95 18 L108 24" stroke-width="1.6" />
        <path class="c2" d="M150 52 L142 32 L156 18 L148 0" stroke-width="2.2" />
        <path class="c2" d="M142 32 L126 36" stroke-width="1.6" />
        <path class="c3" d="M0 28 L34 24 L52 34 L86 30 L126 36 L156 18 L194 26 L222 20" stroke-width="2.2" />
        <path class="c3" d="M52 34 L46 52" stroke-width="1.6" />
        <path class="c3" d="M194 26 L204 0" stroke-width="1.6" />
      </svg>

      <span class="bar-label">HOLD TO BREAK</span>
      <span class="bar-pct">0%</span>
    </span>

    <!-- 4 jagged shards that fly apart at 100% -->
    <span class="shard s1" aria-hidden="true"></span>
    <span class="shard s2" aria-hidden="true"></span>
    <span class="shard s3" aria-hidden="true"></span>
    <span class="shard s4" aria-hidden="true"></span>

    <!-- 2-frame B&W invert impact flash -->
    <span class="invert-flash" aria-hidden="true"></span>
  </button>
`;

export class OpHold extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['duration', 'label', 'broken-label', 'disabled'];
  }

  private btn: HTMLButtonElement;
  private shell: HTMLSpanElement;
  private fill: HTMLSpanElement;
  private labelEl: HTMLSpanElement;
  private pctEl: HTMLSpanElement;
  private underEl: HTMLSpanElement;
  private flashEl: HTMLSpanElement;

  private holding = false;
  private progress = 0;
  private lastTime = 0;
  private rafId: number | null = null;
  private lastTickStep = 0;
  private sparkAccum = 0;
  private detonateCount = 0;
  private resetTimer: number | null = null;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.btn = root.querySelector('.hold-btn')!;
    this.shell = root.querySelector('.shell')!;
    this.fill = root.querySelector('.fill')!;
    this.labelEl = root.querySelector('.bar-label')!;
    this.pctEl = root.querySelector('.bar-pct')!;
    this.underEl = root.querySelector('.under-layer')!;
    this.flashEl = root.querySelector('.invert-flash')!;
  }

  connectedCallback(): void {
    this.syncLabels();
    this.btn.addEventListener('pointerdown', this.onDown);
    this.btn.addEventListener('pointerup', this.onUp);
    this.btn.addEventListener('pointercancel', this.onUp);
    this.btn.addEventListener('mouseenter', this.onEnter);
    this.btn.addEventListener('mousemove', this.onMove);
    this.btn.addEventListener('mouseleave', this.onLeave);
    this.btn.addEventListener('keydown', this.onKeyDown);
    this.btn.addEventListener('keyup', this.onKeyUp);
  }

  disconnectedCallback(): void {
    this.btn.removeEventListener('pointerdown', this.onDown);
    this.btn.removeEventListener('pointerup', this.onUp);
    this.btn.removeEventListener('pointercancel', this.onUp);
    this.btn.removeEventListener('mouseenter', this.onEnter);
    this.btn.removeEventListener('mousemove', this.onMove);
    this.btn.removeEventListener('mouseleave', this.onLeave);
    this.btn.removeEventListener('keydown', this.onKeyDown);
    this.btn.removeEventListener('keyup', this.onKeyUp);
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.resetTimer !== null) window.clearTimeout(this.resetTimer);
  }

  attributeChangedCallback(): void {
    this.syncLabels();
  }

  get duration(): number {
    const raw = Number(this.getAttribute('duration') ?? 900);
    return Math.max(250, Number.isFinite(raw) ? raw : 900);
  }

  private syncLabels(): void {
    this.labelEl.textContent = this.getAttribute('label') || 'HOLD TO BREAK';
    this.underEl.textContent = this.getAttribute('broken-label') || 'LIMITER BROKEN';
  }

  private startCharge(): void {
    if (this.hasAttribute('disabled') || this.holding) return;
    if (this.btn.classList.contains('is-broken')) {
      this.resetBar();
      return;
    }
    this.holding = true;
    this.btn.classList.add('is-charging');
    this.btn.style.setProperty('--mx', '0px');
    this.btn.style.setProperty('--my', '0px');
    this.lastTime = performance.now();
    this.lastTickStep = Math.floor(this.progress * 8);
    this.ensureLoop();
  }

  private stopCharge(): void {
    if (!this.holding) return;
    this.holding = false;
    this.btn.classList.remove('is-charging');
    this.shell.style.transform = '';
    if (this.progress > 0.15 && this.progress < 1) {
      fx.playPuff();
      const rect = this.btn.getBoundingClientRect();
      fx.addMany(smokePuffs(rect.left + rect.width * this.progress, rect.top + rect.height / 2, 4));
    }
    this.ensureLoop();
  }

  private ensureLoop(): void {
    if (this.rafId === null) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number): void => {
    const dt = Math.min(now - this.lastTime, 50);
    this.lastTime = now;

    if (this.holding) {
      this.progress = Math.min(1, this.progress + dt / this.duration);
      const step = Math.floor(this.progress * 8);
      if (step > this.lastTickStep && this.progress < 1) {
        this.lastTickStep = step;
        fx.playTick(this.progress);
      }

      // Live inward-sucking anime energy aura while charging
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.sparkAccum += dt;
        const interval = 95 - this.progress * 60;
        if (this.sparkAccum >= interval) {
          this.sparkAccum = 0;
          const rect = this.btn.getBoundingClientRect();
          const cx = rect.left + rect.width * Math.max(0.25, this.progress);
          const cy = rect.top + rect.height / 2;
          fx.add(chargePullSpark(cx, cy, this.progress));
        }
      }

      if (this.progress >= 1) {
        this.holding = false;
        this.btn.classList.remove('is-charging');
        this.shell.style.transform = '';
        this.renderCharge();
        this.triggerShatter();
        this.rafId = null;
        return;
      }
    } else {
      this.progress = Math.max(0, this.progress - dt / 240);
    }

    this.renderCharge();

    if (this.holding || this.progress > 0) {
      this.rafId = requestAnimationFrame(this.tick);
    } else {
      this.rafId = null;
    }
  };

  private renderCharge(): void {
    const p = this.progress;
    this.fill.style.width = `${(p * 100).toFixed(1)}%`;
    this.pctEl.textContent = `${Math.round(p * 100)}%`;

    this.btn.classList.toggle('is-hot', p >= 0.68);
    this.btn.classList.toggle('crack-1', p >= 0.35 && p < 0.65);
    this.btn.classList.toggle('crack-2', p >= 0.65 && p < 0.88);
    this.btn.classList.toggle('crack-3', p >= 0.88);

    if (this.holding && p > 0.15) {
      const mag = p * p * 3.4;
      const sx = (Math.random() * 2 - 1) * mag;
      const sy = (Math.random() * 2 - 1) * mag * 0.7;
      this.shell.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
    } else {
      this.shell.style.transform = '';
    }
  }

  private triggerShatter(): void {
    this.detonateCount += 1;
    this.dispatchEvent(new CustomEvent('detonate', { detail: { count: this.detonateCount }, bubbles: true }));

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this.btn.classList.add('is-broken');
    } else {
      fx.playPunch();
      this.flashEl.classList.remove('is-flashing');
      void this.flashEl.offsetWidth;
      this.flashEl.classList.add('is-flashing');

      window.setTimeout(() => {
        this.btn.classList.add('is-broken', 'is-shattering');
        const rect = this.btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        fx.add(shockwaveRing(cx, cy, { startRadius: 12, endRadius: 74, duration: 0.24, color: '#141416', lineWidth: 3.2 }));
        fx.add(shockwaveRing(cx, cy, { startRadius: 8, endRadius: 50, duration: 0.2, color: '#c92a2a', lineWidth: 2.2, delay: 0.03 }));
        fx.addMany(crackBolts(cx, cy, { count: 5, length: 48, duration: 0.2, color: '#141416' }));
        fx.addMany(speedLines(cx, cy, { count: 9, minDist: 24, maxDist: 82, duration: 0.2 }));
      }, 35);
    }

    if (this.resetTimer !== null) window.clearTimeout(this.resetTimer);
    this.resetTimer = window.setTimeout(() => this.resetBar(), 1450);
  }

  private resetBar(): void {
    if (this.resetTimer !== null) {
      window.clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
    this.progress = 0;
    this.btn.classList.remove('is-broken', 'is-shattering', 'is-hot', 'crack-1', 'crack-2', 'crack-3');
    this.renderCharge();
  }

  private onDown = (e: PointerEvent): void => {
    if (this.hasAttribute('disabled')) return;
    this.btn.setPointerCapture(e.pointerId);
    this.startCharge();
  };

  private onUp = (e: PointerEvent): void => {
    if (this.btn.hasPointerCapture(e.pointerId)) {
      this.btn.releasePointerCapture(e.pointerId);
    }
    this.stopCharge();
  };

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || this.btn.classList.contains('is-broken')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.right - 10, rect.top + 8, { count: 3, radius: 12, color: '#141416' }));
  };

  private onMove = (e: MouseEvent): void => {
    if (this.holding || this.hasAttribute('disabled') || this.btn.classList.contains('is-broken')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    this.btn.style.setProperty('--mx', `${(nx * 3.5).toFixed(1)}px`);
    this.btn.style.setProperty('--my', `${(ny * 2.5).toFixed(1)}px`);
  };

  private onLeave = (): void => {
    this.btn.style.setProperty('--mx', '0px');
    this.btn.style.setProperty('--my', '0px');
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this.startCharge();
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this.stopCharge();
    }
  };
}

if (!customElements.get('op-hold')) {
  customElements.define('op-hold', OpHold);
}
