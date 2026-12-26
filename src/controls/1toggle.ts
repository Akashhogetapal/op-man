/**
 * Control #1 — <op-toggle>
 * Minimalist Fist-Punch Switch.
 * Pure white OFF -> Rich lacquer crimson (#c92a2a) ON with bordered hero-yellow
 * (#facc15) offset shadow matching #02.
 * Unique hover: magnetic cursor-tracking tension coil + diagonal track glint +
 * subtle Canvas 2D manga tension ticks flickering off the fist.
 *
 * Attributes:
 *   checked       Boolean state (reflected)
 *   disabled      Boolean disabled state
 *
 * Events:
 *   change        CustomEvent<{ checked: boolean }>
 */

import {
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
      display: inline-flex;
      align-items: center;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .track {
      position: relative;
      width: 130px;
      height: 58px;
      padding: 0;
      border-radius: 999px;
      border: 3px solid #141416;
      background: #ffffff;
      box-shadow: 4px 4px 0 #141416;
      cursor: pointer;
      outline: none;
      overflow: visible;
      transform: translate3d(var(--mx, 0px), var(--my, 0px), 0);
      transition:
        background-color 130ms ease,
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .track:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 5px;
    }

    /* Clipped inner shell for the diagonal hover glint sweep */
    .glint-mask {
      position: absolute;
      inset: 0;
      border-radius: 999px;
      overflow: hidden;
      pointer-events: none;
    }

    .glint-mask::after {
      content: "";
      position: absolute;
      top: -20%;
      left: -60%;
      width: 38%;
      height: 140%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(250, 204, 21, 0.45) 48%,
        rgba(255, 255, 255, 0.6) 55%,
        transparent 100%
      );
      transform: skewX(-24deg) translate3d(0, 0, 0);
      opacity: 0;
    }

    .track:hover .glint-mask::after {
      animation: track-glint 460ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes track-glint {
      0%   { opacity: 0.95; transform: skewX(-24deg) translate3d(0, 0, 0); }
      100% { opacity: 0;    transform: skewX(-24deg) translate3d(440%, 0, 0); }
    }

    /* Hover lift & tension shadow */
    .track:hover {
      box-shadow: 6px 6px 0 #facc15;
    }

    /* Checked state — rich lacquer crimson matching #02 with hero-yellow shadow */
    :host([checked]) .track {
      background: #c92a2a;
      box-shadow: 5px 5px 0 #facc15;
    }

    :host([checked]) .track:hover {
      background: #dc2626;
      box-shadow: 7px 7px 0 #facc15;
    }

    /* Idle "hit me" breathing tension on the coiled fist when OFF */
    @keyframes fist-idle-bob {
      0%, 76%, 100% { transform: translate3d(0, -50%, 0) rotate(0deg); }
      84%           { transform: translate3d(-3px, -50%, 0) scale(0.96, 1.04) rotate(-7deg); }
      92%           { transform: translate3d(2px, -50%, 0) scale(1.03, 0.98) rotate(2deg); }
    }

    :host(:not([checked])) .knob:not(.is-returning):not(.is-punching) {
      animation: fist-idle-bob 2.8s ease-in-out infinite;
    }

    /* Subtle hover charge-up tension vibration on the coiled fist */
    @keyframes fist-charge {
      0%, 100% { transform: translate3d(-5px, -50%, 0) scale(0.94, 1.06) rotate(-11deg); }
      50%      { transform: translate3d(-6.5px, -51%, 0) scale(0.92, 1.08) rotate(-13deg); }
    }

    :host(:not([checked])) .track:hover .knob {
      animation: fist-charge 180ms ease-in-out infinite;
    }

    /* Unmistakable in-track state labels + right-wall impact target cue */
    .mode-label {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.62rem;
      letter-spacing: 0.08em;
      pointer-events: none;
      transition: opacity 120ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
      z-index: 1;
    }

    .mode-normal {
      right: 15px;
      color: #141416;
      opacity: 0.92;
      text-decoration: underline;
      text-decoration-color: #facc15;
      text-decoration-thickness: 2.5px;
      text-underline-offset: 2px;
    }

    .mode-serious {
      left: 12px;
      color: #ffffff;
      text-shadow: 1.5px 1.5px 0 #141416;
      text-decoration: underline;
      text-decoration-color: #facc15;
      text-decoration-thickness: 2.5px;
      text-underline-offset: 2px;
      opacity: 0;
      transform: translateY(-50%) translateX(-6px);
    }

    :host([checked]) .mode-normal {
      opacity: 0;
      transform: translateY(-50%) translateX(6px);
    }

    :host([checked]) .mode-serious {
      opacity: 1;
      transform: translateY(-50%) translateX(0);
    }

    /* Tiny crimson bullseye notch on right inner wall when OFF ("punch here!") */
    .impact-target {
      position: absolute;
      right: 6px;
      top: 50%;
      width: 4px;
      height: 16px;
      border-radius: 2px;
      background: #c92a2a;
      transform: translateY(-50%);
      opacity: 0.45;
      pointer-events: none;
      transition: opacity 120ms ease;
    }

    .track:hover .impact-target {
      opacity: 0.9;
    }

    :host([checked]) .impact-target {
      opacity: 0;
    }

    :host([checked]) .track:hover .knob {
      transform: translate3d(70px, -50%, 0) scale(1.07) rotate(5deg);
    }

    /* Etched comic crack lines on the right impact wall */
    .wall-cracks {
      position: absolute;
      top: -6px;
      right: -6px;
      width: 58px;
      height: 70px;
      pointer-events: none;
      opacity: 0;
      transform-origin: 85% 50%;
      transition: opacity 160ms ease;
    }

    :host([checked]) .wall-cracks {
      opacity: 1;
    }

    .wall-cracks path {
      fill: none;
      stroke: #141416;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .wall-cracks .inner {
      stroke: #ffffff;
    }

    /* Horizontal punch trail inside track */
    .trail {
      position: absolute;
      top: 50%;
      left: 16px;
      width: 68px;
      height: 12px;
      transform: translateY(-50%) scaleX(0);
      transform-origin: left center;
      pointer-events: none;
      opacity: 0;
      background:
        linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.85) 100%) 0 1px / 100% 2px no-repeat,
        linear-gradient(90deg, transparent 15%, rgba(250, 204, 21, 0.95) 100%) 0 5.5px / 100% 2.5px no-repeat,
        linear-gradient(90deg, transparent 5%, rgba(255, 255, 255, 0.6) 100%) 0 10px / 100% 2px no-repeat;
    }

    /* Fist knob with crisp white comic medallion backing when ON so crimson pops cleanly */
    .knob {
      position: absolute;
      top: 50%;
      left: 5px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: transparent;
      display: grid;
      place-items: center;
      transform: translate3d(0, -50%, 0);
      transform-origin: center center;
      will-change: transform;
      transition:
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 120ms ease,
        box-shadow 120ms ease;
      pointer-events: none;
      z-index: 2;
    }

    :host([checked]) .knob {
      background: #ffffff;
      box-shadow: 0 0 0 2.5px #141416;
    }

    .glove {
      width: 38px;
      height: 38px;
      display: block;
      filter: drop-shadow(0 1.5px 0 rgba(20, 20, 22, 0.25));
    }

    /* Punch right with wind-up + squash on impact */
    @keyframes fist-punch {
      0% {
        transform: translate3d(0, -50%, 0) scale(1, 1) rotate(0deg);
      }
      14% {
        transform: translate3d(-6px, -50%, 0) scale(0.92, 1.06) rotate(-10deg);
      }
      42% {
        transform: translate3d(78px, -50%, 0) scale(1.26, 0.82) rotate(4deg);
      }
      56% {
        transform: translate3d(73px, -50%, 0) scale(0.84, 1.18) rotate(0deg);
      }
      76% {
        transform: translate3d(71px, -50%, 0) scale(1.06, 0.96) rotate(0deg);
      }
      100% {
        transform: translate3d(70px, -50%, 0) scale(1, 1) rotate(0deg);
      }
    }

    /* Return left calmly */
    @keyframes fist-return {
      0% {
        transform: translate3d(70px, -50%, 0) scale(1, 1);
      }
      40% {
        transform: translate3d(20px, -50%, 0) scale(1.14, 0.88);
      }
      74% {
        transform: translate3d(-3px, -50%, 0) scale(0.94, 1.05);
      }
      100% {
        transform: translate3d(0, -50%, 0) scale(1, 1);
      }
    }

    /* Whole track recoil kick right on impact */
    @keyframes track-recoil {
      0%   { transform: translate3d(0, 0, 0); }
      28%  { transform: translate3d(6px, 0, 0) scaleX(1.03) scaleY(0.97); }
      58%  { transform: translate3d(-2px, 0, 0) scaleX(0.99) scaleY(1.01); }
      100% { transform: translate3d(0, 0, 0) scale(1, 1); }
    }

    @keyframes trail-burst {
      0%   { opacity: 0; transform: translateY(-50%) scaleX(0.15); }
      25%  { opacity: 1; transform: translateY(-50%) scaleX(1); }
      100% { opacity: 0; transform: translateY(-50%) scaleX(1.05); }
    }

    @keyframes crack-pop {
      0%   { opacity: 0; transform: scale(0.65); }
      35%  { opacity: 1; transform: scale(1.08); }
      100% { opacity: 1; transform: scale(1); }
    }

    .knob.is-punching {
      animation: fist-punch 290ms cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
    }

    .knob.is-returning {
      animation: fist-return 210ms cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
    }

    .track.is-recoiling {
      animation: track-recoil 210ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .trail.is-flashing {
      animation: trail-burst 220ms ease-out forwards;
    }

    .wall-cracks.is-cracking {
      animation: crack-pop 160ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  </style>

  <button class="track" type="button" role="switch" aria-checked="false">
    <span class="glint-mask" aria-hidden="true"></span>
    <span class="mode-label mode-normal" aria-hidden="true">NORMAL</span>
    <span class="mode-label mode-serious" aria-hidden="true">SERIOUS</span>
    <span class="impact-target" aria-hidden="true"></span>
    <span class="trail" aria-hidden="true"></span>

    <!-- Crisp comic fracture lines etched into the right wall -->
    <svg class="wall-cracks" viewBox="0 0 58 70" aria-hidden="true">
      <path class="inner" d="M46 35 L32 28 L24 31 L16 25" stroke-width="2" />
      <path class="inner" d="M46 35 L35 18 L28 11" stroke-width="1.8" />
      <path class="inner" d="M46 35 L34 49 L24 55" stroke-width="2" />
      <path d="M46 35 L54 24 L57 18" stroke-width="1.8" />
      <path d="M46 35 L55 46 L57 53" stroke-width="1.8" />
      <path class="inner" d="M35 18 L39 10" stroke-width="1.4" />
      <path class="inner" d="M34 49 L38 59" stroke-width="1.4" />
    </svg>

    <!-- Minimalist lacquer-crimson hero glove knob -->
    <span class="knob" aria-hidden="true">
      <svg class="glove" viewBox="0 0 48 48">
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
      </svg>
    </span>
  </button>
`;

export class OpToggle extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['checked', 'disabled'];
  }

  private track: HTMLButtonElement;
  private knob: HTMLSpanElement;
  private trail: HTMLSpanElement;
  private cracks: SVGElement;
  private busy = false;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.track = root.querySelector('.track')!;
    this.knob = root.querySelector('.knob')!;
    this.trail = root.querySelector('.trail')!;
    this.cracks = root.querySelector('.wall-cracks')!;
  }

  connectedCallback(): void {
    this.track.addEventListener('click', this.onClick);
    this.track.addEventListener('mouseenter', this.onEnter);
    this.track.addEventListener('mousemove', this.onMove);
    this.track.addEventListener('mouseleave', this.onLeave);
    this.syncUI(true);
  }

  disconnectedCallback(): void {
    this.track.removeEventListener('click', this.onClick);
    this.track.removeEventListener('mouseenter', this.onEnter);
    this.track.removeEventListener('mousemove', this.onMove);
    this.track.removeEventListener('mouseleave', this.onLeave);
  }

  attributeChangedCallback(): void {
    this.syncUI(false);
  }

  get checked(): boolean {
    return this.hasAttribute('checked');
  }

  set checked(value: boolean) {
    if (value) this.setAttribute('checked', '');
    else this.removeAttribute('checked');
  }

  private syncUI(instant: boolean): void {
    const isOn = this.checked;
    this.track.setAttribute('aria-checked', String(isOn));
    if (instant) {
      this.knob.style.transform = isOn
        ? 'translate3d(70px, -50%, 0)'
        : 'translate3d(0, -50%, 0)';
    }
  }

  private restartAnim(el: Element, cls: string): void {
    el.classList.remove(cls);
    void (el as HTMLElement).offsetWidth;
    el.classList.add(cls);
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.track.getBoundingClientRect();
    const x = this.checked ? rect.right - 26 : rect.left + 26;
    const y = rect.top + rect.height / 2;
    fx.addMany(hoverTicks(x, y, { count: 4, radius: 26, color: '#141416' }));
  };

  private onMove = (e: MouseEvent): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.track.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    this.track.style.setProperty('--mx', `${(nx * 3.5).toFixed(1)}px`);
    this.track.style.setProperty('--my', `${(ny * 2.5).toFixed(1)}px`);
  };

  private onLeave = (): void => {
    this.track.style.setProperty('--mx', '0px');
    this.track.style.setProperty('--my', '0px');
  };

  private onClick = (): void => {
    if (this.hasAttribute('disabled') || this.busy) return;
    const next = !this.checked;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (next) this.triggerPunch(reduced);
    else this.triggerReturn(reduced);
  };

  private triggerPunch(reduced: boolean): void {
    this.checked = true;
    this.dispatchEvent(new CustomEvent('change', { detail: { checked: true }, bubbles: true }));

    if (reduced) {
      this.syncUI(true);
      return;
    }

    this.busy = true;
    fx.playPunch();

    this.knob.classList.remove('is-returning');
    this.restartAnim(this.knob, 'is-punching');
    this.restartAnim(this.trail, 'is-flashing');

    window.setTimeout(() => {
      const rect = this.track.getBoundingClientRect();
      const ix = rect.right - 8;
      const iy = rect.top + rect.height / 2;

      this.restartAnim(this.track, 'is-recoiling');
      this.restartAnim(this.cracks, 'is-cracking');

      // Restrained, crisp micro-impact (stays tight around the right edge)
      fx.add(shockwaveRing(ix, iy, { startRadius: 8, endRadius: 50, duration: 0.22, color: '#141416', lineWidth: 2.8 }));
      fx.addMany(crackBolts(ix, iy, { count: 3, length: 28, duration: 0.18, color: '#141416' }));
      fx.addMany(speedLines(ix, iy, { count: 5, minDist: 14, maxDist: 54, duration: 0.18 }));
    }, 95);

    window.setTimeout(() => {
      this.busy = false;
    }, 240);
  }

  private triggerReturn(reduced: boolean): void {
    this.checked = false;
    this.dispatchEvent(new CustomEvent('change', { detail: { checked: false }, bubbles: true }));

    if (reduced) {
      this.syncUI(true);
      return;
    }

    fx.playPuff();
    this.knob.classList.remove('is-punching');
    this.cracks.classList.remove('is-cracking');
    this.restartAnim(this.knob, 'is-returning');

    const rect = this.track.getBoundingClientRect();
    fx.addMany(smokePuffs(rect.left + 26, rect.top + rect.height / 2, 4));
  }
}

if (!customElements.get('op-toggle')) {
  customElements.define('op-toggle', OpToggle);
}
