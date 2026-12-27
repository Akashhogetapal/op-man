/**
 * Control #6 — <op-hold>
 * Saitama Flick Hold-to-Delete.
 * A crisp white ink item card with a bold red-gloved finger-flick hand peeking
 * right beside it. Holding coils the finger back with rising tension & ticks
 * until primed at 100%; releasing snaps the finger forward and FLICKS the card
 * spinning off-screen leaving a Canvas 2D dust & speed-line trail, revealing
 * "✓ DELETED" cleanly underneath.
 *
 * Attributes:
 *   duration      Hold duration in ms to reach 100% (default: 750)
 *   label         Default label (default: "HOLD TO DELETE")
 *   broken-label  Revealed label (default: "DELETED")
 *   disabled      Boolean disabled state
 *
 * Events:
 *   detonate      CustomEvent<{ count: number }>
 */

import {
  chargePullSpark,
  flickTrail,
  fx,
  hoverTicks,
  shockwaveRing,
  smokePuffs,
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

    .wrap {
      position: relative;
      width: 222px;
      height: 58px;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
      touch-action: none;
      overflow: visible;
    }

    .wrap:focus-visible .card {
      outline: 3px solid #c92a2a;
      outline-offset: 5px;
    }

    /* Dashed footprint left behind after the card is flicked away */
    .ghost-slot {
      position: absolute;
      left: 24px;
      right: 0;
      top: 0;
      bottom: 0;
      border-radius: 8px;
      border: 2.5px dashed #141416;
      background: #facc15;
      color: #141416;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.8rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      opacity: 0;
      transform: scale(0.92);
      transition: opacity 150ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }

    .ghost-slot svg {
      width: 16px;
      height: 16px;
      stroke: #141416;
      stroke-width: 3.4;
      stroke-linecap: round;
      stroke-linejoin: round;
      fill: none;
    }

    .wrap.is-flicked .ghost-slot {
      opacity: 1;
      transform: scale(1);
    }

    /* Red-gloved Saitama finger-flick hand positioned at the left edge */
    .hand {
      position: absolute;
      left: -8px;
      top: 50%;
      width: 44px;
      height: 44px;
      transform: translate3d(0, -50%, 0) rotate(-6deg);
      transform-origin: 20% 70%;
      z-index: 4;
      pointer-events: none;
      will-change: transform;
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes finger-idle-coil {
      0%, 74%, 100% { transform: translate3d(0, -50%, 0) rotate(-6deg); }
      84%           { transform: translate3d(-3.5px, -50%, 0) rotate(-15deg); }
      92%           { transform: translate3d(1.5px, -50%, 0) rotate(-4deg); }
    }

    .wrap:not(.is-charging):not(.is-flicked):not(:hover) .hand:not(.is-snapping) {
      animation: finger-idle-coil 2.6s ease-in-out infinite;
    }

    .wrap:not(.is-charging):not(.is-flicked):hover .hand {
      transform: translate3d(4px, -50%, 0) rotate(-14deg) scale(1.06);
    }

    /* Finger snap-forward flick animation on release at 100% */
    @keyframes finger-snap {
      0%   { transform: translate3d(-8px, -50%, 0) rotate(-32deg) scale(0.94, 1.08); }
      28%  { transform: translate3d(20px, -54%, 0) rotate(24deg) scale(1.16, 0.88); }
      62%  { transform: translate3d(6px, -50%, 0) rotate(6deg) scale(0.98); }
      100% { transform: translate3d(0, -50%, 0) rotate(-6deg) scale(1); }
    }

    .hand.is-snapping {
      animation: finger-snap 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .hand-svg {
      width: 44px;
      height: 44px;
      display: block;
      filter: drop-shadow(2px 2px 0 #facc15);
    }

    /* Clean white ink item card that gets flicked spinning off-screen */
    .card {
      position: absolute;
      left: 24px;
      right: 0;
      top: 0;
      bottom: 0;
      border-radius: 8px;
      border: 3px solid #141416;
      background: #ffffff;
      box-shadow: 4px 4px 0 #141416;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0.85rem 0 1.05rem;
      overflow: hidden;
      z-index: 2;
      will-change: transform, opacity;
      transition:
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 110ms ease,
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .wrap:not(.is-charging):not(.is-flicked):hover .card {
      transform: translate3d(2px, -2px, 0);
      box-shadow: 6px 6px 0 #facc15;
    }

    .wrap.is-ready .card {
      background: #facc15;
      box-shadow: 5px 5px 0 #c92a2a;
    }

    /* Diagonal glint sweep on hover */
    .card::after {
      content: "";
      position: absolute;
      top: -25%;
      left: -65%;
      width: 38%;
      height: 150%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(250, 204, 21, 0.5) 48%,
        rgba(255, 255, 255, 0.75) 55%,
        transparent 100%
      );
      transform: skewX(-22deg);
      opacity: 0;
      pointer-events: none;
    }

    .wrap:not(.is-charging):not(.is-flicked):hover .card::after {
      animation: card-glint 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes card-glint {
      0%   { opacity: 0.95; transform: skewX(-22deg) translate3d(0, 0, 0); }
      100% { opacity: 0;    transform: skewX(-22deg) translate3d(440%, 0, 0); }
    }

    /* Spinning launch off-screen when flicked! */
    @keyframes card-fly-away {
      0% {
        opacity: 1;
        transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
      }
      18% {
        opacity: 1;
        transform: translate3d(52px, -18px, 0) rotate(42deg) scale(1.06, 0.92);
      }
      100% {
        opacity: 0;
        transform: translate3d(380px, -155px, 0) rotate(520deg) scale(0.38);
      }
    }

    .card.is-flying {
      animation: card-fly-away 520ms cubic-bezier(0.2, 0.85, 0.3, 1) forwards;
      pointer-events: none;
    }

    /* Bottom tension charge rail inside card */
    .tension-bar {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 4px;
      width: 0%;
      background: linear-gradient(90deg, #c92a2a 0%, #facc15 100%);
      pointer-events: none;
    }

    .label {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.78rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #141416;
      white-space: nowrap;
      pointer-events: none;
    }

    .pct {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.74rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: #52525b;
      pointer-events: none;
    }

    .wrap.is-ready .pct {
      color: #c92a2a;
      font-weight: 700;
    }
  </style>

  <button class="wrap" type="button" aria-label="Hold and release to flick delete">
    <span class="ghost-slot" aria-live="polite">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10.5 L8 15 L16.5 5.5" /></svg>
      <span class="broken-text">DELETED</span>
    </span>

    <!-- Red-gloved Saitama finger-flick hand -->
    <span class="hand" aria-hidden="true">
      <svg class="hand-svg" viewBox="0 0 48 48">
        <!-- Wrist cuff + hero-yellow band -->
        <rect x="2" y="21" width="9" height="14" rx="3" fill="#7f1d1d" stroke="#141416" stroke-width="2.6" />
        <rect x="8" y="20" width="4" height="16" rx="1" fill="#facc15" stroke="#141416" stroke-width="2" />
        <!-- Palm base -->
        <path
          d="M12 19 Q14 14 23 15 L31 16 Q36 17 36 24 L35 33 Q34 38 26 38 L16 37 Q12 36 12 31 Z"
          fill="#c92a2a"
          stroke="#141416"
          stroke-width="2.6"
          stroke-linejoin="round"
        />
        <!-- Curled flicking finger poised to snap right -->
        <path
          d="M25 16 Q34 10 42 15 Q45 18 41 22 Q35 24 27 21 Z"
          fill="#c92a2a"
          stroke="#141416"
          stroke-width="2.6"
          stroke-linejoin="round"
        />
        <!-- Thumb cocked tightly against the flicking finger -->
        <path
          d="M18 27 Q25 22 33 25 Q35 28 31 32 Q24 34 18 31 Z"
          fill="#c92a2a"
          stroke="#141416"
          stroke-width="2.4"
          stroke-linejoin="round"
        />
        <!-- Crisp comic highlight -->
        <path d="M29 14 Q34 12 38 14" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.9" />
      </svg>
    </span>

    <!-- Clean item card that gets flicked spinning away -->
    <span class="card">
      <span class="label">HOLD TO DELETE</span>
      <span class="pct">0%</span>
      <span class="tension-bar" aria-hidden="true"></span>
    </span>
  </button>
`;

export class OpHold extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['duration', 'label', 'broken-label', 'disabled'];
  }

  private wrap: HTMLButtonElement;
  private hand: HTMLSpanElement;
  private card: HTMLSpanElement;
  private labelEl: HTMLSpanElement;
  private pctEl: HTMLSpanElement;
  private tensionBar: HTMLSpanElement;
  private brokenEl: HTMLSpanElement;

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
    this.wrap = root.querySelector('.wrap')!;
    this.hand = root.querySelector('.hand')!;
    this.card = root.querySelector('.card')!;
    this.labelEl = root.querySelector('.label')!;
    this.pctEl = root.querySelector('.pct')!;
    this.tensionBar = root.querySelector('.tension-bar')!;
    this.brokenEl = root.querySelector('.broken-text')!;
  }

  connectedCallback(): void {
    this.syncLabels();
    this.wrap.addEventListener('pointerdown', this.onDown);
    this.wrap.addEventListener('pointerup', this.onUp);
    this.wrap.addEventListener('pointercancel', this.onUp);
    this.wrap.addEventListener('mouseenter', this.onEnter);
    this.wrap.addEventListener('keydown', this.onKeyDown);
    this.wrap.addEventListener('keyup', this.onKeyUp);
  }

  disconnectedCallback(): void {
    this.wrap.removeEventListener('pointerdown', this.onDown);
    this.wrap.removeEventListener('pointerup', this.onUp);
    this.wrap.removeEventListener('pointercancel', this.onUp);
    this.wrap.removeEventListener('mouseenter', this.onEnter);
    this.wrap.removeEventListener('keydown', this.onKeyDown);
    this.wrap.removeEventListener('keyup', this.onKeyUp);
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.resetTimer !== null) window.clearTimeout(this.resetTimer);
  }

  attributeChangedCallback(): void {
    this.syncLabels();
  }

  get duration(): number {
    const raw = Number(this.getAttribute('duration') ?? 750);
    return Math.max(250, Number.isFinite(raw) ? raw : 750);
  }

  private get defaultLabel(): string {
    return this.getAttribute('label') || 'HOLD TO DELETE';
  }

  private syncLabels(): void {
    if (!this.wrap.classList.contains('is-ready')) {
      this.labelEl.textContent = this.defaultLabel;
    }
    this.brokenEl.textContent = this.getAttribute('broken-label') || 'DELETED';
  }

  private startCharge(): void {
    if (this.hasAttribute('disabled') || this.holding) return;
    if (this.wrap.classList.contains('is-flicked')) {
      this.resetControl();
      return;
    }
    this.holding = true;
    this.wrap.classList.add('is-charging');
    this.hand.classList.remove('is-snapping');
    this.lastTime = performance.now();
    this.lastTickStep = Math.floor(this.progress * 7);
    this.ensureLoop();
  }

  private releaseCharge(): void {
    if (!this.holding) return;
    this.holding = false;
    this.wrap.classList.remove('is-charging');

    // Released before 100% -> uncoil gently with light smoke puffs
    this.hand.style.transform = '';
    this.card.style.transform = '';
    if (this.progress > 0.15 && this.progress < 1) {
      fx.playPuff();
      const rect = this.hand.getBoundingClientRect();
      fx.addMany(smokePuffs(rect.right, rect.top + rect.height / 2, 3));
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
      const step = Math.floor(this.progress * 7);
      if (step > this.lastTickStep) {
        this.lastTickStep = step;
        fx.playTick(this.progress);
      }

      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.sparkAccum += dt;
        const interval = 100 - this.progress * 60;
        if (this.sparkAccum >= interval) {
          this.sparkAccum = 0;
          const rect = this.hand.getBoundingClientRect();
          fx.add(chargePullSpark(rect.right - 4, rect.top + rect.height / 2, this.progress));
        }
      }

      // Automatically flick the instant charge hits 100%!
      if (this.progress >= 1) {
        this.holding = false;
        this.wrap.classList.remove('is-charging');
        this.renderCharge();
        this.triggerFlick();
        this.rafId = null;
        return;
      }
    } else {
      this.progress = Math.max(0, this.progress - dt / 220);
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
    const isReady = this.holding && p >= 0.95;

    this.tensionBar.style.width = `${(p * 100).toFixed(1)}%`;
    this.wrap.classList.toggle('is-ready', isReady);

    if (isReady) {
      this.labelEl.textContent = 'RELEASE TO FLICK!';
      this.pctEl.textContent = '100%';
    } else {
      this.labelEl.textContent = this.defaultLabel;
      this.pctEl.textContent = `${Math.round(p * 100)}%`;
    }

    if (this.holding && p > 0) {
      // Finger coils back deeper & trembles with stored flick tension
      const shake = p * p * 2.5;
      const sx = (Math.random() * 2 - 1) * shake;
      const sy = (Math.random() * 2 - 1) * shake;
      const pullback = -p * 10;
      const rot = -6 - p * 26;
      this.hand.style.transform = `translate3d(${(pullback + sx).toFixed(1)}px, calc(-50% + ${sy.toFixed(1)}px), 0) rotate(${rot.toFixed(1)}deg) scale(${(1 - p * 0.08).toFixed(3)}, ${(1 + p * 0.08).toFixed(3)})`;

      // Card subtly anticipates the flick
      const cardShake = isReady ? (Math.random() * 2 - 1) * 1.6 : 0;
      this.card.style.transform = `translate3d(${cardShake.toFixed(1)}px, 0, 0)`;
    } else if (!this.wrap.classList.contains('is-flicked')) {
      this.hand.style.transform = '';
      this.card.style.transform = '';
    }
  }

  private triggerFlick(): void {
    this.detonateCount += 1;
    this.wrap.classList.remove('is-ready');
    this.wrap.classList.add('is-flicked');
    this.hand.style.transform = '';
    this.card.style.transform = '';
    this.dispatchEvent(new CustomEvent('detonate', { detail: { count: this.detonateCount }, bubbles: true }));

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playPunch();

      // Snap the finger forward!
      this.hand.classList.remove('is-snapping');
      void this.hand.offsetWidth;
      this.hand.classList.add('is-snapping');

      // Launch the card spinning off-screen!
      this.card.classList.remove('is-flying');
      void this.card.offsetWidth;
      this.card.classList.add('is-flying');

      const rect = this.card.getBoundingClientRect();
      const fxX = rect.left + 12;
      const fxY = rect.top + rect.height / 2;

      fx.add(shockwaveRing(fxX, fxY, { startRadius: 6, endRadius: 48, duration: 0.2, color: '#141416', lineWidth: 2.6 }));
      fx.addMany(flickTrail(fxX, fxY));
    }

    if (this.resetTimer !== null) window.clearTimeout(this.resetTimer);
    this.resetTimer = window.setTimeout(() => this.resetControl(), 2400);
  }

  public reset(): void {
    this.resetControl();
  }

  private resetControl(): void {
    if (this.resetTimer !== null) {
      window.clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
    this.progress = 0;
    this.wrap.classList.remove('is-flicked', 'is-ready', 'is-charging');
    this.card.classList.remove('is-flying');
    this.hand.classList.remove('is-snapping');
    this.renderCharge();
    this.dispatchEvent(new CustomEvent('reset', { bubbles: true }));
  }

  private onDown = (e: PointerEvent): void => {
    if (this.hasAttribute('disabled')) return;
    this.wrap.setPointerCapture(e.pointerId);
    this.startCharge();
  };

  private onUp = (e: PointerEvent): void => {
    if (this.wrap.hasPointerCapture(e.pointerId)) {
      this.wrap.releasePointerCapture(e.pointerId);
    }
    this.releaseCharge();
  };

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || this.wrap.classList.contains('is-flicked')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.hand.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.right - 2, rect.top + 8, { count: 3, radius: 10, color: '#141416' }));
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) this.startCharge();
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this.releaseCharge();
    }
  };
}

if (!customElements.get('op-hold')) {
  customElements.define('op-hold', OpHold);
}
