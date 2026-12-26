/**
 * Control #10 — <op-progress>
 * Tatsumaki (Tornado of Terror) Psychic Esper Levitation Progress Bar.
 * Zero punches, zero blades — pure S-Class Rank 2 Esper telekinesis!
 * - While charging (0% -> 100%), the entire bar physically LEVITATES upward
 *   off its ground shadow, surrounded by orbiting ink-outlined comic pebbles
 *   glowing with emerald psychic aura + swirling Canvas 2D esper wisps.
 * - At 100%: releases a swirling emerald Psychic Vortex (spiral esper arcs +
 *   levitating manga rocks) and locks into glowing ESPER MAX.
 * - Click anytime to replay the telekinetic levitation charge!
 *
 * Attributes:
 *   autoplay      Auto-play on mount (default: true unless "false")
 *   disabled      Boolean disabled state
 *
 * Events:
 *   done          CustomEvent<{ runs: number }>
 */

import {
  fx,
  hoverTicks,
  psychicVortex,
  psychicWisp,
  shockwaveRing,
} from '../core/fx';

const W = 236;
const H = 96;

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

    .stage {
      --esper: #c92a2a;
      --esper-soft: rgba(201, 42, 42, 0.36);
      position: relative;
      width: ${W}px;
      height: ${H}px;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
      overflow: visible;
      display: grid;
      place-items: center;
    }

    .stage.phase-yellow {
      --esper: #eab308;
      --esper-soft: rgba(250, 204, 21, 0.48);
    }

    .stage.phase-green {
      --esper: #10b981;
      --esper-soft: rgba(16, 185, 129, 0.42);
    }

    .stage:focus-visible .bar {
      outline: 3px solid #10b981;
      outline-offset: 6px;
    }

    /* Ground shadow left far below as the bar physically levitates upward! */
    .ground-shadow {
      position: absolute;
      bottom: 10px;
      left: 50%;
      width: 196px;
      height: 10px;
      border-radius: 50%;
      background: rgba(20, 20, 22, 0.16);
      transform: translateX(-50%) scaleX(1);
      transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease;
      pointer-events: none;
    }

    .stage.is-floating .ground-shadow {
      transform: translateX(-50%) scaleX(0.76);
      opacity: 0.55;
    }

    /* Levitating esper container holding the bar + orbiting psychic pebbles */
    .levitate-wrap {
      position: relative;
      width: 214px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      transform: translate3d(0, 0, 0);
      will-change: transform;
      transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage.is-floating .levitate-wrap {
      transform: translate3d(0, -10px, 0);
    }

    /* Gentle anti-gravity hover bob when hovering or done */
    @keyframes esper-bob {
      0%, 100% { transform: translate3d(0, -8px, 0); }
      50%      { transform: translate3d(0, -13px, 0); }
    }

    .stage:hover .levitate-wrap {
      animation: esper-bob 1.5s ease-in-out infinite;
    }

    /* Floating comic pebbles suspended around the bar by telekinesis! */
    .pebble {
      position: absolute;
      background: #ffffff;
      border: 2px solid #141416;
      box-shadow: 0 0 0 3px var(--esper-soft);
      pointer-events: none;
      will-change: transform;
      transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;
    }

    .pebble.p1 {
      width: 9px;
      height: 7px;
      top: -12px;
      left: 14px;
      border-radius: 3px 5px 2px 4px;
      animation: rock-float-1 2.1s ease-in-out infinite;
    }

    .pebble.p2 {
      width: 7px;
      height: 7px;
      top: -14px;
      right: 22px;
      border-radius: 4px 2px 4px 2px;
      animation: rock-float-2 1.8s ease-in-out infinite;
    }

    .pebble.p3 {
      width: 8px;
      height: 6px;
      bottom: -10px;
      left: 34px;
      border-radius: 2px 4px 3px 4px;
      animation: rock-float-2 2.3s ease-in-out infinite;
    }

    .pebble.p4 {
      width: 10px;
      height: 7px;
      bottom: -11px;
      right: 16px;
      border-radius: 4px 3px 5px 2px;
      animation: rock-float-1 1.9s ease-in-out infinite;
    }

    .stage.is-floating .pebble {
      box-shadow: 0 0 0 4px var(--esper-soft);
    }

    @keyframes rock-float-1 {
      0%, 100% { transform: translateY(0px) rotate(-10deg); }
      50%      { transform: translateY(-6px) rotate(12deg); }
    }

    @keyframes rock-float-2 {
      0%, 100% { transform: translateY(-3px) rotate(14deg); }
      50%      { transform: translateY(4px) rotate(-12deg); }
    }

    /* Top esper header readout */
    .meta {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2px;
    }

    .esper-tag {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.64rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #141416;
    }

    .esper-orb {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--esper);
      border: 2px solid #141416;
      box-shadow: 0 0 0 3px var(--esper-soft);
      transition: background-color 220ms ease, box-shadow 220ms ease;
    }

    .pct {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.82rem;
      font-variant-numeric: tabular-nums;
      color: var(--esper);
      transition: color 200ms ease;
    }

    /* Main psychic bar wrapped in live Red -> Yellow -> Green esper aura */
    .bar {
      display: block;
      position: relative;
      width: 100%;
      height: 24px;
      border-radius: 999px;
      border: 3px solid #141416;
      background: #ffffff;
      box-shadow: 0 0 0 3.5px var(--esper-soft), 4px 4px 0 #141416;
      overflow: hidden;
      transition: box-shadow 220ms ease;
    }

    .stage.is-floating .bar,
    .stage:hover .bar {
      box-shadow: 0 0 0 4.5px var(--esper-soft), 4px 4px 0 var(--esper);
    }

    /* Full bright glowing fill inside the rounded bar (Red -> Yellow -> Emerald Green!) */
    .fill {
      display: block;
      position: absolute;
      inset: 0 auto 0 0;
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #dc2626 0%, #ef4444 100%);
      border-right: 2.5px solid #141416;
      will-change: width;
      overflow: hidden;
      transition: background 240ms ease;
    }

    .stage.phase-yellow .fill {
      background: linear-gradient(90deg, #dc2626 0%, #facc15 65%, #fef08a 100%);
    }

    .stage.phase-green .fill {
      background: linear-gradient(90deg, #16a34a 0%, #10b981 65%, #6ee7b7 100%);
    }

    /* Bright animated psychic energy waves streaming inside the filled bar */
    .fill::after {
      content: "";
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(
        -55deg,
        transparent 0px,
        transparent 8px,
        rgba(255, 255, 255, 0.42) 8px,
        rgba(255, 255, 255, 0.42) 13px
      );
      background-size: 26px 26px;
      animation: esper-flow 480ms linear infinite;
    }

    @keyframes esper-flow {
      from { background-position: 0 0; }
      to   { background-position: 26px 0; }
    }

    .stage.is-done .fill {
      border-right-color: transparent;
      background: linear-gradient(90deg, #059669 0%, #10b981 68%, #6ee7b7 100%);
    }
  </style>

  <button class="stage" type="button" aria-label="Tatsumaki Psychic Esper Progress — click to replay">
    <span class="ground-shadow" aria-hidden="true"></span>

    <span class="levitate-wrap">
      <!-- 4 levitating ink-outlined comic rocks suspended by telekinesis -->
      <span class="pebble p1" aria-hidden="true"></span>
      <span class="pebble p2" aria-hidden="true"></span>
      <span class="pebble p3" aria-hidden="true"></span>
      <span class="pebble p4" aria-hidden="true"></span>

      <span class="meta">
        <span class="esper-tag"><span class="esper-orb"></span><span class="tag-text">ESPER</span></span>
        <span class="pct">0%</span>
      </span>

      <span class="bar">
        <span class="fill"></span>
      </span>
    </span>
  </button>
`;

export class OpProgress extends HTMLElement {
  private stage: HTMLButtonElement;
  private bar: HTMLSpanElement;
  private fill: HTMLSpanElement;
  private pctEl: HTMLSpanElement;
  private tagEl: HTMLSpanElement;

  private value = 0;
  private rafId: number | null = null;
  private startTimer: number | null = null;
  private runs = 0;
  private silentRun = true;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.stage = root.querySelector('.stage')!;
    this.bar = root.querySelector('.bar')!;
    this.fill = root.querySelector('.fill')!;
    this.pctEl = root.querySelector('.pct')!;
    this.tagEl = root.querySelector('.tag-text')!;
  }

  connectedCallback(): void {
    this.stage.addEventListener('click', this.onReplay);
    this.stage.addEventListener('mouseenter', this.onEnter);
    if (this.getAttribute('autoplay') !== 'false') {
      this.startTimer = window.setTimeout(() => this.startRun(true), 420);
    }
  }

  disconnectedCallback(): void {
    this.stage.removeEventListener('click', this.onReplay);
    this.stage.removeEventListener('mouseenter', this.onEnter);
    this.clearTimers();
  }

  private clearTimers(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.startTimer !== null) {
      window.clearTimeout(this.startTimer);
      this.startTimer = null;
    }
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.bar.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.left + rect.width / 2, rect.top - 4, { count: 3, radius: 12, color: '#10b981' }));
  };

  private onReplay = (): void => {
    if (this.hasAttribute('disabled')) return;
    this.startRun(false);
  };

  public startRun(silent = false): void {
    this.clearTimers();
    this.silentRun = silent;
    this.value = 0;
    this.stage.classList.remove('is-done');
    this.stage.classList.add('is-floating');
    this.tagEl.textContent = 'LEVITATING';
    this.renderValue();

    const duration = 1450;
    const start = performance.now();
    let lastWisp = 0;
    let lastBucket = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth telekinetic buildup with slight harmonic pulse
      const ease = t < 0.85 ? Math.pow(t / 0.85, 1.15) * 0.9 : 0.9 + ((t - 0.85) / 0.15) * 0.1;
      this.value = ease * 100;
      this.renderValue();

      const bucket = Math.floor(this.value / 20);
      if (bucket > lastBucket && bucket < 5) {
        lastBucket = bucket;
        if (!this.silentRun && !reduced) fx.playTick(0.35 + bucket * 0.14);
      }

      // Emit swirling emerald esper wisps orbiting inward while levitating!
      if (!reduced && now - lastWisp > 75 && t < 0.95) {
        lastWisp = now;
        const rect = this.bar.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden) {
          fx.add(psychicWisp(rect.left + rect.width / 2, rect.top + rect.height / 2, t));
        }
      }

      if (t < 1) {
        this.rafId = requestAnimationFrame(step);
        return;
      }

      this.rafId = null;
      this.value = 100;
      this.runs += 1;
      this.stage.classList.add('is-done');
      this.tagEl.textContent = 'ESPER MAX';
      this.renderValue();

      const rect = this.bar.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden;
      if (!reduced && visible) {
        if (!this.silentRun) fx.playPunch();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        fx.add(shockwaveRing(cx, cy, { startRadius: 10, endRadius: 64, duration: 0.28, color: '#10b981', lineWidth: 3 }));
        fx.addMany(psychicVortex(cx, cy));
      }

      this.dispatchEvent(new CustomEvent('done', { detail: { runs: this.runs }, bubbles: true }));
    };

    this.rafId = requestAnimationFrame(step);
  }

  private renderValue(): void {
    this.fill.style.width = `${this.value.toFixed(1)}%`;
    this.pctEl.textContent = `${Math.round(this.value)}%`;
    this.stage.classList.toggle('phase-yellow', this.value >= 38 && this.value < 78);
    this.stage.classList.toggle('phase-green', this.value >= 78);
  }
}

if (!customElements.get('op-progress')) {
  customElements.define('op-progress', OpProgress);
}
