/**
 * Control #15 — <op-stepper>
 * Saitama Training Regimen — "100 Push-Ups / Limiter Break" Power Stepper.
 *
 * Directional +/- Animation:
 *   - Clicking +10 rolls the outgoing number UP & punches the new number in from below
 *     with a warm gold surge flash, upward-right seesaw kick, floating "+10 ▲" comic pop,
 *     and progressive panel cracks until 100 shatters the limiter!
 *   - Clicking −10 drops the outgoing number DOWN & slides the lower number in from above
 *     with a cool steel deflate tint, downward-left recoil dip, floating "−10 ▼" pop,
 *     and cartoon steam puffs.
 *
 * Attributes:
 *   value         Initial rep count (default: "70")
 *   step          Step increment (default: "10")
 *   max           Limiter threshold (default: "100")
 *
 * Events:
 *   change        CustomEvent<{ value: number; broken: boolean }>
 */

import {
  crackBolts,
  debrisShards,
  fx,
  hoverTicks,
  impactSparks,
  mangaStamp,
  shockwaveRing,
  smokePuffs,
  speedLines,
} from '../core/fx';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
    }

    :host {
      display: inline-block;
      min-width: 0;
      max-width: 100%;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .shell {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.45rem;
      width: min(256px, 100%);
    }

    .row {
      position: relative;
      display: flex;
      align-items: stretch;
      width: 100%;
      border: 3px solid #141416;
      border-radius: 8px;
      background: #ffffff;
      box-shadow: 5px 5px 0 #141416;
      overflow: hidden;
      transition:
        box-shadow 140ms ease,
        border-color 140ms ease,
        background-color 140ms ease;
    }

    /* Directional seesaw physical kicks for + vs - */
    .row.is-kick-up {
      animation: row-kick-up 220ms cubic-bezier(0.22, 1.45, 0.36, 1);
    }

    .row.is-kick-down {
      animation: row-kick-down 220ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    @keyframes row-kick-up {
      0%   { transform: translate3d(0, 0, 0) rotate(0deg); }
      38%  { transform: translate3d(2px, -3.5px, 0) rotate(-1.9deg) scale(1.025); }
      100% { transform: translate3d(0, 0, 0) rotate(0deg) scale(1); }
    }

    @keyframes row-kick-down {
      0%   { transform: translate3d(0, 0, 0) rotate(0deg); }
      38%  { transform: translate3d(-2px, 3px, 0) rotate(1.7deg) scale(0.985); }
      100% { transform: translate3d(0, 0, 0) rotate(0deg) scale(1); }
    }

    .shell.is-broken .row {
      background: #fef08a;
      border-color: #141416;
      box-shadow: 5px 5px 0 #c92a2a;
    }

    .step-btn {
      appearance: none;
      width: 52px;
      min-height: 54px;
      border: 0;
      background: #f4f4f5;
      color: #141416;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.88rem;
      cursor: pointer;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      outline: none;
      transition: background-color 110ms ease, color 110ms ease, transform 100ms ease;
    }

    .step-btn--dec {
      border-right: 2.5px solid #141416;
    }

    .step-btn--dec:hover {
      background: #27272a;
      color: #ffffff;
    }

    .step-btn--inc {
      border-left: 2.5px solid #141416;
      background: #facc15;
    }

    .step-btn--inc:hover {
      background: #c92a2a;
      color: #ffffff;
    }

    .step-btn:active {
      transform: scale(0.91);
    }

    .step-btn:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: -3px;
    }

    .gauge {
      position: relative;
      flex: 1;
      min-width: 0;
      padding: 0.35rem 0.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      transition: background-color 160ms ease;
    }

    .gauge.flash-inc {
      animation: gauge-inc-flash 260ms ease;
    }

    .gauge.flash-dec {
      animation: gauge-dec-flash 260ms ease;
    }

    @keyframes gauge-inc-flash {
      0%   { background-color: #fef08a; }
      100% { background-color: transparent; }
    }

    @keyframes gauge-dec-flash {
      0%   { background-color: #e4e4e7; }
      100% { background-color: transparent; }
    }

    /* Progressive SVG panel fracture lines as reps approach 100 */
    .cracks {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      opacity: 0;
      transition: opacity 150ms ease;
    }

    /* Directional Odometer / Slot-Reel Number Window */
    .num-slot {
      position: relative;
      z-index: 1;
      height: 1.45rem;
      min-width: 3.4rem;
      display: grid;
      place-items: center;
      overflow: hidden;
    }

    .readout,
    .readout-ghost {
      grid-area: 1 / 1;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 1.28rem;
      line-height: 1.05;
      letter-spacing: -0.02em;
      color: #141416;
      font-variant-numeric: tabular-nums;
      will-change: transform, opacity;
    }

    .readout-ghost {
      pointer-events: none;
      opacity: 0;
    }

    /* +10 INCREASE: old number shoots UP, new number slams UP from below */
    .readout.roll-in-up {
      animation: slot-in-up 240ms cubic-bezier(0.22, 1.5, 0.36, 1) forwards;
    }
    .readout-ghost.roll-out-up {
      animation: slot-out-up 200ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes slot-in-up {
      0%   { opacity: 0; color: #c92a2a; transform: translateY(115%) scale(0.82); }
      60%  { opacity: 1; color: #c92a2a; transform: translateY(-8%) scale(1.1); }
      100% { opacity: 1; color: inherit; transform: translateY(0) scale(1); }
    }

    @keyframes slot-out-up {
      0%   { opacity: 0.9; transform: translateY(0) scale(1); }
      100% { opacity: 0; transform: translateY(-115%) scale(0.82); }
    }

    /* -10 DECREASE: old number drops DOWN, new number slides DOWN from above */
    .readout.roll-in-down {
      animation: slot-in-down 240ms cubic-bezier(0.22, 1.35, 0.36, 1) forwards;
    }
    .readout-ghost.roll-out-down {
      animation: slot-out-down 200ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes slot-in-down {
      0%   { opacity: 0; color: #52525b; transform: translateY(-115%) scale(0.86); }
      65%  { opacity: 1; color: #3f3f46; transform: translateY(6%) scale(0.96); }
      100% { opacity: 1; color: inherit; transform: translateY(0) scale(1); }
    }

    @keyframes slot-out-down {
      0%   { opacity: 0.9; transform: translateY(0) scale(1); }
      100% { opacity: 0; transform: translateY(115%) scale(0.82); }
    }

    .shell.is-broken .readout {
      color: #c92a2a;
    }

    /* Floating directional delta pop badge (+10 ▲ vs -10 ▼) */
    .delta-pop {
      position: absolute;
      left: 50%;
      z-index: 15;
      padding: 0.12rem 0.44rem;
      border-radius: 4px;
      border: 1.8px solid #141416;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.68rem;
      letter-spacing: 0.04em;
      pointer-events: none;
      white-space: nowrap;
    }

    .delta-pop--inc {
      top: -8px;
      background: #facc15;
      color: #141416;
      box-shadow: 2px 2px 0 #c92a2a;
      animation: delta-fly-up 460ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .delta-pop--dec {
      bottom: 18px;
      background: #27272a;
      color: #ffffff;
      box-shadow: 2px 2px 0 #a1a1aa;
      animation: delta-fly-down 460ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes delta-fly-up {
      0%   { opacity: 0; transform: translate(-50%, 8px) scale(0.7) skewX(-8deg); }
      25%  { opacity: 1; transform: translate(-50%, -10px) scale(1.1) skewX(-8deg); }
      100% { opacity: 0; transform: translate(-50%, -26px) scale(0.92) skewX(-8deg); }
    }

    @keyframes delta-fly-down {
      0%   { opacity: 0; transform: translate(-50%, -8px) scale(0.7) skewX(6deg); }
      25%  { opacity: 1; transform: translate(-50%, 10px) scale(1.04) skewX(6deg); }
      100% { opacity: 0; transform: translate(-50%, 24px) scale(0.9) skewX(6deg); }
    }

    .unit {
      position: relative;
      z-index: 1;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: #52525b;
    }

    .shell.is-broken .unit {
      color: #141416;
      font-weight: 700;
    }

    .bar {
      width: 100%;
      height: 8px;
      border: 2px solid #141416;
      border-radius: 999px;
      background: #f4f4f5;
      overflow: hidden;
    }

    .fill {
      height: 100%;
      width: 70%;
      background: #141416;
      transition: width 180ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease;
    }

    .shell.is-straining .fill {
      background: #f97316;
    }

    .shell.is-broken .fill {
      background: #c92a2a;
    }

    .tier {
      padding: 0.14rem 0.52rem;
      border: 1.8px solid #141416;
      border-radius: 4px;
      background: #f4f4f5;
      color: #141416;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.05em;
    }

    .shell.is-broken .tier {
      background: #c92a2a;
      color: #ffffff;
      box-shadow: 2px 2px 0 #facc15;
    }
  </style>

  <div class="shell" role="group" aria-label="Saitama Limiter Break Rep Stepper">
    <div class="row">
      <button class="step-btn step-btn--dec" type="button" title="Decrease reps">−10</button>
      <div class="gauge" aria-live="polite">
        <svg class="cracks" viewBox="0 0 140 54" preserveAspectRatio="none" aria-hidden="true">
          <path d="M8 0 L22 18 L14 31 L29 54 M130 4 L112 20 L122 35 L104 54" fill="none" stroke="#141416" stroke-width="1.8"/>
          <path d="M68 0 L62 15 L74 26" fill="none" stroke="#c92a2a" stroke-width="1.8"/>
        </svg>
        <span class="num-slot">
          <span class="readout-ghost" aria-hidden="true">70</span>
          <span class="readout">70</span>
        </span>
        <span class="unit">/ 100 REPS</span>
      </div>
      <button class="step-btn step-btn--inc" type="button" title="Increase reps toward limiter break">+10</button>
    </div>
    <div class="bar" aria-hidden="true"><div class="fill"></div></div>
    <span class="tier">STRAINING · 70%</span>
  </div>
`;

export class OpStepper extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'step', 'max'];
  }

  private shell: HTMLDivElement;
  private rowEl: HTMLDivElement;
  private gaugeEl: HTMLDivElement;
  private decBtn: HTMLButtonElement;
  private incBtn: HTMLButtonElement;
  private readoutEl: HTMLSpanElement;
  private ghostEl: HTMLSpanElement;
  private unitEl: HTMLSpanElement;
  private fillEl: HTMLDivElement;
  private tierEl: HTMLSpanElement;
  private cracksSvg: SVGSVGElement;

  private val = 70;
  private stepVal = 10;
  private maxVal = 100;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.shell = root.querySelector('.shell')!;
    this.rowEl = root.querySelector('.row')!;
    this.gaugeEl = root.querySelector('.gauge')!;
    this.decBtn = root.querySelector('.step-btn--dec')!;
    this.incBtn = root.querySelector('.step-btn--inc')!;
    this.readoutEl = root.querySelector('.readout')!;
    this.ghostEl = root.querySelector('.readout-ghost')!;
    this.unitEl = root.querySelector('.unit')!;
    this.fillEl = root.querySelector('.fill')!;
    this.tierEl = root.querySelector('.tier')!;
    this.cracksSvg = root.querySelector('.cracks')!;
  }

  connectedCallback(): void {
    this.syncAttrs();
    this.decBtn.addEventListener('click', this.onDec);
    this.incBtn.addEventListener('click', this.onInc);
    this.incBtn.addEventListener('mouseenter', this.onHoverInc);
  }

  disconnectedCallback(): void {
    this.decBtn.removeEventListener('click', this.onDec);
    this.incBtn.removeEventListener('click', this.onInc);
    this.incBtn.removeEventListener('mouseenter', this.onHoverInc);
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.syncAttrs();
  }

  public reset(): void {
    const prev = this.val;
    this.val = 70;
    this.animateChange(prev, this.val, this.val >= prev ? 'up' : 'down');
    this.render();
    this.emit();
  }

  public replay(): void {
    this.val = 90;
    this.onInc();
  }

  private syncAttrs(): void {
    const v = Number(this.getAttribute('value'));
    const s = Number(this.getAttribute('step'));
    const m = Number(this.getAttribute('max'));
    if (!Number.isNaN(v) && this.hasAttribute('value')) this.val = v;
    if (!Number.isNaN(s) && s > 0) this.stepVal = s;
    if (!Number.isNaN(m) && m > 0) this.maxVal = m;
    this.decBtn.textContent = `−${this.stepVal}`;
    this.incBtn.textContent = `+${this.stepVal}`;
    this.unitEl.textContent = `/ ${this.maxVal} REPS`;
    this.render();
  }

  private animateChange(prevVal: number, nextVal: number, dir: 'up' | 'down'): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // 1. Directional odometer slot roll on the number itself
    this.ghostEl.textContent = String(prevVal);
    this.readoutEl.textContent = String(nextVal);
    this.ghostEl.classList.remove('roll-out-up', 'roll-out-down');
    this.readoutEl.classList.remove('roll-in-up', 'roll-in-down');
    this.rowEl.classList.remove('is-kick-up', 'is-kick-down');
    this.gaugeEl.classList.remove('flash-inc', 'flash-dec');
    void this.readoutEl.offsetWidth;

    if (dir === 'up') {
      this.ghostEl.classList.add('roll-out-up');
      this.readoutEl.classList.add('roll-in-up');
      this.rowEl.classList.add('is-kick-up');
      this.gaugeEl.classList.add('flash-inc');
    } else {
      this.ghostEl.classList.add('roll-out-down');
      this.readoutEl.classList.add('roll-in-down');
      this.rowEl.classList.add('is-kick-down');
      this.gaugeEl.classList.add('flash-dec');
    }

    // 2. Floating directional delta pop badge (+10 ▲ vs -10 ▼)
    const delta = Math.abs(nextVal - prevVal) || this.stepVal;
    const pop = document.createElement('span');
    pop.className = `delta-pop ${dir === 'up' ? 'delta-pop--inc' : 'delta-pop--dec'}`;
    pop.setAttribute('aria-hidden', 'true');
    pop.textContent = dir === 'up' ? `+${delta} ▲` : `−${delta} ▼`;
    this.shell.appendChild(pop);
    window.setTimeout(() => pop.remove(), 480);
  }

  private onHoverInc = (): void => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = this.incBtn.getBoundingClientRect();
    fx.addMany(hoverTicks(r.left + r.width / 2, r.top + 4, { count: 2, radius: 10, color: '#c92a2a' }));
  };

  private onDec = (): void => {
    const prev = this.val;
    this.val = Math.max(0, this.val - this.stepVal);
    this.animateChange(prev, this.val, 'down');
    this.render();
    this.emit();

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playPuff();
      fx.playTick(Math.max(0.12, (this.val / this.maxVal) * 0.6));
      const r = this.decBtn.getBoundingClientRect();
      fx.addMany(smokePuffs(r.left + r.width / 2, r.top + r.height / 2, 3));
    }
  };

  private onInc = (): void => {
    const prev = this.val;
    const prevBroken = this.val >= this.maxVal;
    if (prevBroken) {
      this.val = this.val >= this.maxVal + this.stepVal * 5 ? this.stepVal : this.val + this.stepVal;
    } else {
      this.val = Math.min(this.maxVal, this.val + this.stepVal);
    }
    const nowBroken = this.val >= this.maxVal;
    this.animateChange(prev, this.val, this.val >= prev ? 'up' : 'down');
    this.render();
    this.emit();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.shell.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (nowBroken) {
      fx.playPunch();
      fx.shake(this.shell, 6, 200);
      fx.add(shockwaveRing(cx, cy, { startRadius: 14, endRadius: 110, duration: 0.3, color: '#c92a2a', lineWidth: 4.5 }));
      fx.add(shockwaveRing(cx, cy, { startRadius: 10, endRadius: 82, duration: 0.24, color: '#facc15', lineWidth: 3, delay: 0.03 }));
      fx.addMany(crackBolts(cx, cy, { count: 6, length: 68, color: '#141416' }));
      fx.addMany(debrisShards(cx, cy, { count: 9 }));
      fx.addMany(speedLines(cx, cy, { count: 10, minDist: 26, maxDist: 120, duration: 0.24 }));
      fx.addMany(mangaStamp(cx, rect.top - 10, 'バキッ!', 'LIMITER OFF', { color: '#facc15', size: 22 }));
    } else {
      const ratio = this.val / this.maxVal;
      fx.playTick(0.35 + ratio * 0.65);
      fx.addMany(impactSparks(cx, cy - 6, { count: 5, duration: 0.18 }));
    }
  };

  private render(): void {
    const ratio = Math.min(1, Math.max(0, this.val / this.maxVal));
    const broken = this.val >= this.maxVal;
    this.readoutEl.textContent = String(this.val);
    this.fillEl.style.width = `${Math.round(ratio * 100)}%`;

    this.shell.classList.toggle('is-broken', broken);
    this.shell.classList.toggle('is-straining', !broken && ratio >= 0.6);
    this.cracksSvg.style.opacity = broken ? '0.95' : ratio >= 0.5 ? String((ratio - 0.35) * 1.1) : '0';

    if (broken) {
      this.tierEl.textContent = '★ LIMITER BROKEN!';
    } else if (ratio >= 0.8) {
      this.tierEl.textContent = `CRACKING! · ${Math.round(ratio * 100)}%`;
    } else if (ratio >= 0.4) {
      this.tierEl.textContent = `STRAINING · ${Math.round(ratio * 100)}%`;
    } else {
      this.tierEl.textContent = `WARMUP · ${Math.round(ratio * 100)}%`;
    }
  }

  private emit(): void {
    this.dispatchEvent(
      new CustomEvent('change', {
        detail: { value: this.val, broken: this.val >= this.maxVal },
        bubbles: true,
      }),
    );
  }
}

if (!customElements.get('op-stepper')) {
  customElements.define('op-stepper', OpStepper);
}
