/**
 * Control #15 — <op-stepper>
 * Saitama Training Regimen — "100 Push-Ups / Limiter Break" Power Stepper.
 * Starts at 70/100 reps; tapping +10 fractures the manga panel frame progressively
 * until 100 shatters the human limiter in a golden Serious explosion!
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
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .shell.is-broken .row {
      background: #fef08a;
      border-color: #141416;
      box-shadow: 5px 5px 0 #c92a2a;
    }

    .step-btn {
      appearance: none;
      width: 52px;
      min-height: 52px;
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

    .step-btn--inc {
      border-left: 2.5px solid #141416;
      background: #facc15;
    }

    .step-btn:hover {
      background: #c92a2a;
      color: #ffffff;
    }

    .step-btn:active {
      transform: scale(0.93);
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

    .readout {
      position: relative;
      z-index: 1;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 1.25rem;
      line-height: 1.05;
      letter-spacing: -0.02em;
      color: #141416;
      font-variant-numeric: tabular-nums;
    }

    .shell.is-broken .readout {
      color: #c92a2a;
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
      transition: width 160ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease;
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
        <span class="readout">70</span>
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
  private decBtn: HTMLButtonElement;
  private incBtn: HTMLButtonElement;
  private readoutEl: HTMLSpanElement;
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
    this.decBtn = root.querySelector('.step-btn--dec')!;
    this.incBtn = root.querySelector('.step-btn--inc')!;
    this.readoutEl = root.querySelector('.readout')!;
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
    this.val = 70;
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

  private onHoverInc = (): void => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = this.incBtn.getBoundingClientRect();
    fx.addMany(hoverTicks(r.left + r.width / 2, r.top + 4, { count: 2, radius: 10, color: '#c92a2a' }));
  };

  private onDec = (): void => {
    this.val = Math.max(0, this.val - this.stepVal);
    this.render();
    this.emit();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playTick(Math.max(0.15, this.val / this.maxVal));
    }
  };

  private onInc = (): void => {
    const prevBroken = this.val >= this.maxVal;
    if (prevBroken) {
      // Surging beyond 100 ("OVER-LIMIT!") keeps climbing +10 or wraps smoothly if past 150
      this.val = this.val >= this.maxVal + this.stepVal * 5 ? this.stepVal : this.val + this.stepVal;
    } else {
      this.val = Math.min(this.maxVal, this.val + this.stepVal);
    }
    const nowBroken = this.val >= this.maxVal;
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
      fx.playTick(ratio);
      fx.shake(this.shell, 2 + ratio * 2.5, 110);
      fx.addMany(impactSparks(cx, cy, { count: 5, duration: 0.18 }));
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
