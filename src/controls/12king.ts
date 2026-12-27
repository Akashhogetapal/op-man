/**
 * Control #11 — <op-king>
 * King Engine Heartbeat Badge & Intimidation Tooltip.
 * Inspired by S-Class Rank 7 King's legendary "King Engine":
 *   - Resting: crisp S-Class rank badge with 3-claw scar icon & live BPM readout.
 *   - Hover: wakes the King Engine (148 BPM ROARING), pops an intimidation callout
 *     tooltip above the badge, and fires rhythmic double-thump seismic rings.
 *   - Click: toggles OVERDRIVE (210 BPM) — locks the tooltip open, shifts into
 *     crimson/yellow intimidation aura, and rattles with double-beat sub-bass pulses.
 *
 * Attributes:
 *   disabled      Boolean disabled state
 *
 * Events:
 *   engine        CustomEvent<{ active: boolean; overdrive: boolean; bpm: number }>
 */

import { fx, hoverTicks, kingPulseRing, smokePuffs } from '../core/fx';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    :host {
      display: inline-block;
      position: relative;
      max-width: 100%;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .anchor {
      position: relative;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
    }

    /* Manga Intimidation Tooltip anchored above the badge */
    .tooltip {
      position: absolute;
      bottom: calc(100% + 14px);
      left: 50%;
      width: min(248px, calc(100vw - 56px));
      padding: 0.65rem 0.82rem;
      background: #ffffff;
      color: #141416;
      border: 2.5px solid #141416;
      border-radius: 8px;
      box-shadow: 4.5px 4.5px 0 #c92a2a;
      pointer-events: none;
      opacity: 0;
      transform: translate3d(-50%, 8px, 0) scale(0.92);
      transform-origin: bottom center;
      transition:
        opacity 150ms ease,
        transform 190ms cubic-bezier(0.22, 1.35, 0.36, 1),
        box-shadow 150ms ease;
      z-index: 20;
    }

    /* Sharp manga speech-callout tail */
    .tooltip::before {
      content: "";
      position: absolute;
      left: 50%;
      bottom: -9px;
      width: 12px;
      height: 12px;
      background: #ffffff;
      border-right: 2.5px solid #141416;
      border-bottom: 2.5px solid #141416;
      transform: translateX(-50%) rotate(45deg);
    }

    .anchor.is-open .tooltip {
      opacity: 1;
      transform: translate3d(-50%, 0, 0) scale(1);
    }

    .anchor.is-overdrive .tooltip {
      box-shadow: 5px 5px 0 #141416;
      background: #fffbeb;
    }

    .anchor.is-overdrive .tooltip::before {
      background: #fffbeb;
    }

    .tt-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.4rem;
      margin-bottom: 0.36rem;
    }

    .tt-title {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.66rem;
      letter-spacing: 0.08em;
      color: #141416;
    }

    .tt-chip {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.54rem;
      letter-spacing: 0.07em;
      padding: 0.1rem 0.35rem;
      border-radius: 3px;
      background: #facc15;
      color: #141416;
      border: 1.5px solid #141416;
    }

    .anchor.is-overdrive .tt-chip {
      background: #c92a2a;
      color: #ffffff;
    }

    /* Intimidation pressure gauge inside tooltip */
    .tt-meter {
      position: relative;
      height: 7px;
      border-radius: 999px;
      border: 1.8px solid #141416;
      background: #f4f4f5;
      overflow: hidden;
      margin-bottom: 0.38rem;
    }

    .tt-fill {
      display: block;
      height: 100%;
      width: 68%;
      background: #facc15;
      transition: width 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 160ms ease;
    }

    .anchor.is-overdrive .tt-fill {
      width: 100%;
      background: #c92a2a;
    }

    .tt-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.58rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: #71717a;
      margin-bottom: 0.32rem;
    }

    .tt-copy {
      margin: 0;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 0.72rem;
      font-weight: 600;
      line-height: 1.32;
      color: #27272a;
    }

    /* Expanded, self-explanatory S-Class King Engine Heartbeat Monitor Badge */
    .badge-btn {
      position: relative;
      appearance: none;
      min-width: min(244px, 100%);
      max-width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.72rem;
      padding: 0.54rem 0.76rem 0.54rem 0.58rem;
      background: #ffffff;
      color: #141416;
      border: 3px solid #141416;
      border-radius: 10px;
      box-shadow: 5px 5px 0 #141416;
      cursor: pointer;
      outline: none;
      transform: translate3d(0, 0, 0) scale(1);
      transition:
        background-color 130ms ease,
        color 130ms ease,
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .badge-btn:hover {
      box-shadow: 6.5px 6.5px 0 #facc15;
      transform: translate3d(-1.5px, -2px, 0);
    }

    .badge-btn:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 5px;
    }

    .anchor.is-overdrive .badge-btn {
      background: #141416;
      color: #ffffff;
      box-shadow: 6px 6px 0 #c92a2a;
    }

    /* 3-Claw Scar Icon Plate */
    .scar-box {
      width: 36px;
      height: 36px;
      border-radius: 7px;
      background: #141416;
      border: 2px solid #141416;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: background-color 120ms ease, border-color 120ms ease;
    }

    .anchor.is-overdrive .scar-box {
      background: #c92a2a;
      border-color: #facc15;
    }

    .scar-svg {
      width: 23px;
      height: 23px;
      display: block;
    }

    .scar-svg path {
      fill: none;
      stroke: #facc15;
      stroke-width: 2.6;
      stroke-linecap: round;
      transition: stroke 120ms ease;
    }

    .anchor.is-overdrive .scar-svg path {
      stroke: #ffffff;
    }

    /* Center rank label + tiny "HEARTBEAT" micro-caption + live ECG pulse line */
    .mid {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 3px;
      line-height: 1;
    }

    .micro-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.52rem;
      font-weight: 600;
      letter-spacing: 0.09em;
      color: #71717a;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .anchor.is-overdrive .micro-tag {
      color: #facc15;
    }

    .pulse-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #c92a2a;
      display: inline-block;
      animation: dot-blink 1.4s ease-in-out infinite;
    }

    .anchor.is-overdrive .pulse-dot {
      background: #facc15;
      animation-duration: 0.45s;
    }

    @keyframes dot-blink {
      0%, 100% { opacity: 0.35; transform: scale(0.85); }
      50%      { opacity: 1;    transform: scale(1.25); }
    }

    .rank {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.8rem;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    .ecg {
      width: 84px;
      height: 14px;
      display: block;
      overflow: visible;
    }

    .ecg-bg {
      fill: none;
      stroke: #d4d4d8;
      stroke-width: 1.7;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .anchor.is-overdrive .ecg-bg {
      stroke: #3f3f46;
    }

    .ecg-live {
      fill: none;
      stroke: #c92a2a;
      stroke-width: 2.3;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 112;
      stroke-dashoffset: 112;
    }

    .anchor.is-overdrive .ecg-live {
      stroke: #facc15;
    }

    @keyframes ecg-sweep {
      0%   { stroke-dashoffset: 112; opacity: 1; }
      75%  { stroke-dashoffset: 0;   opacity: 1; }
      100% { stroke-dashoffset: -18; opacity: 0.2; }
    }

    .badge-btn.is-beating .ecg-live {
      animation: ecg-sweep 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    /* Right Heartbeat BPM module */
    .bpm-pill {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-width: 48px;
      padding: 0.28rem 0.42rem;
      border-radius: 6px;
      background: #f4f4f5;
      border: 2px solid #141416;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      line-height: 1.05;
      font-variant-numeric: tabular-nums;
      transition: background-color 120ms ease, color 120ms ease;
    }

    .bpm-num {
      font-size: 0.84rem;
      font-weight: 700;
      color: #141416;
    }

    .bpm-unit {
      font-size: 0.5rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: #71717a;
    }

    .anchor.is-open .bpm-pill {
      background: #facc15;
    }

    .anchor.is-overdrive .bpm-pill {
      background: #c92a2a;
      border-color: #facc15;
    }

    .anchor.is-overdrive .bpm-num,
    .anchor.is-overdrive .bpm-unit {
      color: #ffffff;
    }

    /* Visceral BA-DUMP double heartbeat kick */
    @keyframes king-thump {
      0%   { transform: scale(1); }
      14%  { transform: scale(1.07, 0.95) rotate(-1.2deg); }
      28%  { transform: scale(0.99); }
      46%  { transform: scale(1.05, 0.97) rotate(1deg); }
      100% { transform: scale(1); }
    }

    .badge-btn.is-beating {
      animation: king-thump 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }
  </style>

  <div class="anchor">
    <div class="tooltip" role="tooltip">
      <div class="tt-head">
        <span class="tt-title">KING ENGINE · HEARTBEAT</span>
        <span class="tt-chip">ROARING</span>
      </div>
      <div class="tt-meter" aria-hidden="true">
        <span class="tt-fill"></span>
      </div>
      <div class="tt-meta">
        <span class="tt-pulse">PULSE: 148 BPM</span>
        <span>AURA: 50m</span>
      </div>
      <p class="tt-copy">Monsters within 50m are retreating.</p>
    </div>

    <button class="badge-btn" type="button" aria-expanded="false" aria-label="King Engine Heartbeat Status Badge">
      <span class="scar-box" aria-hidden="true">
        <!-- Iconic 3 diagonal claw scars -->
        <svg class="scar-svg" viewBox="0 0 24 24">
          <path d="M5 4 L12 20" />
          <path d="M10 3 L16 20" />
          <path d="M15 4 L20 19" />
        </svg>
      </span>
      <span class="mid">
        <span class="micro-tag"><span class="pulse-dot" aria-hidden="true"></span><span class="micro-status">HEARTBEAT · CALM</span></span>
        <span class="rank">S-CLASS · #7</span>
        <svg class="ecg" viewBox="0 0 84 14" aria-hidden="true">
          <path class="ecg-bg" d="M0 8 H22 L28 8 L32 2 L37 13 L42 4 L46 8 H84" />
          <path class="ecg-live" d="M0 8 H22 L28 8 L32 2 L37 13 L42 4 L46 8 H84" />
        </svg>
      </span>
      <span class="bpm-pill">
        <span class="bpm-num">72</span>
        <span class="bpm-unit">♥ BPM</span>
      </span>
    </button>
  </div>
`;

export class OpKing extends HTMLElement {
  private anchor: HTMLDivElement;
  private btn: HTMLButtonElement;
  private bpmEl: HTMLSpanElement;
  private chipEl: HTMLSpanElement;
  private copyEl: HTMLParagraphElement;
  private microStatusEl: HTMLSpanElement;
  private ttPulseEl: HTMLSpanElement;

  private hovering = false;
  private overdrive = false;
  private beatTimer: number | null = null;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.anchor = root.querySelector('.anchor')!;
    this.btn = root.querySelector('.badge-btn')!;
    this.bpmEl = root.querySelector('.bpm-num')!;
    this.chipEl = root.querySelector('.tt-chip')!;
    this.copyEl = root.querySelector('.tt-copy')!;
    this.microStatusEl = root.querySelector('.micro-status')!;
    this.ttPulseEl = root.querySelector('.tt-pulse')!;
  }

  connectedCallback(): void {
    this.btn.addEventListener('mouseenter', this.onEnter);
    this.btn.addEventListener('mouseleave', this.onLeave);
    this.btn.addEventListener('focus', this.onEnter);
    this.btn.addEventListener('blur', this.onLeave);
    this.btn.addEventListener('click', this.onClick);
    this.btn.addEventListener('keydown', this.onKeyDown);
  }

  disconnectedCallback(): void {
    this.btn.removeEventListener('mouseenter', this.onEnter);
    this.btn.removeEventListener('mouseleave', this.onLeave);
    this.btn.removeEventListener('focus', this.onEnter);
    this.btn.removeEventListener('blur', this.onLeave);
    this.btn.removeEventListener('click', this.onClick);
    this.btn.removeEventListener('keydown', this.onKeyDown);
    this.stopBeats();
  }

  private get bpm(): number {
    if (this.overdrive) return 210;
    if (this.hovering) return 148;
    return 72;
  }

  private emitState(): void {
    const active = this.hovering || this.overdrive;
    this.anchor.classList.toggle('is-open', active);
    this.anchor.classList.toggle('is-overdrive', this.overdrive);
    this.btn.setAttribute('aria-expanded', String(active));
    this.bpmEl.textContent = String(this.bpm);
    this.chipEl.textContent = this.overdrive ? 'OVERDRIVE' : 'ROARING';
    this.microStatusEl.textContent = this.overdrive
      ? 'HEARTBEAT · OVERDRIVE'
      : this.hovering
        ? 'HEARTBEAT · ROARING'
        : 'HEARTBEAT · CALM';
    this.ttPulseEl.textContent = `PULSE: ${this.bpm} BPM`;
    this.copyEl.textContent = this.overdrive
      ? 'Max intimidation locked — click to calm down.'
      : 'Monsters within 50m are retreating.';

    this.dispatchEvent(
      new CustomEvent('engine', {
        detail: { active, overdrive: this.overdrive, bpm: this.bpm },
        bubbles: true,
      }),
    );
  }

  private fireBeat(): void {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const intensity = this.overdrive ? 1 : 0.62;

    if (!reduced) {
      this.btn.classList.remove('is-beating');
      void this.btn.offsetWidth;
      this.btn.classList.add('is-beating');

      const rect = this.btn.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden) {
        fx.playKingBeat(intensity);
        fx.addMany(kingPulseRing(rect.left + rect.width / 2, rect.top + rect.height / 2, intensity));
      }
    }
  }

  private startBeats(): void {
    this.stopBeats();
    this.fireBeat();
    const interval = this.overdrive ? 520 : 780;
    this.beatTimer = window.setInterval(() => {
      if (!this.hovering && !this.overdrive) {
        this.stopBeats();
        return;
      }
      this.fireBeat();
    }, interval);
  }

  private stopBeats(): void {
    if (this.beatTimer !== null) {
      window.clearInterval(this.beatTimer);
      this.beatTimer = null;
    }
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled')) return;
    this.hovering = true;
    this.emitState();

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !this.overdrive) {
      const rect = this.btn.getBoundingClientRect();
      fx.addMany(hoverTicks(rect.right - 6, rect.top + 4, { count: 3, radius: 11, color: '#c92a2a' }));
    }

    if (this.beatTimer === null) {
      this.startBeats();
    }
  };

  private onLeave = (): void => {
    this.hovering = false;
    if (!this.overdrive) {
      this.stopBeats();
    }
    this.emitState();
  };

  private onClick = (): void => {
    if (this.hasAttribute('disabled')) return;
    this.overdrive = !this.overdrive;
    this.emitState();

    if (this.overdrive) {
      this.startBeats();
    } else {
      this.stopBeats();
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fx.playPuff();
        const rect = this.btn.getBoundingClientRect();
        fx.addMany(smokePuffs(rect.left + rect.width / 2, rect.top + rect.height / 2, 4));
      }
      if (this.hovering) {
        this.startBeats();
      }
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.overdrive) {
      this.overdrive = false;
      this.stopBeats();
      this.emitState();
    }
  };
}

if (!customElements.get('op-king')) {
  customElements.define('op-king', OpKing);
}
