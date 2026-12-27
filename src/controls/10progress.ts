/**
 * Control #10 — <op-progress>
 * Tatsumaki (Tornado of Terror) Psychic Esper Levitation Progress Bar.
 * Zero punches, zero blades, zero generic striped bars:
 * - Inside the levitating tube: a live crackling SVG anime lightning spine +
 *   blazing white-hot leading energy tip transitioning Red -> Yellow -> Green!
 * - Around the tube: 4 floating telekinetic pebbles that rise higher as power
 *   climbs + orbiting Canvas 2D emerald/yellow esper wisps.
 * - At 100%: 2-frame B&W impact flash + double emerald/yellow shockwave +
 *   swirling Tatsumaki Psychic Vortex lifting manga rock chunks!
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
const H = 98;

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
      --esper: #dc2626;
      --esper-soft: rgba(220, 38, 38, 0.36);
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
      --esper-soft: rgba(16, 185, 129, 0.44);
    }

    .stage:focus-visible .bar {
      outline: 3px solid var(--esper);
      outline-offset: 6px;
    }

    /* Ground shadow shrinking below as the bar levitates higher */
    .ground-shadow {
      position: absolute;
      bottom: 8px;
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
      transform: translateX(-50%) scaleX(0.7);
      opacity: 0.5;
    }

    .levitate-wrap {
      position: relative;
      width: 214px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 9px;
      transform: translate3d(var(--lx, 0px), var(--ly, 0px), 0) rotate(var(--lrot, 0deg));
      will-change: transform;
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .stage.is-floating .levitate-wrap {
      transform: translate3d(var(--lx, 0px), calc(-10px + var(--ly, 0px)), 0) rotate(var(--lrot, 0deg));
    }

    /* 4 Floating comic pebbles suspended around the bar (dynamically pulled by cursor telekinesis!) */
    .pebble {
      position: absolute;
      background: #ffffff;
      border: 2px solid #141416;
      box-shadow: 0 0 0 3px var(--esper-soft);
      pointer-events: none;
      will-change: transform;
      transition: transform 130ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease;
    }

    .pebble.p1 {
      width: 9px; height: 7px; top: -13px; left: 12px;
      border-radius: 3px 5px 2px 4px;
      transform: translate3d(var(--px, 0px), var(--py, 0px), 0) rotate(-12deg);
    }
    .pebble.p2 {
      width: 7px; height: 7px; top: -15px; right: 20px;
      border-radius: 4px 2px 4px 2px;
      transform: translate3d(calc(var(--px, 0px) * -1.1), calc(var(--py, 0px) * 0.9), 0) rotate(16deg);
    }
    .pebble.p3 {
      width: 8px; height: 6px; bottom: -11px; left: 32px;
      border-radius: 2px 4px 3px 4px;
      transform: translate3d(calc(var(--px, 0px) * 0.8), calc(var(--py, 0px) * -1.1), 0) rotate(-8deg);
    }
    .pebble.p4 {
      width: 10px; height: 7px; bottom: -12px; right: 14px;
      border-radius: 4px 3px 5px 2px;
      transform: translate3d(calc(var(--px, 0px) * -0.9), calc(var(--py, 0px) * -0.8), 0) rotate(12deg);
    }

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
      transition: background-color 180ms ease, box-shadow 180ms ease;
    }

    .pct {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.84rem;
      font-variant-numeric: tabular-nums;
      color: var(--esper);
      transition: color 180ms ease;
    }

    /* Main psychic bar */
    .bar {
      display: block;
      position: relative;
      width: 100%;
      height: 26px;
      border-radius: 999px;
      border: 3px solid #141416;
      background: #141416;
      box-shadow: 0 0 0 3.5px var(--esper-soft), 4px 4px 0 #141416;
      overflow: hidden;
      transition: box-shadow 200ms ease;
    }

    .stage.is-floating .bar,
    .stage:hover .bar {
      box-shadow: 0 0 0 5px var(--esper-soft), 4px 4px 0 var(--esper);
    }

    /* Pure white empty track background inside the dark ink rim */
    .bar-bg {
      position: absolute;
      inset: 0;
      background: #ffffff;
    }

    /* Blazing plasma energy fill (Red -> Yellow -> Bright Emerald Green) */
    .fill {
      display: block;
      position: absolute;
      inset: 0 auto 0 0;
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #b91c1c 0%, #ef4444 75%, #fca5a5 100%);
      will-change: width;
      overflow: hidden;
      transition: background 220ms ease;
    }

    .stage.phase-yellow .fill {
      background: linear-gradient(90deg, #dc2626 0%, #facc15 65%, #fef9c3 100%);
    }

    .stage.phase-green .fill {
      background: linear-gradient(90deg, #059669 0%, #10b981 68%, #a7f3d0 100%);
    }

    /* Blazing white-hot plasma tip leading edge! */
    .fill::after {
      content: "";
      position: absolute;
      top: 0;
      right: 0;
      width: 10px;
      height: 100%;
      background: linear-gradient(90deg, transparent 0%, #ffffff 100%);
      box-shadow: 0 0 10px #ffffff;
    }

    /* Live crackling anime lightning bolt zig-zagging inside the plasma beam! */
    .bolt-svg {
      position: absolute;
      inset: 0;
      width: 214px;
      height: 20px;
      pointer-events: none;
    }

    .bolt-path {
      fill: none;
      stroke: #ffffff;
      stroke-width: 2.2;
      stroke-linecap: round;
      stroke-linejoin: round;
      opacity: 0.92;
      filter: drop-shadow(0 0 3px #ffffff);
    }

    .bolt-glow {
      fill: none;
      stroke: #141416;
      stroke-width: 4.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      opacity: 0.25;
    }

    /* 2-frame B&W anime impact invert flash at 100% */
    .bw-flash {
      position: absolute;
      inset: 0;
      background: #ffffff;
      mix-blend-mode: difference;
      opacity: 0;
      pointer-events: none;
      z-index: 4;
    }

    @keyframes flash-bw {
      0%   { opacity: 1; }
      50%  { opacity: 1; }
      100% { opacity: 0; }
    }

    .bw-flash.is-flashing {
      animation: flash-bw 90ms steps(2) forwards;
    }
  </style>

  <button class="stage" type="button" aria-label="Tatsumaki Psychic Esper Progress — click to replay">
    <span class="ground-shadow" aria-hidden="true"></span>

    <span class="levitate-wrap">
      <span class="pebble p1" aria-hidden="true"></span>
      <span class="pebble p2" aria-hidden="true"></span>
      <span class="pebble p3" aria-hidden="true"></span>
      <span class="pebble p4" aria-hidden="true"></span>

      <span class="meta">
        <span class="esper-tag"><span class="esper-orb"></span><span class="tag-text">ESPER</span></span>
        <span class="pct">0%</span>
      </span>

      <span class="bar">
        <span class="bar-bg" aria-hidden="true"></span>
        <span class="fill">
          <svg class="bolt-svg" viewBox="0 0 214 20" preserveAspectRatio="none" aria-hidden="true">
            <path class="bolt-glow" d="M 0 10 L 214 10" />
            <path class="bolt-path" d="M 0 10 L 214 10" />
          </svg>
        </span>
        <span class="bw-flash" aria-hidden="true"></span>
      </span>
    </span>
  </button>
`;

/** Generates a jagged crackling anime lightning path horizontally across the tube. */
function makeBoltPath(): string {
  const segs = 12;
  const step = 214 / segs;
  let d = `M 0 10`;
  for (let i = 1; i < segs; i++) {
    const x = i * step;
    const y = 10 + (Math.random() - 0.5) * 12;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} L 214 10`;
}

export class OpProgress extends HTMLElement {
  private stage: HTMLButtonElement;
  private bar: HTMLSpanElement;
  private fill: HTMLSpanElement;
  private boltPath: SVGPathElement;
  private boltGlow: SVGPathElement;
  private bwFlash: HTMLSpanElement;
  private pctEl: HTMLSpanElement;
  private tagEl: HTMLSpanElement;

  private value = 0;
  private boost = 0;
  private charging = false;
  private rafId: number | null = null;
  private startTimer: number | null = null;
  private lastHoverBolt = 0;
  private runs = 0;
  private silentRun = true;
  private userInteracted = false;
  private io: IntersectionObserver | null = null;
  private hasAutoStarted = false;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.stage = root.querySelector('.stage')!;
    this.bar = root.querySelector('.bar')!;
    this.fill = root.querySelector('.fill')!;
    this.boltPath = root.querySelector('.bolt-path')!;
    this.boltGlow = root.querySelector('.bolt-glow')!;
    this.bwFlash = root.querySelector('.bw-flash')!;
    this.pctEl = root.querySelector('.pct')!;
    this.tagEl = root.querySelector('.tag-text')!;
  }

  connectedCallback(): void {
    this.stage.addEventListener('click', this.onClick);
    this.stage.addEventListener('mouseenter', this.onEnter);
    this.stage.addEventListener('mousemove', this.onMove);
    this.stage.addEventListener('mouseleave', this.onLeave);

    if (this.getAttribute('autoplay') !== 'false') {
      // First paint starts visibly mid-charge (32%) inviting the boost tap,
      // then surges live when scrolled into view and gently loops until clicked!
      this.stage.classList.add('is-floating');
      this.tagEl.textContent = 'TAP TO BOOST +18%';
      this.value = 32;
      this.renderValue();

      if (typeof IntersectionObserver !== 'undefined') {
        this.io = new IntersectionObserver(
          (entries) => {
            if (this.hasAutoStarted) return;
            if (entries.some((entry) => entry.isIntersecting)) {
              this.hasAutoStarted = true;
              this.io?.disconnect();
              this.io = null;
              this.startTimer = window.setTimeout(() => this.startRun(true, 0), 180);
            }
          },
          { threshold: 0.25 },
        );
        this.io.observe(this);
      } else {
        this.startTimer = window.setTimeout(() => this.startRun(true, 0), 320);
      }
    }
  }

  disconnectedCallback(): void {
    this.stage.removeEventListener('click', this.onClick);
    this.stage.removeEventListener('mouseenter', this.onEnter);
    this.stage.removeEventListener('mousemove', this.onMove);
    this.stage.removeEventListener('mouseleave', this.onLeave);
    this.io?.disconnect();
    this.io = null;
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

  private onMove = (e: MouseEvent): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.stage.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    // Telekinetic gravity field: bar leans & 4 rocks orbit dynamically around your cursor!
    this.stage.style.setProperty('--lx', `${(nx * 5).toFixed(1)}px`);
    this.stage.style.setProperty('--ly', `${(ny * 4).toFixed(1)}px`);
    this.stage.style.setProperty('--lrot', `${(nx * 2.4).toFixed(1)}deg`);
    this.stage.style.setProperty('--px', `${(nx * 8).toFixed(1)}px`);
    this.stage.style.setProperty('--py', `${(ny * 6).toFixed(1)}px`);

    // Keep the plasma lightning actively crackling inside the bar as you sweep your cursor across!
    const now = performance.now();
    if (now - this.lastHoverBolt > 70) {
      this.lastHoverBolt = now;
      const d = makeBoltPath();
      this.boltPath.setAttribute('d', d);
      this.boltGlow.setAttribute('d', d);
    }
  };

  private onLeave = (): void => {
    this.stage.style.setProperty('--lx', '0px');
    this.stage.style.setProperty('--ly', '0px');
    this.stage.style.setProperty('--lrot', '0deg');
    this.stage.style.setProperty('--px', '0px');
    this.stage.style.setProperty('--py', '0px');
  };

  private onClick = (e: MouseEvent): void => {
    if (this.hasAttribute('disabled')) return;
    this.userInteracted = true;

    // Click while charging = +18% psychic boost surge! Click when done = replay!
    if (this.charging && this.value < 100) {
      this.boost = Math.min(100, this.boost + 18);
      this.silentRun = false;
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fx.playTick(Math.min(1, (this.value + 18) / 100));
        fx.add(shockwaveRing(e.clientX, e.clientY, { startRadius: 5, endRadius: 34, duration: 0.18, color: '#10b981', lineWidth: 2.2 }));
        fx.add(psychicWisp(e.clientX, e.clientY, this.value / 100));
      }
      return;
    }

    this.startRun(false, 0);
  };

  public startRun(silent = false, initialValue = 0): void {
    this.clearTimers();
    this.silentRun = silent;
    if (!silent) this.userInteracted = true;
    this.charging = true;
    this.value = initialValue;
    this.boost = 0;
    this.stage.classList.remove('is-done', 'phase-yellow', 'phase-green');
    this.stage.classList.add('is-floating');
    this.tagEl.textContent = 'TAP TO BOOST +18%';
    this.renderValue();
    this.dispatchEvent(new CustomEvent('start', { bubbles: true }));

    // Paced 4.2s anime power-surge climb in silent demo (2.8s interactive) so users always catch the charging moment!
    const duration = silent ? 4200 : 2800;
    const start = performance.now();
    let lastWisp = 0;
    let lastBolt = 0;
    let lastBucket = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Authentic Esper surge pulses (3 distinct psychic swells climbing cleanly from initialValue -> 100)
      const surgeWave = Math.sin(t * Math.PI * 3) * (1 - t) * 4.5;
      const base = Math.max(initialValue, initialValue + t * (100 - initialValue) + surgeWave);
      this.value = Math.min(100, base + this.boost);
      this.renderValue();

      // Crackle the live SVG lightning spine inside the beam every ~60ms!
      if (!reduced && now - lastBolt > 60) {
        lastBolt = now;
        const d = makeBoltPath();
        this.boltPath.setAttribute('d', d);
        this.boltGlow.setAttribute('d', d);
      }

      const bucket = Math.floor(this.value / 20);
      if (bucket > lastBucket && bucket < 5) {
        lastBucket = bucket;
        if (!this.silentRun && !reduced) fx.playTick(0.35 + bucket * 0.14);
      }

      // Orbiting esper wisps swirling inward while levitating
      if (!reduced && now - lastWisp > 65 && this.value < 95) {
        lastWisp = now;
        const rect = this.bar.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden) {
          fx.add(psychicWisp(rect.left + rect.width / 2, rect.top + rect.height / 2, this.value / 100));
        }
      }

      if (this.value < 100) {
        this.rafId = requestAnimationFrame(step);
        return;
      }

      this.rafId = null;
      this.charging = false;
      this.value = 100;
      this.runs += 1;
      this.stage.classList.add('is-done');
      this.tagEl.textContent = 'ESPER MAX';
      this.renderValue();

      const rect = this.bar.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden;
      if (!reduced && visible) {
        if (!this.silentRun) fx.playPunch();
        this.bwFlash.classList.remove('is-flashing');
        void this.bwFlash.offsetWidth;
        this.bwFlash.classList.add('is-flashing');

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        fx.add(shockwaveRing(cx, cy, { startRadius: 10, endRadius: 68, duration: 0.28, color: '#10b981', lineWidth: 3.2 }));
        fx.add(shockwaveRing(cx, cy, { startRadius: 6, endRadius: 46, duration: 0.22, color: '#facc15', lineWidth: 2.2, delay: 0.03 }));
        fx.addMany(psychicVortex(cx, cy));
      }

      this.dispatchEvent(new CustomEvent('done', { detail: { runs: this.runs }, bubbles: true }));

      // Until the user manually interacts, softly loop the charging demo so they never arrive at a dead 100% bar!
      if (!this.userInteracted && this.getAttribute('autoplay') !== 'false') {
        this.startTimer = window.setTimeout(() => {
          if (!this.userInteracted && !document.hidden) {
            this.startRun(true, 0);
          }
        }, 1600);
      }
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
