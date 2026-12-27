/**
 * Control #3 — <op-checkbox>
 * Panel-Break Impact Stamp Checkbox.
 * Clean white ink box that coils on hover, then slams down with a 3D stamp
 * kick into lacquer crimson (#c92a2a) + hero-yellow (#facc15) shadow while a
 * bold manga brush-slash checkmark breaks cleanly past the top-right border,
 * etching tiny corner cracks and firing a tight Canvas 2D micro-impact.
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

    .wrap {
      display: inline-flex;
      align-items: center;
      gap: 0.95rem;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
    }

    .wrap:focus-visible .box {
      outline: 3px solid #c92a2a;
      outline-offset: 6px;
    }

    .box {
      position: relative;
      width: 50px;
      height: 50px;
      border-radius: 10px;
      border: 3px solid #141416;
      background: #ffffff;
      box-shadow: 5px 5px 0 #141416;
      display: grid;
      place-items: center;
      overflow: visible;
      transform: translate3d(var(--mx, 0px), var(--my, 0px), 0) rotate(0deg);
      transition:
        background-color 110ms ease,
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Clipped inner glint sweep + faint ghost check preview on hover */
    .glint {
      position: absolute;
      inset: 0;
      border-radius: 6px;
      overflow: hidden;
      pointer-events: none;
    }

    .glint::after {
      content: "";
      position: absolute;
      top: -25%;
      left: -80%;
      width: 55%;
      height: 150%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(250, 204, 21, 0.52) 48%,
        rgba(255, 255, 255, 0.72) 55%,
        transparent 100%
      );
      transform: skewX(-24deg) translate3d(0, 0, 0);
      opacity: 0;
    }

    .wrap:hover .glint::after {
      animation: box-glint 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes box-glint {
      0%   { opacity: 0.95; transform: skewX(-24deg) translate3d(0, 0, 0); }
      100% { opacity: 0;    transform: skewX(-24deg) translate3d(380%, 0, 0); }
    }

    /* Coiled hover stance when unchecked */
    :host(:not([checked])) .wrap:hover .box {
      box-shadow: 6px 6px 0 #facc15;
      transform: translate3d(var(--mx, 0px), var(--my, 0px), 0) rotate(-7deg) scale(1.06);
    }

    /* Faint ghost check outline peeks in on hover when OFF */
    .ghost-check {
      position: absolute;
      width: 24px;
      height: 24px;
      pointer-events: none;
      opacity: 0;
      transform: scale(0.8);
      transition: opacity 130ms ease, transform 150ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    :host(:not([checked])) .wrap:hover .ghost-check {
      opacity: 0.22;
      transform: scale(1);
    }

    :host([checked]) .ghost-check {
      opacity: 0;
    }

    /* Checked state — lacquer crimson + hero yellow offset shadow */
    :host([checked]) .box {
      background: #c92a2a;
      box-shadow: 5px 5px 0 #facc15;
    }

    :host([checked]) .wrap:hover .box {
      background: #dc2626;
      box-shadow: 6.5px 6.5px 0 #facc15;
      transform: translate3d(var(--mx, 0px), var(--my, 0px), 0) scale(1.06);
    }

    /* Panel-breaking oversized manga brush checkmark (breaks out top-right!) */
    .check-svg {
      position: absolute;
      top: -11px;
      right: -12px;
      width: 54px;
      height: 54px;
      overflow: visible;
      pointer-events: none;
      z-index: 3;
    }

    .check-outline {
      fill: none;
      stroke: #141416;
      stroke-width: 11;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 76;
      stroke-dashoffset: 76;
      transition: stroke-dashoffset 145ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .check-fill {
      fill: none;
      stroke: #ffffff;
      stroke-width: 5.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 76;
      stroke-dashoffset: 76;
      transition: stroke-dashoffset 145ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .check-tip {
      fill: none;
      stroke: #facc15;
      stroke-width: 5.5;
      stroke-linecap: round;
      stroke-dasharray: 18;
      stroke-dashoffset: 18;
      transition: stroke-dashoffset 130ms cubic-bezier(0.22, 1, 0.36, 1) 45ms;
    }

    :host([checked]) .check-outline,
    :host([checked]) .check-fill {
      stroke-dashoffset: 0;
    }

    :host([checked]) .check-tip {
      stroke-dashoffset: 0;
    }

    /* Tiny etched corner cracks when stamped */
    .corner-cracks {
      position: absolute;
      inset: -11px;
      width: calc(100% + 22px);
      height: calc(100% + 22px);
      pointer-events: none;
      opacity: 0;
      transition: opacity 150ms ease;
    }

    :host([checked]) .corner-cracks {
      opacity: 1;
    }

    .corner-cracks path {
      fill: none;
      stroke: #141416;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    /* Label stack with live unmistakable state swap */
    .label-col {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
      text-align: left;
    }

    .label {
      position: relative;
      font-size: 0.88rem;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #141416;
      padding-bottom: 3px;
      transition: color 120ms ease, transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .state-sub {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      padding: 2px 6px;
      border-radius: 3px;
      border: 1.5px solid #d4d4d8;
      background: #f4f4f5;
      color: #3f3f46;
      transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
    }

    :host([checked]) .state-sub {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      background: #facc15;
      border-color: #141416;
      color: #141416;
      box-shadow: 2px 2px 0 #141416;
    }

    .label::after {
      content: "";
      position: absolute;
      left: 0;
      bottom: 0;
      width: 100%;
      height: 3px;
      background: #facc15;
      transform: scaleX(0);
      transform-origin: left center;
      transition: transform 170ms cubic-bezier(0.22, 1, 0.36, 1), background-color 120ms ease;
    }

    .wrap:hover .label {
      transform: translateX(2px);
    }

    .wrap:hover .label::after {
      transform: scaleX(0.55);
    }

    :host([checked]) .label {
      color: #c92a2a;
    }

    :host([checked]) .label::after {
      background: #c92a2a;
      transform: scaleX(1);
    }

    /* 3D kinetic stamp-slam animation */
    @keyframes box-stamp {
      0%   { transform: scale(1) rotate(0deg); }
      22%  { transform: scale(0.78, 0.74) rotate(-8deg); }
      56%  { transform: scale(1.14, 1.12) rotate(3deg); }
      80%  { transform: scale(0.96) rotate(-1deg); }
      100% { transform: scale(1) rotate(0deg); }
    }

    @keyframes box-uncheck {
      0%   { transform: scale(1) rotate(0deg); }
      38%  { transform: scale(0.86) rotate(6deg); }
      100% { transform: scale(1) rotate(0deg); }
    }

    .box.is-stamping {
      animation: box-stamp 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .box.is-unchecking {
      animation: box-uncheck 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }
  </style>

  <button class="wrap" type="button" role="checkbox" aria-checked="false">
    <span class="box">
      <span class="glint" aria-hidden="true"></span>

      <!-- Faint ghost preview on hover -->
      <svg class="ghost-check" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 12.5 L9.8 18.2 L20.5 6.2" fill="none" stroke="#141416" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>

      <!-- Tiny comic corner cracks -->
      <svg class="corner-cracks" viewBox="0 0 66 66" aria-hidden="true">
        <path d="M13 53 L5 60 L2 63" />
        <path d="M13 53 L4 51" stroke-width="1.6" />
        <path d="M53 53 L60 59" stroke-width="1.6" />
      </svg>

      <!-- Oversized panel-breaking brush checkmark -->
      <svg class="check-svg" viewBox="0 0 54 54" aria-hidden="true">
        <path class="check-outline" d="M10 31 L21 41 L51 6" />
        <path class="check-fill" d="M10 31 L21 41 L51 6" />
        <path class="check-tip" d="M39 20 L51 6" />
      </svg>
    </span>
    <span class="label-col">
      <span class="label"><span class="dynamic-label"></span><slot hidden>LIMITER</slot></span>
      <span class="state-sub">SEALED · OFF</span>
    </span>
  </button>
`;

export class OpCheckbox extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['checked', 'disabled', 'unchecked-label', 'checked-label'];
  }

  private wrap: HTMLButtonElement;
  private box: HTMLSpanElement;
  private dynLabel: HTMLSpanElement;
  private stateSub: HTMLSpanElement;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.wrap = root.querySelector('.wrap')!;
    this.box = root.querySelector('.box')!;
    this.dynLabel = root.querySelector('.dynamic-label')!;
    this.stateSub = root.querySelector('.state-sub')!;
  }

  connectedCallback(): void {
    this.wrap.addEventListener('click', this.onClick);
    this.wrap.addEventListener('mouseenter', this.onEnter);
    this.wrap.addEventListener('mousemove', this.onMove);
    this.wrap.addEventListener('mouseleave', this.onLeave);
    this.syncUI();
  }

  disconnectedCallback(): void {
    this.wrap.removeEventListener('click', this.onClick);
    this.wrap.removeEventListener('mouseenter', this.onEnter);
    this.wrap.removeEventListener('mousemove', this.onMove);
    this.wrap.removeEventListener('mouseleave', this.onLeave);
  }

  attributeChangedCallback(): void {
    this.syncUI();
  }

  get checked(): boolean {
    return this.hasAttribute('checked');
  }

  set checked(value: boolean) {
    if (value) this.setAttribute('checked', '');
    else this.removeAttribute('checked');
  }

  private syncUI(): void {
    const isOn = this.checked;
    this.wrap.setAttribute('aria-checked', String(isOn));
    this.wrap.disabled = this.hasAttribute('disabled');

    const baseText = (this.textContent || '').trim() || 'LIMITER';
    const offText = this.getAttribute('unchecked-label') || baseText;
    const onText = this.getAttribute('checked-label') || `${baseText} ACTIVE`;
    this.dynLabel.textContent = isOn ? onText : offText;
    this.stateSub.textContent = isOn ? 'ACTIVE · ON' : 'SEALED · OFF';
  }

  private restartAnim(el: HTMLElement, cls: string): void {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.box.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.right - 2, rect.top + 2, { count: 3, radius: 13, color: '#141416' }));
  };

  private onMove = (e: MouseEvent): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.box.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
    this.box.style.setProperty('--mx', `${(nx * 3).toFixed(1)}px`);
    this.box.style.setProperty('--my', `${(ny * 2.5).toFixed(1)}px`);
  };

  private onLeave = (): void => {
    this.box.style.setProperty('--mx', '0px');
    this.box.style.setProperty('--my', '0px');
  };

  private onClick = (): void => {
    if (this.hasAttribute('disabled')) return;
    const next = !this.checked;
    this.checked = next;
    this.dispatchEvent(new CustomEvent('change', { detail: { checked: next }, bubbles: true }));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = this.box.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (next) {
      fx.playPunch();
      this.box.classList.remove('is-unchecking');
      this.restartAnim(this.box, 'is-stamping');

      // Tight, restrained Canvas 2D impact burst matching #01 & #04
      fx.add(shockwaveRing(cx, cy, { startRadius: 8, endRadius: 46, duration: 0.21, color: '#141416', lineWidth: 2.6 }));
      fx.addMany(crackBolts(cx, cy, { count: 3, length: 24, duration: 0.17, color: '#141416' }));
      fx.addMany(speedLines(cx, cy, { count: 5, minDist: 14, maxDist: 48, duration: 0.17 }));
    } else {
      fx.playPuff();
      this.box.classList.remove('is-stamping');
      this.restartAnim(this.box, 'is-unchecking');
      fx.addMany(smokePuffs(cx, cy, 4));
    }
  };
}

if (!customElements.get('op-checkbox')) {
  customElements.define('op-checkbox', OpCheckbox);
}
