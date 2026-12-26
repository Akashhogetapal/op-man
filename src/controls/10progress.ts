/**
 * Control #10 — <op-progress>
 * One-Punch Surge Progress Bar.
 * Plays an automatic load in dramatic anime surges (0% -> 100%), kicking up
 * billowing cel-shaded smoke puffs & speed lines at the leading edge on every
 * surge, with a slanted comic percentage badge below. At 100% it cracks the
 * right end with a crisp impact burst. Click anytime to replay!
 *
 * Attributes:
 *   autoplay      Auto-play on mount (default: true unless "false")
 *   disabled      Boolean disabled state
 *
 * Events:
 *   done          CustomEvent<{ runs: number }>
 */

import {
  crackBolts,
  fx,
  hoverTicks,
  shockwaveRing,
  smokePuffs,
  speedLines,
} from '../core/fx';

const SURGES: Array<{ target: number; dur: number; pause: number }> = [
  { target: 28, dur: 280, pause: 240 },
  { target: 61, dur: 300, pause: 260 },
  { target: 87, dur: 260, pause: 280 },
  { target: 100, dur: 240, pause: 0 },
];

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    :host {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 0.9rem;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.9rem;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
    }

    .wrap:focus-visible .bar {
      outline: 3px solid #c92a2a;
      outline-offset: 5px;
    }

    /* Main rounded comic progress tube */
    .bar {
      position: relative;
      width: 224px;
      height: 24px;
      border-radius: 999px;
      border: 3px solid #141416;
      background: #ffffff;
      box-shadow: 3.5px 3.5px 0 #141416;
      overflow: visible;
      will-change: transform;
      transition: box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .wrap:hover .bar {
      box-shadow: 5px 5px 0 #facc15;
    }

    .bar-clip {
      position: absolute;
      inset: 0;
      border-radius: 999px;
      overflow: hidden;
    }

    /* Lacquer-crimson surge fill with comic white specular stripes */
    .fill {
      position: relative;
      height: 100%;
      width: 0%;
      background: #c92a2a;
      border-right: 2.5px solid #141416;
      will-change: width;
      transition: background 140ms ease;
    }

    .wrap.is-done .fill {
      background: linear-gradient(90deg, #c92a2a 0%, #dc2626 75%, #facc15 100%);
      border-right-color: transparent;
    }

    /* Crisp white comic highlight marks near left end of fill */
    .fill::before {
      content: "";
      position: absolute;
      left: 14px;
      top: 5px;
      width: 14px;
      height: 6px;
      background:
        linear-gradient(115deg, #ffffff 0 5px, transparent 5px 8px, #ffffff 8px 13px, transparent 13px);
      opacity: 0.92;
      pointer-events: none;
    }

    /* Etched comic cracks on right end when hitting 100% */
    .end-cracks {
      position: absolute;
      top: -12px;
      right: -12px;
      width: 34px;
      height: 48px;
      pointer-events: none;
      opacity: 0;
      transition: opacity 160ms ease;
    }

    .wrap.is-done .end-cracks {
      opacity: 1;
    }

    .end-cracks path {
      fill: none;
      stroke: #141416;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    /* Surge recoil kick */
    @keyframes bar-surge {
      0%   { transform: translate3d(0, 0, 0); }
      35%  { transform: translate3d(3.5px, 0, 0) scale(1.02, 0.95); }
      100% { transform: translate3d(0, 0, 0) scale(1, 1); }
    }

    .bar.is-surging {
      animation: bar-surge 170ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Slanted comic percentage badge below the bar */
    .badge-pct {
      display: inline-block;
      min-width: 74px;
      padding: 0.32rem 0.75rem;
      background: #ffffff;
      color: #141416;
      border: 2.5px solid #141416;
      box-shadow: 4px 4px 0 #c92a2a;
      transform: skewX(-12deg);
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.96rem;
      letter-spacing: 0.04em;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      text-align: center;
      transition:
        background-color 140ms ease,
        color 140ms ease,
        box-shadow 140ms ease,
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .badge-pct span {
      display: inline-block;
      transform: skewX(12deg);
    }

    .wrap:hover .badge-pct {
      transform: skewX(-12deg) translateY(-2px);
      box-shadow: 5px 5px 0 #facc15;
    }

    .wrap.is-done .badge-pct {
      background: #c92a2a;
      color: #ffffff;
      box-shadow: 4.5px 4.5px 0 #facc15;
    }
  </style>

  <button class="wrap" type="button" aria-label="Surge progress bar — click to replay">
    <span class="bar">
      <span class="bar-clip">
        <span class="fill"></span>
      </span>
      <svg class="end-cracks" viewBox="0 0 34 48" aria-hidden="true">
        <path d="M18 24 L29 12 L33 7" />
        <path d="M18 24 L31 24" stroke-width="1.8" />
        <path d="M18 24 L28 37 L32 43" />
      </svg>
    </span>

    <span class="badge-pct"><span class="pct-text">0%</span></span>
  </button>
`;

export class OpProgress extends HTMLElement {
  private wrap: HTMLButtonElement;
  private bar: HTMLSpanElement;
  private fill: HTMLSpanElement;
  private pctText: HTMLSpanElement;

  private value = 0;
  private rafId: number | null = null;
  private pauseTimer: number | null = null;
  private runs = 0;
  private silentRun = true;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.wrap = root.querySelector('.wrap')!;
    this.bar = root.querySelector('.bar')!;
    this.fill = root.querySelector('.fill')!;
    this.pctText = root.querySelector('.pct-text')!;
  }

  connectedCallback(): void {
    this.wrap.addEventListener('click', this.onReplay);
    this.wrap.addEventListener('mouseenter', this.onEnter);
    if (this.getAttribute('autoplay') !== 'false') {
      // Small delay on mount so layout settles before the first silent surge run
      this.pauseTimer = window.setTimeout(() => this.startRun(true), 350);
    }
  }

  disconnectedCallback(): void {
    this.wrap.removeEventListener('click', this.onReplay);
    this.wrap.removeEventListener('mouseenter', this.onEnter);
    this.clearTimers();
  }

  private clearTimers(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.pauseTimer !== null) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.bar.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.right - 8, rect.top + 2, { count: 3, radius: 10, color: '#141416' }));
  };

  private onReplay = (): void => {
    if (this.hasAttribute('disabled')) return;
    this.startRun(false);
  };

  public startRun(silent = false): void {
    this.clearTimers();
    this.silentRun = silent;
    this.value = 0;
    this.wrap.classList.remove('is-done');
    this.renderValue();
    this.runSurge(0);
  }

  private renderValue(): void {
    this.fill.style.width = `${this.value.toFixed(1)}%`;
    this.pctText.textContent = `${Math.round(this.value)}%`;
  }

  private runSurge(idx: number): void {
    const surge = SURGES[idx];
    if (!surge) return;

    const from = this.value;
    const to = surge.target;
    const start = performance.now();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduced) {
      this.bar.classList.remove('is-surging');
      void this.bar.offsetWidth;
      this.bar.classList.add('is-surging');
      if (!this.silentRun) fx.playTick(to / 100);
    }

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / surge.dur);
      // Fast explosive surge ease-out
      const ease = 1 - Math.pow(1 - t, 3);
      this.value = from + (to - from) * ease;
      this.renderValue();

      if (t < 1) {
        this.rafId = requestAnimationFrame(step);
        return;
      }

      this.rafId = null;
      this.value = to;
      this.renderValue();

      // Emit billowing cartoon smoke puffs + speed lines right at the leading edge of each surge!
      const rect = this.bar.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden;
      const fxX = rect.left + (rect.width * to) / 100;
      const fxY = rect.top + rect.height / 2;

      if (!reduced && visible) {
        if (to < 100) {
          fx.addMany(smokePuffs(fxX, fxY - 4, 5));
          fx.addMany(speedLines(fxX, fxY, { count: 4, minDist: 8, maxDist: 36, duration: 0.16 }));
        } else {
          // 100% finish impact!
          this.runs += 1;
          this.wrap.classList.add('is-done');
          if (!this.silentRun) fx.playPunch();
          fx.add(shockwaveRing(fxX, fxY, { startRadius: 6, endRadius: 50, duration: 0.22, color: '#141416', lineWidth: 2.8 }));
          fx.addMany(crackBolts(fxX, fxY, { count: 3, length: 28, duration: 0.18, color: '#141416' }));
          fx.addMany(speedLines(fxX, fxY, { count: 6, minDist: 14, maxDist: 54, duration: 0.18 }));
          fx.addMany(smokePuffs(fxX, fxY - 6, 4));
          this.dispatchEvent(new CustomEvent('done', { detail: { runs: this.runs }, bubbles: true }));
          return;
        }
      } else if (to >= 100) {
        this.runs += 1;
        this.wrap.classList.add('is-done');
        this.dispatchEvent(new CustomEvent('done', { detail: { runs: this.runs }, bubbles: true }));
        return;
      }

      this.pauseTimer = window.setTimeout(() => this.runSurge(idx + 1), surge.pause);
    };

    this.rafId = requestAnimationFrame(step);
  }
}

if (!customElements.get('op-progress')) {
  customElements.define('op-progress', OpProgress);
}
