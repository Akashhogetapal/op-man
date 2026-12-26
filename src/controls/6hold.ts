/**
 * Control #6 — <op-hold>
 * Hold-to-Punch Limiter-Break Medallion.
 * Press and hold the circular fist medallion: a lacquer-crimson -> hero-yellow
 * charge ring fills 0% -> 100% while the red hero fist coils back & trembles
 * with rising-pitch ticks. Hitting 100% lunges the fist straight toward the
 * screen, spider-webs cracks around the ring, and fires a tight Canvas 2D
 * shockwave + crack bolts + radial speed lines + punch thud.
 *
 * Attributes:
 *   duration      Hold duration in ms to reach 100% (default: 850)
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

const RING_R = 44;
const RING_C = 2 * Math.PI * RING_R;

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    :host {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: 0.55rem;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .hold-btn {
      position: relative;
      width: 102px;
      height: 102px;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
      touch-action: none;
      display: grid;
      place-items: center;
      transform: translate3d(var(--mx, 0px), var(--my, 0px), 0);
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .hold-btn:focus-visible .core-circle {
      outline: 3px solid #c92a2a;
      outline-offset: 6px;
    }

    /* Outer SVG progress ring */
    .ring-svg {
      position: absolute;
      inset: 0;
      width: 102px;
      height: 102px;
      transform: rotate(-90deg);
      pointer-events: none;
      overflow: visible;
    }

    .ring-track {
      fill: none;
      stroke: #e4e4e7;
      stroke-width: 6;
    }

    .ring-fill {
      fill: none;
      stroke: #c92a2a;
      stroke-width: 6.5;
      stroke-linecap: round;
      stroke-dasharray: ${RING_C.toFixed(2)};
      stroke-dashoffset: ${RING_C.toFixed(2)};
      transition: stroke 100ms ease;
    }

    .hold-btn.is-hot .ring-fill {
      stroke: #facc15;
    }

    /* Inner tactile white medallion */
    .core-circle {
      position: relative;
      width: 78px;
      height: 78px;
      border-radius: 50%;
      background: #ffffff;
      border: 3px solid #141416;
      box-shadow: 4px 4px 0 #141416;
      display: grid;
      place-items: center;
      overflow: visible;
      transition:
        background-color 110ms ease,
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .hold-btn:hover .core-circle {
      box-shadow: 5.5px 5.5px 0 #facc15;
      transform: scale(1.03);
    }

    .hold-btn.is-charging .core-circle {
      box-shadow: 3px 3px 0 #facc15;
      transform: scale(0.95);
    }

    .hold-btn.is-detonated .core-circle {
      background: #c92a2a;
      box-shadow: 5px 5px 0 #facc15;
    }

    /* Etched radial comic cracks around the medallion on 100% punch */
    .cracks-svg {
      position: absolute;
      inset: -16px;
      width: calc(100% + 32px);
      height: calc(100% + 32px);
      pointer-events: none;
      opacity: 0;
      transition: opacity 220ms ease;
    }

    .hold-btn.is-detonated .cracks-svg {
      opacity: 1;
    }

    .cracks-svg path {
      fill: none;
      stroke: #141416;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    /* Bold red hero fist centered inside the medallion */
    .fist-wrap {
      width: 46px;
      height: 46px;
      display: grid;
      place-items: center;
      will-change: transform;
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
      z-index: 2;
    }

    .hold-btn:hover .fist-wrap {
      transform: scale(0.95) rotate(-8deg);
    }

    .fist-svg {
      width: 46px;
      height: 46px;
      display: block;
      filter: drop-shadow(1.5px 2px 0 rgba(20, 20, 22, 0.2));
    }

    /* 3D punch-at-the-screen lunge on 100% detonation! */
    @keyframes fist-lunge {
      0%   { transform: scale(0.76) rotate(-14deg); }
      28%  { transform: scale(1.48) rotate(6deg); }
      62%  { transform: scale(0.92) rotate(-2deg); }
      100% { transform: scale(1) rotate(0deg); }
    }

    .fist-wrap.is-lunging {
      animation: fist-lunge 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    /* 2-frame stark B&W anime impact invert flash right at 100% */
    .impact-invert {
      position: absolute;
      inset: -3px;
      border-radius: 50%;
      background: #ffffff;
      mix-blend-mode: difference;
      opacity: 0;
      pointer-events: none;
      z-index: 4;
    }

    @keyframes invert-hit {
      0%   { opacity: 1; }
      50%  { opacity: 1; }
      100% { opacity: 0; }
    }

    .impact-invert.is-flashing {
      animation: invert-hit 90ms steps(2) forwards;
    }

    .caption {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #66666e;
      font-variant-numeric: tabular-nums;
      transition: color 100ms ease;
    }

    .caption.is-hot {
      color: #c92a2a;
    }
  </style>

  <button class="hold-btn" type="button" aria-label="Hold to charge punch">
    <svg class="ring-svg" viewBox="0 0 102 102" aria-hidden="true">
      <circle class="ring-track" cx="51" cy="51" r="${RING_R}" />
      <circle class="ring-fill" cx="51" cy="51" r="${RING_R}" />
    </svg>

    <span class="core-circle">
      <svg class="cracks-svg" viewBox="0 0 110 110" aria-hidden="true">
        <path d="M55 15 L59 5 L64 2" />
        <path d="M90 36 L101 28 L106 25" />
        <path d="M91 74 L102 82 L106 87" />
        <path d="M20 75 L9 83 L4 88" />
        <path d="M19 35 L8 28 L4 23" />
      </svg>

      <span class="fist-wrap">
        <svg class="fist-svg" viewBox="0 0 48 48" aria-hidden="true">
          <g transform="rotate(-20 24 24)">
            <rect x="3" y="16" width="9" height="16" rx="3" fill="#7f1d1d" stroke="#141416" stroke-width="2.8" />
            <rect x="9" y="15" width="4" height="18" rx="1" fill="#facc15" stroke="#141416" stroke-width="2" />
            <path
              d="M12 14
                 Q12 8 20 8
                 L34 8
                 Q43 8 43 18
                 L43 30
                 Q43 40 33 40
                 L20 40
                 Q12 40 12 34 Z"
              fill="#c92a2a"
              stroke="#141416"
              stroke-width="2.8"
              stroke-linejoin="round"
            />
            <path
              d="M14 31 Q22 36 40 31 L40 33 Q38 38 32 38 L20 38 Q14 38 14 33 Z"
              fill="#8c1d22"
            />
            <path d="M34 14 L34 21" stroke="#141416" stroke-width="2.2" stroke-linecap="round" />
            <path d="M34 25 L34 32" stroke="#141416" stroke-width="2.2" stroke-linecap="round" />
            <path
              d="M16 28 Q21 23 28 26 Q31 28 29 33 Q23 36 16 32 Z"
              fill="#c92a2a"
              stroke="#141416"
              stroke-width="2.2"
              stroke-linejoin="round"
            />
            <path d="M18 13 Q26 12 31 14" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.88" />
          </g>
        </svg>
      </span>
      <span class="impact-invert" aria-hidden="true"></span>
    </span>
  </button>

  <span class="caption">HOLD TO PUNCH</span>
`;

export class OpHold extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['duration', 'disabled'];
  }

  private btn: HTMLButtonElement;
  private ringFill: SVGCircleElement;
  private fistWrap: HTMLSpanElement;
  private invertEl: HTMLSpanElement;
  private caption: HTMLSpanElement;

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
    this.ringFill = root.querySelector('.ring-fill')!;
    this.fistWrap = root.querySelector('.fist-wrap')!;
    this.invertEl = root.querySelector('.impact-invert')!;
    this.caption = root.querySelector('.caption')!;
  }

  connectedCallback(): void {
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

  get duration(): number {
    const raw = Number(this.getAttribute('duration') ?? 850);
    return Math.max(250, Number.isFinite(raw) ? raw : 850);
  }

  private startCharge(): void {
    if (this.hasAttribute('disabled') || this.holding) return;
    if (this.resetTimer !== null) {
      window.clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
    this.holding = true;
    this.btn.classList.remove('is-detonated');
    this.fistWrap.classList.remove('is-lunging');
    this.btn.classList.add('is-charging');
    this.lastTime = performance.now();
    this.lastTickStep = Math.floor(this.progress * 8);
    this.ensureLoop();
  }

  private stopCharge(): void {
    if (!this.holding) return;
    this.holding = false;
    this.btn.classList.remove('is-charging');
    if (this.progress > 0.15 && this.progress < 1) {
      fx.playPuff();
      const rect = this.btn.getBoundingClientRect();
      fx.addMany(smokePuffs(rect.left + rect.width / 2, rect.top + rect.height / 2, 4));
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

      // Live inward-sucking anime energy aura while charging!
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.sparkAccum += dt;
        const interval = 95 - this.progress * 60; // speeds up as charge approaches 100%
        if (this.sparkAccum >= interval) {
          this.sparkAccum = 0;
          const rect = this.btn.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          fx.add(chargePullSpark(cx, cy, this.progress));
          if (this.progress > 0.65) {
            fx.add(chargePullSpark(cx, cy, this.progress));
          }
        }
      }

      if (this.progress >= 1) {
        this.holding = false;
        this.btn.classList.remove('is-charging');
        this.triggerDetonate();
        this.renderCharge();
        this.rafId = null;
        return;
      }
    } else {
      this.progress = Math.max(0, this.progress - dt / 260);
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
    const offset = RING_C * (1 - p);
    this.ringFill.style.strokeDashoffset = offset.toFixed(2);

    const isHot = p >= 0.7;
    this.btn.classList.toggle('is-hot', isHot);
    this.caption.classList.toggle('is-hot', isHot || this.btn.classList.contains('is-detonated'));

    if (this.btn.classList.contains('is-detonated')) {
      this.caption.textContent = 'ONE PUNCH!';
      return;
    }

    if (this.holding && p > 0) {
      this.caption.textContent = `${Math.round(p * 100)}%`;
      // Coil back & escalating tremble as power builds!
      const shake = p * p * 3.5;
      const sx = (Math.random() * 2 - 1) * shake;
      const sy = (Math.random() * 2 - 1) * shake;
      const scale = 1 - p * 0.22;
      const rot = -p * 16;
      this.fistWrap.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
    } else {
      this.caption.textContent = 'HOLD TO PUNCH';
      this.fistWrap.style.transform = '';
    }
  }

  private triggerDetonate(): void {
    this.detonateCount += 1;
    this.btn.classList.add('is-detonated');
    this.fistWrap.style.transform = '';
    this.dispatchEvent(new CustomEvent('detonate', { detail: { count: this.detonateCount }, bubbles: true }));

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playPunch();

      // 2-frame B&W anime impact invert flash + brief hitstop before the fist lunges!
      this.invertEl.classList.remove('is-flashing');
      void this.invertEl.offsetWidth;
      this.invertEl.classList.add('is-flashing');

      window.setTimeout(() => {
        this.fistWrap.classList.remove('is-lunging');
        void this.fistWrap.offsetWidth;
        this.fistWrap.classList.add('is-lunging');

        const rect = this.btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        fx.shake(this.btn, 4.5, 160);
        fx.add(shockwaveRing(cx, cy, { startRadius: 14, endRadius: 72, duration: 0.25, color: '#141416', lineWidth: 3.4 }));
        fx.add(shockwaveRing(cx, cy, { startRadius: 10, endRadius: 50, duration: 0.2, color: '#c92a2a', lineWidth: 2.4, delay: 0.03 }));
        fx.addMany(crackBolts(cx, cy, { count: 5, length: 46, duration: 0.22, color: '#141416' }));
        fx.addMany(speedLines(cx, cy, { count: 10, minDist: 22, maxDist: 76, duration: 0.2 }));
      }, 36);
    }

    // Smoothly reset after holding the cracked crimson state briefly
    this.resetTimer = window.setTimeout(() => {
      this.btn.classList.remove('is-detonated', 'is-hot');
      this.progress = 0;
      this.renderCharge();
      this.resetTimer = null;
    }, 900);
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
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.right - 14, rect.top + 14, { count: 3, radius: 14, color: '#141416' }));
  };

  private onMove = (e: MouseEvent): void => {
    if (this.holding || this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    this.btn.style.setProperty('--mx', `${(nx * 3).toFixed(1)}px`);
    this.btn.style.setProperty('--my', `${(ny * 3).toFixed(1)}px`);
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
