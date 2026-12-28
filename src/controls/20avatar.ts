/**
 * Control #20 — <op-avatar>
 * Zombieman (S-Class Rank 8) — "Immortal Regeneration" Hero Registry Avatar Card.
 * Clicking slashes the manga hero portrait diagonally in half (HP -> 0% BISECTED),
 * then visibly cross-stitches the halves back together to 100% IMMORTAL.
 *
 * Events:
 *   regenerate    CustomEvent<{ deaths: number; state: 'sliced' | 'healed' }>
 */

import { diagonalSlash, fx, hoverTicks, mangaStamp, regenStitches } from '../core/fx';

const PORTRAIT_SVG = /* html */ `
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <!-- Pale manga paper background + halftone corner -->
    <rect x="0" y="0" width="64" height="64" fill="#f4f4f5"/>
    <!-- Dark trench coat collar -->
    <path d="M4 64 L14 42 L26 48 L32 58 L38 48 L50 42 L60 64 Z" fill="#27272a" stroke="#141416" stroke-width="2.4" stroke-linejoin="round"/>
    <!-- Neck & jaw -->
    <path d="M23 35 L23 48 L32 54 L41 48 L41 35 Z" fill="#e4e4e7" stroke="#141416" stroke-width="2.2"/>
    <!-- Face contour -->
    <path d="M18 22 C18 11, 46 11, 46 22 C46 34, 39 43, 32 43 C25 43, 18 34, 18 22 Z" fill="#fafafa" stroke="#141416" stroke-width="2.4"/>
    <!-- Spiky dark Zombieman hair -->
    <path d="M16 24 L14 14 L21 16 L24 8 L31 14 L37 7 L41 14 L49 12 L47 24 C43 17, 22 17, 16 24 Z" fill="#141416"/>
    <!-- Piercing crimson eyes + dark under-eye rings -->
    <rect x="22" y="24" width="7" height="3.4" rx="1" fill="#c92a2a" stroke="#141416" stroke-width="1.2"/>
    <rect x="35" y="24" width="7" height="3.4" rx="1" fill="#c92a2a" stroke="#141416" stroke-width="1.2"/>
    <!-- Battle stitch scar across cheek -->
    <path d="M36 33 L43 35 M38 31.5 L37.5 35.5 M41 32.2 L40.5 36.2" stroke="#141416" stroke-width="1.5" stroke-linecap="round"/>
    <line x1="28" y1="36" x2="35" y2="36" stroke="#141416" stroke-width="2" stroke-linecap="round"/>
  </svg>
`;

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
    }

    :host {
      display: inline-block;
      width: 100%;
      min-width: 0;
      max-width: 256px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .card-btn {
      position: relative;
      appearance: none;
      width: 100%;
      min-height: 76px;
      padding: 0.58rem 0.72rem;
      border: 2.5px solid #141416;
      border-radius: 8px;
      background: #ffffff;
      color: #141416;
      box-shadow: 4.5px 4.5px 0 #141416;
      display: flex;
      align-items: center;
      gap: 0.68rem;
      text-align: left;
      cursor: pointer;
      outline: none;
      transition:
        transform 130ms cubic-bezier(0.22, 1.35, 0.36, 1),
        box-shadow 130ms ease,
        border-color 130ms ease;
    }

    .card-btn:hover {
      transform: translate(-1.5px, -2px);
      box-shadow: 6px 6px 0 #c92a2a;
    }

    .card-btn:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 3px;
    }

    .avatar-box {
      position: relative;
      width: 56px;
      height: 56px;
      flex-shrink: 0;
    }

    .half {
      position: absolute;
      inset: 0;
      border: 2.2px solid #141416;
      border-radius: 7px;
      overflow: hidden;
      transition: transform 220ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    .half svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    .half--top {
      clip-path: polygon(0 0, 100% 0, 100% 34%, 0 74%);
    }

    .half--bot {
      clip-path: polygon(100% 34%, 100% 100%, 0 100%, 0 74%);
    }

    /* Diagonal bisect slide when slashed! */
    .card-btn.is-sliced .half--top {
      transform: translate(-6px, -5px) rotate(-5deg);
    }

    .card-btn.is-sliced .half--bot {
      transform: translate(6px, 5px) rotate(4deg);
    }

    /* Emerald surgical stitch marks glowing during regeneration */
    .scar-line {
      position: absolute;
      left: -4px;
      right: -4px;
      top: 52%;
      height: 3px;
      background: #c92a2a;
      transform: rotate(-22deg) scaleX(0);
      pointer-events: none;
      transition: transform 140ms ease, background-color 160ms ease;
    }

    .card-btn.is-sliced .scar-line {
      transform: rotate(-22deg) scaleX(1.08);
      background: #c92a2a;
    }

    .card-btn.is-stitching .scar-line {
      transform: rotate(-22deg) scaleX(1);
      background: #10b981;
    }

    .info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .top-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.35rem;
    }

    .rank {
      padding: 0.08rem 0.36rem;
      border-radius: 3px;
      background: #141416;
      color: #facc15;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.64rem;
      font-weight: 700;
    }

    .hp-num {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 700;
      color: #141416;
      font-variant-numeric: tabular-nums;
    }

    .name {
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.8rem;
      letter-spacing: 0.03em;
      color: #141416;
    }

    .hp-bar {
      width: 100%;
      height: 7px;
      border: 1.8px solid #141416;
      border-radius: 999px;
      background: #e4e4e7;
      overflow: hidden;
    }

    .hp-fill {
      height: 100%;
      width: 100%;
      background: #10b981;
      transition: width 240ms cubic-bezier(0.22, 1, 0.36, 1), background-color 140ms ease;
    }

    .card-btn.is-sliced .hp-fill {
      width: 4%;
      background: #c92a2a;
    }

    .status {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.66rem;
      font-weight: 600;
      color: #52525b;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .card-btn.is-sliced .status {
      color: #c92a2a;
      font-weight: 700;
    }

    .card-btn.is-stitching .status {
      color: #047857;
      font-weight: 700;
    }
  </style>

  <button class="card-btn" type="button">
    <div class="avatar-box" aria-hidden="true">
      <div class="half half--top">${PORTRAIT_SVG}</div>
      <div class="half half--bot">${PORTRAIT_SVG}</div>
      <div class="scar-line"></div>
    </div>
    <div class="info">
      <div class="top-line">
        <span class="rank">S-RANK #08</span>
        <span class="hp-num">HP 100%</span>
      </div>
      <span class="name">ZOMBIEMAN</span>
      <div class="hp-bar" aria-hidden="true"><div class="hp-fill"></div></div>
      <span class="status">IMMORTAL · TAP TO SLASH</span>
    </div>
  </button>
`;

export class OpAvatar extends HTMLElement {
  private btn: HTMLButtonElement;
  private hpNum: HTMLSpanElement;
  private statusEl: HTMLSpanElement;
  private deaths = 0;
  private busy = false;
  private timers: number[] = [];

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.btn = root.querySelector('.card-btn')!;
    this.hpNum = root.querySelector('.hp-num')!;
    this.statusEl = root.querySelector('.status')!;
  }

  connectedCallback(): void {
    this.btn.addEventListener('click', this.onSlash);
    this.btn.addEventListener('mouseenter', this.onEnter);
  }

  disconnectedCallback(): void {
    this.btn.removeEventListener('click', this.onSlash);
    this.btn.removeEventListener('mouseenter', this.onEnter);
    this.clearTimers();
  }

  public replay(): void {
    this.busy = false;
    this.onSlash();
  }

  private clearTimers(): void {
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers = [];
  }

  private onEnter = (): void => {
    if (this.busy || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = this.btn.getBoundingClientRect();
    fx.addMany(hoverTicks(r.left + 28, r.top + 12, { count: 2, radius: 10, color: '#c92a2a' }));
  };

  private onSlash = (): void => {
    if (this.busy) return;
    this.busy = true;
    this.clearTimers();
    this.deaths += 1;

    this.btn.classList.remove('is-stitching');
    this.btn.classList.add('is-sliced');
    this.hpNum.textContent = 'HP 0%';
    this.statusEl.textContent = 'FATAL BISECT!';

    this.dispatchEvent(
      new CustomEvent('regenerate', {
        detail: { deaths: this.deaths, state: 'sliced' },
        bubbles: true,
      }),
    );

    const rect = this.btn.getBoundingClientRect();
    const ax = rect.left + 36;
    const ay = rect.top + rect.height / 2;

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playSlash();
      fx.shake(this.btn, 4, 150);
      fx.add(
        diagonalSlash(ax, ay, {
          length: 135,
          angle: -0.38,
          duration: 0.24,
          color: '#c92a2a',
          coreColor: '#ffffff',
        }),
      );
      fx.addMany(mangaStamp(ax + 12, rect.top - 10, 'ズバァ!', 'FATAL', { color: '#c92a2a', size: 20 }));
    }

    // Phase 2: Stitching & cellular regeneration
    this.timers.push(
      window.setTimeout(() => {
        this.btn.classList.remove('is-sliced');
        this.btn.classList.add('is-stitching');
        this.hpNum.textContent = 'HP 64%';
        this.statusEl.textContent = 'STITCHING TISSUE…';
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          fx.playTick(0.65);
          const r2 = this.btn.getBoundingClientRect();
          fx.addMany(regenStitches(r2.left + 36, r2.top + r2.height / 2, 74));
        }
      }, 420),
    );

    // Phase 3: 100% Regenerated!
    this.timers.push(
      window.setTimeout(() => {
        this.btn.classList.remove('is-stitching');
        this.hpNum.textContent = 'HP 100%';
        this.statusEl.textContent = `REVIVED ×${this.deaths} · IMMORTAL`;
        this.busy = false;
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          fx.playTick(0.95);
        }
        this.dispatchEvent(
          new CustomEvent('regenerate', {
            detail: { deaths: this.deaths, state: 'healed' },
            bubbles: true,
          }),
        );
      }, 920),
    );
  };
}

if (!customElements.get('op-avatar')) {
  customElements.define('op-avatar', OpAvatar);
}
