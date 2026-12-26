/**
 * Control #2 — <op-button>
 * Saitama Serious Slash Button.
 * Rich lacquer-crimson button with crisp ink border & hero-yellow offset shadow.
 * Hover: diagonal light glint sweep + micro-shear tension coil + shadow lift.
 * Click: rips apart along a diagonal seam exposing a blazing white/yellow core,
 * fires a crisp Canvas 2D ink-and-yellow diagonal blade slash + shockwave + cracks.
 *
 * Attributes:
 *   disabled      Boolean disabled state
 *
 * Events:
 *   click         Standard click event
 */

import {
  crackBolts,
  diagonalSlash,
  fx,
  hoverTicks,
  shockwaveRing,
  speedLines,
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

    .btn {
      position: relative;
      display: inline-grid;
      place-items: center;
      min-width: 164px;
      height: 52px;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
      overflow: visible;
      transform: translate3d(var(--mx, 0px), var(--my, 0px), 0);
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .btn:focus-visible {
      outline: 3px solid #141416;
      outline-offset: 6px;
      border-radius: 8px;
    }

    /* Hard hero-yellow offset shadow block */
    .shadow-block {
      position: absolute;
      inset: 0;
      background: #facc15;
      border: 2.5px solid #141416;
      border-radius: 7px;
      transform: translate3d(5px, 5px, 0);
      transition:
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 140ms ease;
      pointer-events: none;
    }

    /* Blazing white + hero-yellow core revealed when ripped open */
    .core {
      position: absolute;
      inset: 0;
      border-radius: 7px;
      background: linear-gradient(
        -24deg,
        #141416 0%,
        #141416 38%,
        #facc15 38%,
        #facc15 52%,
        #ffffff 52%,
        #ffffff 62%,
        #141416 62%,
        #141416 100%
      );
      opacity: 0;
      pointer-events: none;
    }

    /* Two identical rich crimson halves sliced diagonally */
    .half {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 1.65rem;
      background: #c92a2a;
      color: #ffffff;
      border: 2.5px solid #141416;
      border-radius: 7px;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.92rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      line-height: 1;
      white-space: nowrap;
      overflow: hidden;
      will-change: transform;
      pointer-events: none;
      transition:
        transform 160ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 140ms ease;
    }

    /* Diagonal kinetic shine glint sweeping across both halves on hover */
    .half::after {
      content: "";
      position: absolute;
      top: -20%;
      left: -65%;
      width: 42%;
      height: 140%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(255, 255, 255, 0.42) 50%,
        transparent 100%
      );
      transform: skewX(-24deg) translate3d(0, 0, 0);
      pointer-events: none;
      opacity: 0;
    }

    .half.top {
      clip-path: polygon(0 0, 100% 0, 100% 24%, 0 78%);
    }

    .half.bottom {
      clip-path: polygon(0 78%, 100% 24%, 100% 100%, 0 100%);
    }

    /* Impressive hover: micro-shear tension coil + brighter crimson + shadow expand + glint sweep */
    .btn:hover .half {
      background: #dc2626;
    }

    .btn:hover .half.top {
      transform: translate3d(-2.5px, -2.5px, 0) rotate(-0.4deg);
    }

    .btn:hover .half.bottom {
      transform: translate3d(-0.5px, -0.5px, 0) rotate(0.4deg);
    }

    .btn:hover .core {
      opacity: 0.9;
    }

    .btn:hover .shadow-block {
      transform: translate3d(7.5px, 7.5px, 0);
    }

    .btn:hover .half::after {
      animation: glint-sweep 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .btn:active .half.top,
    .btn:active .half.bottom {
      transform: translate3d(2px, 2px, 0);
    }

    .btn:active .shadow-block {
      transform: translate3d(2px, 2px, 0);
    }

    @keyframes glint-sweep {
      0%   { opacity: 0.95; transform: skewX(-24deg) translate3d(0, 0, 0); }
      100% { opacity: 0;    transform: skewX(-24deg) translate3d(420%, 0, 0); }
    }

    /* Rip-open diagonal shear animation on click */
    @keyframes rip-top {
      0%   { transform: translate3d(-2px, -2px, 0); }
      20%  { transform: translate3d(-8px, -7px, 0) rotate(-1.8deg); }
      50%  { transform: translate3d(-5px, -4px, 0) rotate(-1deg); }
      82%  { transform: translate3d(1px, 1px, 0) rotate(0.3deg); }
      100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    }

    @keyframes rip-bottom {
      0%   { transform: translate3d(0, 0, 0); }
      20%  { transform: translate3d(8px, 7px, 0) rotate(1.8deg); }
      50%  { transform: translate3d(5px, 4px, 0) rotate(1deg); }
      82%  { transform: translate3d(-1px, -1px, 0) rotate(-0.3deg); }
      100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    }

    @keyframes core-flare {
      0%   { opacity: 0; transform: scale(0.96); }
      16%  { opacity: 1; transform: scale(1.03); }
      58%  { opacity: 1; transform: scale(1); }
      100% { opacity: 0; transform: scale(1); }
    }

    @keyframes shadow-kick {
      0%   { transform: translate3d(5px, 5px, 0); background: #facc15; }
      22%  { transform: translate3d(2px, 2px, 0); background: #141416; }
      65%  { transform: translate3d(7px, 7px, 0); background: #facc15; }
      100% { transform: translate3d(5px, 5px, 0); background: #facc15; }
    }

    .btn.is-ripping .half.top {
      animation: rip-top 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .btn.is-ripping .half.bottom {
      animation: rip-bottom 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .btn.is-ripping .core {
      animation: core-flare 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .btn.is-ripping .shadow-block {
      animation: shadow-kick 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
  </style>

  <button class="btn" type="button">
    <span class="shadow-block" aria-hidden="true"></span>
    <span class="core" aria-hidden="true"></span>
    <span class="half top"><span class="label">SERIOUS</span></span>
    <span class="half bottom" aria-hidden="true"><span class="label">SERIOUS</span></span>
  </button>
`;

export class OpButton extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['disabled'];
  }

  private btn: HTMLButtonElement;
  private labels: NodeListOf<HTMLSpanElement>;
  private observer: MutationObserver;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.btn = root.querySelector('.btn')!;
    this.labels = root.querySelectorAll('.label');
    this.observer = new MutationObserver(() => this.syncLabel());
  }

  connectedCallback(): void {
    this.btn.addEventListener('click', this.onClick);
    this.btn.addEventListener('mouseenter', this.onEnter);
    this.btn.addEventListener('mousemove', this.onMove);
    this.btn.addEventListener('mouseleave', this.onLeave);
    this.observer.observe(this, { childList: true, characterData: true, subtree: true });
    this.syncLabel();
    this.syncDisabled();
  }

  disconnectedCallback(): void {
    this.btn.removeEventListener('click', this.onClick);
    this.btn.removeEventListener('mouseenter', this.onEnter);
    this.btn.removeEventListener('mousemove', this.onMove);
    this.btn.removeEventListener('mouseleave', this.onLeave);
    this.observer.disconnect();
  }

  attributeChangedCallback(name: string): void {
    if (name === 'disabled') this.syncDisabled();
  }

  private syncLabel(): void {
    const text = (this.textContent || '').trim() || 'SERIOUS';
    this.labels.forEach((el) => {
      el.textContent = text;
    });
  }

  private syncDisabled(): void {
    this.btn.disabled = this.hasAttribute('disabled');
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.right - 12, rect.top + 10, { count: 3, radius: 14, color: '#141416' }));
    fx.addMany(hoverTicks(rect.left + 12, rect.bottom - 10, { count: 3, radius: 14, color: '#c92a2a' }));
  };

  private onMove = (e: MouseEvent): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    this.btn.style.setProperty('--mx', `${(nx * 4).toFixed(1)}px`);
    this.btn.style.setProperty('--my', `${(ny * 3).toFixed(1)}px`);
  };

  private onLeave = (): void => {
    this.btn.style.setProperty('--mx', '0px');
    this.btn.style.setProperty('--my', '0px');
  };

  private onClick = (): void => {
    if (this.hasAttribute('disabled')) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    fx.playPunch();

    // Restart rip-open shear animation
    this.btn.classList.remove('is-ripping');
    void this.btn.offsetWidth;
    this.btn.classList.add('is-ripping');

    const rect = this.btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    // Clean high-contrast ink + hero-yellow diagonal slash + restrained shockwave & cracks
    fx.add(
      diagonalSlash(cx, cy, {
        length: Math.max(rect.width * 1.48, 220),
        angle: -0.34,
        duration: 0.25,
        color: '#141416',
        coreColor: '#facc15',
      }),
    );
    fx.add(shockwaveRing(cx, cy, { startRadius: 10, endRadius: 96, duration: 0.26, color: '#141416', lineWidth: 3.5 }));
    fx.addMany(crackBolts(cx, cy, { count: 4, length: 58, duration: 0.2, color: '#141416' }));
    fx.addMany(speedLines(cx, cy, { count: 8, minDist: 22, maxDist: 106, duration: 0.2 }));
  };
}

if (!customElements.get('op-button')) {
  customElements.define('op-button', OpButton);
}
