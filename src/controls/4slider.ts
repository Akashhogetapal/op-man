/**
 * Control #4 — <op-dial>
 * Elastic Bow-Tension Power Slider.
 * Instead of a stiff straight bar, grabbing and dragging bends the ink track
 * like a taut bowstring with real spring-twang physics on release.
 * Features a chunky numbered pill thumb (value inside the thumb), rising pitch
 * ticks, live fast-drag speed sparks, and etched wall cracks + tight Canvas 2D
 * micro-impact when slammed to 100%.
 *
 * Attributes:
 *   value         0..100 (default: 40)
 *   disabled      Boolean disabled state
 *
 * Events:
 *   input         CustomEvent<{ value: number }>
 *   change        CustomEvent<{ value: number }>
 */

import {
  crackBolts,
  dragWindStreak,
  fx,
  hoverTicks,
  shockwaveRing,
  smokePuffs,
  speedLines,
} from '../core/fx';

const W = 228;
const H = 84;
const PAD_X = 24;
const TRACK_W = W - PAD_X * 2;
const MID_Y = H / 2;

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
      position: relative;
      width: ${W}px;
      height: ${H}px;
      cursor: grab;
      touch-action: none;
      outline: none;
    }

    .stage.is-dragging {
      cursor: grabbing;
    }

    .stage:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 4px;
      border-radius: 10px;
    }

    svg.track-svg {
      width: ${W}px;
      height: ${H}px;
      display: block;
      overflow: visible;
    }

    .bow-shadow {
      fill: none;
      stroke: #facc15;
      stroke-width: 11;
      stroke-linecap: round;
      transform: translate(3px, 4px);
      transition: transform 130ms ease;
    }

    .stage:hover .bow-shadow {
      transform: translate(4px, 5px);
    }

    .bow-outline {
      fill: none;
      stroke: #141416;
      stroke-width: 14;
      stroke-linecap: round;
    }

    .bow-bg {
      fill: none;
      stroke: #ffffff;
      stroke-width: 8.5;
      stroke-linecap: round;
    }

    .bow-fill {
      fill: none;
      stroke: #c92a2a;
      stroke-width: 8.5;
      stroke-linecap: round;
    }

    /* End-cap anchors */
    .anchor {
      fill: #ffffff;
      stroke: #141416;
      stroke-width: 2.8;
    }

    .anchor.right.is-max {
      fill: #facc15;
    }

    /* Etched comic cracks on right anchor when slammed to 100% */
    .end-cracks {
      opacity: 0;
      transition: opacity 150ms ease;
    }

    .stage.is-max .end-cracks {
      opacity: 1;
    }

    .end-cracks path {
      fill: none;
      stroke: #141416;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    /* Chunky numbered capsule thumb */
    .thumb {
      position: absolute;
      top: 0;
      left: 0;
      min-width: 48px;
      height: 34px;
      padding: 0 0.55rem;
      border-radius: 999px;
      background: #c92a2a;
      color: #ffffff;
      border: 3px solid #141416;
      box-shadow: 3.5px 3.5px 0 #facc15;
      display: grid;
      place-items: center;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.82rem;
      letter-spacing: 0.03em;
      font-variant-numeric: tabular-nums;
      line-height: 1;
      transform: translate3d(0, 0, 0);
      will-change: transform;
      pointer-events: none;
      overflow: hidden;
      transition:
        background-color 110ms ease,
        box-shadow 130ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Glint sweep inside the thumb on hover */
    .thumb::after {
      content: "";
      position: absolute;
      top: -20%;
      left: -75%;
      width: 46%;
      height: 140%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.55) 50%,
        transparent 100%
      );
      transform: skewX(-24deg) translate3d(0, 0, 0);
      opacity: 0;
    }

    .stage:hover .thumb {
      background: #dc2626;
      box-shadow: 5px 5px 0 #facc15;
    }

    .stage:hover .thumb::after {
      animation: thumb-glint 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .stage.is-dragging .thumb {
      background: #dc2626;
      box-shadow: 5.5px 5.5px 0 #141416;
    }

    .stage.is-max .thumb {
      background: #facc15;
      color: #141416;
      box-shadow: 4.5px 4.5px 0 #c92a2a;
    }

    @keyframes thumb-glint {
      0%   { opacity: 0.95; transform: skewX(-24deg) translate3d(0, 0, 0); }
      100% { opacity: 0;    transform: skewX(-24deg) translate3d(420%, 0, 0); }
    }

    /* Floating manga speech-cloud bubble above the thumb while dragging */
    .cloud-bubble {
      position: absolute;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 5;
      opacity: 0;
      will-change: transform, opacity;
      transition: opacity 140ms ease;
    }

    .stage.is-dragging .cloud-bubble {
      opacity: 1;
    }

    .cloud-inner {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 44px;
      height: 28px;
      padding: 0 0.5rem;
      background: #ffffff;
      color: #141416;
      border: 2.5px solid #141416;
      border-radius: 999px;
      box-shadow: 2.5px 2.5px 0 #facc15;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.72rem;
      font-variant-numeric: tabular-nums;
      line-height: 1;
    }

    /* Cute comic cloud tail pointing down toward the thumb */
    .cloud-inner::before,
    .cloud-inner::after {
      content: "";
      position: absolute;
      border-radius: 50%;
      background: #ffffff;
      border: 2px solid #141416;
      left: 50%;
      transform: translateX(-50%);
    }

    .cloud-inner::before {
      width: 9px;
      height: 9px;
      bottom: -6px;
    }

    .cloud-inner::after {
      width: 6px;
      height: 6px;
      bottom: -11px;
    }

    .stage.is-max .cloud-inner {
      background: #facc15;
      box-shadow: 2.5px 2.5px 0 #c92a2a;
    }
  </style>

  <div
    class="stage"
    role="slider"
    tabindex="0"
    aria-label="Elastic power slider"
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuenow="40"
  >
    <svg class="track-svg" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <path class="bow-shadow" />
      <path class="bow-outline" />
      <path class="bow-bg" />
      <path class="bow-fill" />

      <circle class="anchor left" cx="${PAD_X}" cy="${MID_Y}" r="5.5" />
      <circle class="anchor right" cx="${W - PAD_X}" cy="${MID_Y}" r="5.5" />

      <g class="end-cracks">
        <path d="M${W - PAD_X + 4} ${MID_Y} L${W - 8} ${MID_Y - 12} L${W - 2} ${MID_Y - 17}" stroke-width="2" />
        <path d="M${W - PAD_X + 5} ${MID_Y} L${W - 6} ${MID_Y + 2}" stroke-width="1.8" />
        <path d="M${W - PAD_X + 4} ${MID_Y} L${W - 9} ${MID_Y + 13} L${W - 3} ${MID_Y + 18}" stroke-width="2" />
      </g>
    </svg>

    <div class="cloud-bubble" aria-hidden="true">
      <span class="cloud-inner">40%</span>
    </div>

    <div class="thumb">40</div>
  </div>
`;

export class OpDial extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'disabled'];
  }

  private stage: HTMLDivElement;
  private svg: SVGSVGElement;
  private shadowPath: SVGPathElement;
  private outlinePath: SVGPathElement;
  private bgPath: SVGPathElement;
  private fillPath: SVGPathElement;
  private rightAnchor: SVGCircleElement;
  private thumb: HTMLDivElement;
  private cloudBubble: HTMLDivElement;
  private cloudText: HTMLSpanElement;

  private dragging = false;
  private wasMax = false;
  private lastBucket = 4;

  // Elastic bow-bend spring state (vertical displacement of control point)
  private bendY = 0;
  private bendTarget = 0;
  private bendVel = 0;
  private springRaf: number | null = null;
  private lastSpringTime = 0;

  // Track drag velocity for dynamic tilt, squash-stretch & trailing wind streaks
  private tiltDeg = 0;
  private stretchX = 1;
  private lastClientX = 0;
  private lastSparkTime = 0;
  private wasMin = false;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.stage = root.querySelector('.stage')!;
    this.svg = root.querySelector('.track-svg')!;
    this.shadowPath = root.querySelector('.bow-shadow')!;
    this.outlinePath = root.querySelector('.bow-outline')!;
    this.bgPath = root.querySelector('.bow-bg')!;
    this.fillPath = root.querySelector('.bow-fill')!;
    this.rightAnchor = root.querySelector('.anchor.right')!;
    this.thumb = root.querySelector('.thumb')!;
    this.cloudBubble = root.querySelector('.cloud-bubble')!;
    this.cloudText = root.querySelector('.cloud-inner')!;
  }

  connectedCallback(): void {
    this.stage.addEventListener('pointerdown', this.onPointerDown);
    this.stage.addEventListener('pointermove', this.onPointerMove);
    this.stage.addEventListener('pointerup', this.onPointerUp);
    this.stage.addEventListener('pointercancel', this.onPointerUp);
    this.stage.addEventListener('mouseenter', this.onEnter);
    this.stage.addEventListener('mousemove', this.onHoverMove);
    this.stage.addEventListener('mouseleave', this.onLeave);
    this.stage.addEventListener('keydown', this.onKeyDown);
    this.renderGeometry();
  }

  disconnectedCallback(): void {
    this.stage.removeEventListener('pointerdown', this.onPointerDown);
    this.stage.removeEventListener('pointermove', this.onPointerMove);
    this.stage.removeEventListener('pointerup', this.onPointerUp);
    this.stage.removeEventListener('pointercancel', this.onPointerUp);
    this.stage.removeEventListener('mouseenter', this.onEnter);
    this.stage.removeEventListener('mousemove', this.onHoverMove);
    this.stage.removeEventListener('mouseleave', this.onLeave);
    this.stage.removeEventListener('keydown', this.onKeyDown);
    if (this.springRaf !== null) cancelAnimationFrame(this.springRaf);
  }

  attributeChangedCallback(): void {
    this.renderGeometry();
  }

  get value(): number {
    const raw = Number(this.getAttribute('value') ?? 40);
    return Math.round(Math.min(100, Math.max(0, Number.isFinite(raw) ? raw : 40)));
  }

  set value(v: number) {
    const clamped = Math.round(Math.min(100, Math.max(0, v)));
    this.setAttribute('value', String(clamped));
  }

  /** Evaluate quadratic Bezier point at t in [0..1] */
  private quadPoint(t: number, ctrlX: number, ctrlY: number): { x: number; y: number } {
    const x0 = PAD_X;
    const x2 = W - PAD_X;
    const mt = 1 - t;
    const x = mt * mt * x0 + 2 * mt * t * ctrlX + t * t * x2;
    const y = mt * mt * MID_Y + 2 * mt * t * ctrlY + t * t * MID_Y;
    return { x, y };
  }

  private renderGeometry(): void {
    const v = this.value;
    const t = v / 100;
    const isMax = v >= 100;

    // Control point X follows thumb slightly so the bend feels directly under your finger
    const ctrlX = PAD_X + TRACK_W * (0.25 + t * 0.5);
    const ctrlY = MID_Y + this.bendY;

    const fullD = `M ${PAD_X} ${MID_Y} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${W - PAD_X} ${MID_Y}`;
    this.shadowPath.setAttribute('d', fullD);
    this.outlinePath.setAttribute('d', fullD);
    this.bgPath.setAttribute('d', fullD);

    // Sub-bezier from 0..t for the active crimson fill
    const p1x = PAD_X + (ctrlX - PAD_X) * t;
    const p1y = MID_Y + (ctrlY - MID_Y) * t;
    const endPt = this.quadPoint(t, ctrlX, ctrlY);
    const fillD = `M ${PAD_X} ${MID_Y} Q ${p1x.toFixed(1)} ${p1y.toFixed(1)} ${endPt.x.toFixed(1)} ${endPt.y.toFixed(1)}`;
    this.fillPath.setAttribute('d', fillD);

    // Position chunky capsule thumb dead-center on the bent curve with live velocity stretch!
    const baseScale = this.dragging ? 1.1 : 1;
    const sx = baseScale * this.stretchX;
    const sy = baseScale / Math.sqrt(this.stretchX);
    this.thumb.style.transform = `translate3d(${endPt.x.toFixed(1)}px, ${endPt.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${this.tiltDeg.toFixed(1)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    this.thumb.textContent = String(v);

    // Floating manga cloud bubble follows the thumb & leans into the drag direction!
    const cloudLagX = -this.tiltDeg * 0.45;
    const cloudTilt = this.tiltDeg * 0.9;
    this.cloudBubble.style.transform = `translate3d(${(endPt.x + cloudLagX).toFixed(1)}px, ${(endPt.y - 39).toFixed(1)}px, 0) translate(-50%, -50%) rotate(${cloudTilt.toFixed(1)}deg)`;
    this.cloudText.textContent = `${v}%`;

    this.stage.classList.toggle('is-max', isMax);
    this.rightAnchor.classList.toggle('is-max', isMax);
    this.stage.setAttribute('aria-valuenow', String(v));
  }

  private ensureSpringLoop(): void {
    if (this.springRaf !== null) return;
    this.lastSpringTime = performance.now();
    this.springRaf = requestAnimationFrame(this.stepSpring);
  }

  private stepSpring = (now: number): void => {
    const dt = Math.min((now - this.lastSpringTime) / 1000, 0.04);
    this.lastSpringTime = now;

    // Snappy elastic bowstring spring
    const stiffness = 360;
    const damping = 16;
    const force = (this.bendTarget - this.bendY) * stiffness;
    this.bendVel = (this.bendVel + force * dt) * Math.exp(-damping * dt);
    this.bendY += this.bendVel * dt;

    // Smoothly decay tilt & velocity stretch toward rest
    if (!this.dragging) {
      this.tiltDeg *= Math.exp(-14 * dt);
    }
    this.stretchX += (1 - this.stretchX) * Math.min(1, dt * 16);

    this.renderGeometry();

    const settled =
      !this.dragging &&
      Math.abs(this.bendY - this.bendTarget) < 0.15 &&
      Math.abs(this.bendVel) < 0.4 &&
      Math.abs(this.tiltDeg) < 0.15 &&
      Math.abs(this.stretchX - 1) < 0.005;

    if (settled) {
      this.bendY = this.bendTarget;
      this.bendVel = 0;
      this.tiltDeg = 0;
      this.stretchX = 1;
      this.renderGeometry();
      this.springRaf = null;
    } else {
      this.springRaf = requestAnimationFrame(this.stepSpring);
    }
  };

  private updateFromPointer(clientX: number, clientY: number): void {
    const rect = this.svg.getBoundingClientRect();
    const rx = ((clientX - rect.left) / rect.width) * W;
    const ry = ((clientY - rect.top) / rect.height) * H;

    const ratio = Math.min(1, Math.max(0, (rx - PAD_X) / TRACK_W));
    const nextVal = Math.round(ratio * 100);

    // Elastic vertical bow bend clamped to +-22px
    const dy = ry - MID_Y;
    this.bendTarget = Math.max(-22, Math.min(22, dy * 0.72));

    // Dynamic lean angle + velocity stretch from horizontal drag speed
    const vx = clientX - this.lastClientX;
    this.lastClientX = clientX;
    this.tiltDeg = Math.max(-15, Math.min(15, vx * 0.7));
    const speedMag = Math.min(1, Math.abs(vx) / 18);
    this.stretchX = 1 + speedMag * 0.22;

    // Live visible trailing afterimage capsule + bold manga wind-streaks at ANY drag speed!
    const now = performance.now();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && Math.abs(vx) > 0.6 && now - this.lastSparkTime > 28) {
      this.lastSparkTime = now;
      const thumbRect = this.thumb.getBoundingClientRect();
      const tx = thumbRect.left + thumbRect.width / 2;
      const ty = thumbRect.top + thumbRect.height / 2;
      const dir: 1 | -1 = vx > 0 ? 1 : -1;
      fx.addMany(dragWindStreak(tx, ty, dir, Math.max(speedMag, nextVal / 100)));
    }

    this.ensureSpringLoop();

    if (nextVal !== this.value) {
      this.value = nextVal;
      this.dispatchEvent(new CustomEvent('input', { detail: { value: this.value }, bubbles: true }));

      const bucket = Math.floor(this.value / 10);
      if (this.value === 100 && !this.wasMax) {
        this.triggerMaxImpact();
      } else if (this.value === 0 && !this.wasMin) {
        // Soft cartoon smoke puffs when slamming back to 0!
        if (!reduced) {
          fx.playPuff();
          const lx = rect.left + (PAD_X / W) * rect.width;
          const ly = rect.top + (MID_Y / H) * rect.height;
          fx.addMany(smokePuffs(lx, ly, 5));
        }
      } else if (bucket !== this.lastBucket) {
        fx.playTick(this.value / 100);
        // Visible crisp notch shockwave ring on every 10% step crossed!
        if (!reduced) {
          const thumbRect = this.thumb.getBoundingClientRect();
          fx.add(
            shockwaveRing(thumbRect.left + thumbRect.width / 2, thumbRect.top + thumbRect.height / 2, {
              startRadius: 10,
              endRadius: 30,
              duration: 0.18,
              color: nextVal >= 70 ? '#c92a2a' : '#141416',
              lineWidth: 2.2,
            }),
          );
        }
      }
      this.lastBucket = bucket;
      this.wasMax = this.value === 100;
      this.wasMin = this.value === 0;
    }
  }

  private triggerMaxImpact(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    fx.playPunch();
    // Snap a tiny elastic twang when slamming 100%
    this.bendVel += 180;
    this.ensureSpringLoop();

    const rect = this.svg.getBoundingClientRect();
    const ix = rect.left + ((W - PAD_X) / W) * rect.width;
    const iy = rect.top + (MID_Y / H) * rect.height;

    // Tight, restrained Canvas 2D impact matching #01 & #03
    fx.add(shockwaveRing(ix, iy, { startRadius: 6, endRadius: 48, duration: 0.21, color: '#141416', lineWidth: 2.6 }));
    fx.addMany(crackBolts(ix, iy, { count: 3, length: 26, duration: 0.17, color: '#141416' }));
    fx.addMany(speedLines(ix, iy, { count: 5, minDist: 14, maxDist: 50, duration: 0.17 }));
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.thumb.getBoundingClientRect();
    fx.addMany(
      hoverTicks(rect.left + rect.width / 2, rect.top + rect.height / 2, {
        count: 3,
        radius: 18,
        color: '#141416',
      }),
    );
  };

  /** Subtle guitar-string pluck on hover before the user even clicks. */
  private onHoverMove = (e: MouseEvent): void => {
    if (this.dragging || this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.svg.getBoundingClientRect();
    const ry = ((e.clientY - rect.top) / rect.height) * H;
    const dy = ry - MID_Y;
    this.bendTarget = Math.max(-7, Math.min(7, dy * 0.22));
    this.ensureSpringLoop();
  };

  private onLeave = (): void => {
    if (this.dragging) return;
    this.bendTarget = 0;
    this.ensureSpringLoop();
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (this.hasAttribute('disabled')) return;
    this.dragging = true;
    this.stage.classList.add('is-dragging');
    this.stage.setPointerCapture(e.pointerId);
    this.lastClientX = e.clientX;
    this.wasMax = this.value === 100;
    this.updateFromPointer(e.clientX, e.clientY);
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.updateFromPointer(e.clientX, e.clientY);
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.dragging) return;
    this.dragging = false;
    this.stage.classList.remove('is-dragging');
    if (this.stage.hasPointerCapture(e.pointerId)) {
      this.stage.releasePointerCapture(e.pointerId);
    }
    // Release bowstring -> elastic spring twang back to straight!
    this.bendTarget = 0;
    this.ensureSpringLoop();
    this.dispatchEvent(new CustomEvent('change', { detail: { value: this.value }, bubbles: true }));
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.hasAttribute('disabled')) return;
    const step = e.shiftKey ? 10 : 5;
    let next = this.value;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(100, next + step);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(0, next - step);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 100;
    else return;

    e.preventDefault();
    const prevMax = this.value === 100;
    this.value = next;
    this.bendVel += next > 50 ? -90 : 90;
    this.ensureSpringLoop();
    this.dispatchEvent(new CustomEvent('input', { detail: { value: this.value }, bubbles: true }));
    this.dispatchEvent(new CustomEvent('change', { detail: { value: this.value }, bubbles: true }));
    if (this.value === 100 && !prevMax) this.triggerMaxImpact();
  };
}

if (!customElements.get('op-dial')) {
  customElements.define('op-dial', OpDial);
}
