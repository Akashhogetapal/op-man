/**
 * Control #12 — <op-select>
 * Atomic Samurai — Katana Fan-Wheel Rank Selector.
 * Completely different from a standard vertical dropdown:
 *   - Resting: sleek slanted katana-sheath badge with a circular golden tsuba
 *     (sword-guard) button; hovering slides the blade slightly out of its scabbard.
 *   - Click: unsheathes with an Atomic Slash gleam and fans 4 razor-tipped
 *     manga rank blades (S / A / B / C) outward in an anime weapon-wheel arc!
 *   - Hover any blade: draws that blade further out along its angle with a glint.
 *   - Click a blade: slices it back into the sheath with a diagonal Canvas 2D
 *     katana cut + crimson shockwave ring + recoil kick, snapping the fan shut.
 *
 * Attributes:
 *   options       Comma-separated options (default: "S-CLASS,A-CLASS,B-CLASS,C-CLASS")
 *   value         Selected option value
 *   disabled      Boolean disabled state
 *
 * Events:
 *   change        CustomEvent<{ value: string; index: number }>
 */

import {
  atomicSlash,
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
      position: relative;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .wrap {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    /* Slanted Katana-Sheath Trigger Button */
    .sheath {
      position: relative;
      z-index: 5;
      appearance: none;
      display: inline-flex;
      align-items: center;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: pointer;
      outline: none;
      transform: skewX(-10deg);
    }

    .sheath:focus-visible .scabbard {
      outline: 3px solid #c92a2a;
      outline-offset: 5px;
    }

    /* Silver blade peeking from the left edge — slides out on hover ("unsheathe preview") */
    .blade-peek {
      width: 14px;
      height: 30px;
      margin-right: -8px;
      background: linear-gradient(180deg, #ffffff 0%, #e4e4e7 55%, #a1a1aa 100%);
      border: 2.5px solid #141416;
      border-right: 0;
      clip-path: polygon(100% 0, 100% 100%, 28% 100%, 0 50%, 28% 0);
      transform: translateX(8px);
      transition: transform 180ms cubic-bezier(0.22, 1.4, 0.36, 1), background-color 140ms ease;
      pointer-events: none;
    }

    .sheath:hover .blade-peek,
    .wrap.is-open .blade-peek {
      transform: translateX(-2px);
    }

    .scabbard {
      position: relative;
      display: inline-flex;
      align-items: center;
      height: 48px;
      background: #141416;
      color: #ffffff;
      border: 3px solid #141416;
      border-radius: 8px;
      box-shadow: 5px 5px 0 #facc15;
      overflow: hidden;
      transition:
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Resting visual hint: 3 subtle fanned silver blade tips peeking above the scabbard */
    .fan-peek {
      position: absolute;
      left: 50%;
      top: -12px;
      width: 112px;
      height: 20px;
      margin-left: -56px;
      pointer-events: none;
      z-index: 2;
      transition: opacity 140ms ease, transform 180ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    .sheath:hover ~ .fan-peek,
    .wrap:hover .fan-peek {
      transform: translateY(-4px) scale(1.06);
    }

    .wrap.is-open .fan-peek {
      opacity: 0;
      transform: translateY(-10px) scale(1.15);
    }

    .sheath:hover .scabbard {
      transform: translate3d(-1.5px, -2px, 0);
      box-shadow: 6px 6px 0 #c92a2a;
    }

    .wrap.is-open .scabbard {
      box-shadow: 5px 5px 0 #c92a2a;
      transform: translate3d(0, 1px, 0);
    }

    .sheath-body {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0 0.85rem 0 0.72rem;
      transform: skewX(10deg);
    }

    .rank-crest {
      width: 24px;
      height: 24px;
      border-radius: 5px;
      background: #c92a2a;
      color: #ffffff;
      border: 2px solid #facc15;
      display: grid;
      place-items: center;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.78rem;
      line-height: 1;
      flex-shrink: 0;
      transition: background-color 140ms ease, color 140ms ease;
    }

    .rank-label {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.78rem;
      letter-spacing: 0.08em;
      white-space: nowrap;
    }

    /* Golden Tsuba (sword-guard) circular trigger cap on the right */
    .tsuba {
      width: 38px;
      height: 100%;
      background: #facc15;
      border-left: 2.5px solid #141416;
      display: grid;
      place-items: center;
      transition: background-color 140ms ease;
    }

    .wrap.is-open .tsuba {
      background: #c92a2a;
    }

    .tsuba-icon {
      width: 16px;
      height: 16px;
      display: block;
      transform: skewX(10deg) rotate(0deg);
      transition: transform 220ms cubic-bezier(0.22, 1.4, 0.36, 1);
    }

    .wrap.is-open .tsuba-icon {
      transform: skewX(10deg) rotate(135deg);
    }

    .tsuba-icon path {
      fill: none;
      stroke: #141416;
      stroke-width: 2.6;
      stroke-linecap: round;
    }

    .wrap.is-open .tsuba-icon path {
      stroke: #ffffff;
    }

    /* Kick recoil when a rank blade slices back into the sheath */
    @keyframes sheath-kick {
      0%   { transform: skewX(-10deg) scale(1); }
      28%  { transform: skewX(-10deg) translateX(5px) scale(0.95, 1.06); }
      65%  { transform: skewX(-10deg) translateX(-2px) scale(1.04, 0.97); }
      100% { transform: skewX(-10deg) scale(1); }
    }

    .sheath.is-kicking {
      animation: sheath-kick 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Radial Anime Katana Fan-Wheel Stage (fans cleanly ABOVE the hilt!) */
    .fan {
      position: absolute;
      left: 50%;
      bottom: 50%;
      width: 0;
      height: 0;
      z-index: 30;
      pointer-events: none;
    }

    /* Subtle crimson manga speed-arc behind the fanned blades */
    .fan-arc {
      position: absolute;
      left: -124px;
      bottom: 26px;
      width: 248px;
      height: 108px;
      pointer-events: none;
      opacity: 0;
      transform: scale(0.65);
      transform-origin: center bottom;
      transition: opacity 150ms ease, transform 220ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    .wrap.is-open .fan-arc {
      opacity: 1;
      transform: scale(1);
    }

    /* Individual razor-tipped katana rank blade (46px tall for comfortable 44px+ touch targets) */
    .blade {
      position: absolute;
      left: -60px;
      bottom: 18px;
      width: 120px;
      height: 46px;
      padding: 0 18px 0 10px;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.35rem;
      background: #ffffff;
      color: #141416;
      border: 2.5px solid #141416;
      border-radius: 5px 14px 14px 5px;
      box-shadow: 3.5px 3.5px 0 #141416;
      cursor: pointer;
      outline: none;
      pointer-events: none;
      opacity: 0;
      transform-origin: center bottom;
      transform: translate3d(0, 12px, 0) rotate(0deg) scale(0.55);
      transition:
        transform 230ms cubic-bezier(0.22, 1.35, 0.36, 1),
        opacity 140ms ease,
        background-color 110ms ease,
        color 110ms ease,
        box-shadow 130ms ease;
      overflow: hidden;
    }

    /* Razor silver blade edge along the top rim */
    .blade::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, #141416 0%, #facc15 50%, #c92a2a 100%);
      opacity: 0.85;
    }

    /* Metallic shine glint across the blade on hover */
    .blade::after {
      content: "";
      position: absolute;
      top: -20%;
      left: -65%;
      width: 45%;
      height: 140%;
      background: linear-gradient(90deg, transparent, rgba(250, 204, 21, 0.65), rgba(255, 255, 255, 0.85), transparent);
      transform: skewX(-22deg);
      opacity: 0;
      pointer-events: none;
    }

    .wrap.is-open .blade {
      pointer-events: auto;
      opacity: 1;
      transform: translate3d(var(--bx, 0px), var(--by, -56px), 0) rotate(var(--ba, 0deg)) scale(1);
    }

    /* Hovering a fanned blade draws it outward along its radial angle! */
    .wrap.is-open .blade:hover,
    .wrap.is-open .blade.is-focused {
      background: #facc15;
      color: #141416;
      box-shadow: 5px 5px 0 #c92a2a;
      z-index: 5;
      transform: translate3d(var(--bx-h, 0px), var(--by-h, -68px), 0) rotate(var(--ba, 0deg)) scale(1.09);
    }

    .wrap.is-open .blade:hover::after,
    .wrap.is-open .blade.is-focused::after {
      animation: blade-glint 360ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes blade-glint {
      0%   { opacity: 0.95; transform: skewX(-22deg) translateX(0); }
      100% { opacity: 0;    transform: skewX(-22deg) translateX(340%); }
    }

    .wrap.is-open .blade[aria-selected="true"] {
      background: #141416;
      color: #ffffff;
      box-shadow: 4px 4px 0 #facc15;
    }

    .wrap.is-open .blade[aria-selected="true"]:hover,
    .wrap.is-open .blade[aria-selected="true"].is-focused {
      background: #c92a2a;
      color: #ffffff;
      box-shadow: 5px 5px 0 #141416;
    }

    .b-letter {
      width: 20px;
      height: 20px;
      border-radius: 4px;
      background: #141416;
      color: #facc15;
      display: grid;
      place-items: center;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.7rem;
      line-height: 1;
      flex-shrink: 0;
    }

    .blade[aria-selected="true"] .b-letter {
      background: #c92a2a;
      color: #ffffff;
    }

    .b-name {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.66rem;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    @media (max-width: 640px) {
      .fan-arc {
        left: -102px;
        width: 204px;
        height: 92px;
      }

      .blade {
        left: -52px;
        width: 104px;
        padding: 0 10px 0 8px;
      }

      /* Clean 2-tier staggered arc on phones so all 4 blades have zero overlap & stay inside card width */
      .wrap.is-open .blade:nth-of-type(1) {
        transform: translate3d(-74px, -54px, 0) rotate(-14deg) scale(0.95);
      }
      .wrap.is-open .blade:nth-of-type(2) {
        transform: translate3d(-58px, -110px, 0) rotate(-6deg) scale(0.95);
      }
      .wrap.is-open .blade:nth-of-type(3) {
        transform: translate3d(58px, -110px, 0) rotate(6deg) scale(0.95);
      }
      .wrap.is-open .blade:nth-of-type(4) {
        transform: translate3d(74px, -54px, 0) rotate(14deg) scale(0.95);
      }

      .wrap.is-open .blade:nth-of-type(1):hover,
      .wrap.is-open .blade:nth-of-type(1).is-focused {
        transform: translate3d(-78px, -60px, 0) rotate(-14deg) scale(1.02);
      }
      .wrap.is-open .blade:nth-of-type(2):hover,
      .wrap.is-open .blade:nth-of-type(2).is-focused {
        transform: translate3d(-60px, -116px, 0) rotate(-6deg) scale(1.02);
      }
      .wrap.is-open .blade:nth-of-type(3):hover,
      .wrap.is-open .blade:nth-of-type(3).is-focused {
        transform: translate3d(60px, -116px, 0) rotate(6deg) scale(1.02);
      }
      .wrap.is-open .blade:nth-of-type(4):hover,
      .wrap.is-open .blade:nth-of-type(4).is-focused {
        transform: translate3d(78px, -60px, 0) rotate(14deg) scale(1.02);
      }
    }
  </style>

  <div class="wrap">
    <!-- Resting 3-blade silver fan hint peeking above the scabbard -->
    <svg class="fan-peek" viewBox="0 0 112 22" aria-hidden="true">
      <path d="M 16 20 L 28 5 L 44 16 Z" fill="#f4f4f5" stroke="#141416" stroke-width="2" stroke-linejoin="round" />
      <path d="M 46 18 L 56 2 L 66 18 Z" fill="#facc15" stroke="#141416" stroke-width="2" stroke-linejoin="round" />
      <path d="M 68 16 L 84 5 L 96 20 Z" fill="#f4f4f5" stroke="#141416" stroke-width="2" stroke-linejoin="round" />
    </svg>

    <!-- Radial Katana Blade Fan (bursts upward on click!) -->
    <div class="fan" role="listbox" aria-label="Hero Association Ranks">
      <svg class="fan-arc" viewBox="0 0 248 108" aria-hidden="true">
        <path d="M 18 98 Q 124 -8 230 98" fill="none" stroke="#c92a2a" stroke-width="2.5" stroke-dasharray="6 5" opacity="0.55" />
        <path d="M 34 102 Q 124 10 214 102" fill="none" stroke="#141416" stroke-width="1.5" opacity="0.22" />
      </svg>
    </div>

    <!-- Slanted Katana Sheath Trigger -->
    <button
      class="sheath"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded="false"
      aria-label="Unsheathe Hero Rank Katana Selector"
    >
      <span class="blade-peek" aria-hidden="true"></span>
      <span class="scabbard">
        <span class="sheath-body">
          <span class="rank-crest">S</span>
          <span class="rank-label">S-CLASS</span>
        </span>
        <span class="tsuba" aria-hidden="true">
          <svg class="tsuba-icon" viewBox="0 0 20 20">
            <path d="M10 3 L10 17 M3 10 L17 10" />
          </svg>
        </span>
      </span>
    </button>
  </div>
`;

const RANK_COLOR: Record<string, string> = {
  'S-CLASS': '#c92a2a',
  'A-CLASS': '#d97706',
  'B-CLASS': '#10b981',
  'C-CLASS': '#52525b',
};

// Precomputed fan-wheel coordinates for 4 sweeping katana blades above the hilt
const FAN_SLOTS = [
  { x: -116, y: -44, hx: -130, hy: -54, deg: -24 },
  { x: -42,  y: -78, hx: -46,  hy: -92, deg: -8  },
  { x: 42,   y: -78, hx: 46,   hy: -92, deg: 8   },
  { x: 116,  y: -44, hx: 130,  hy: -54, deg: 24  },
];

export class OpSelect extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['options', 'value', 'disabled'];
  }

  private wrap: HTMLDivElement;
  private sheath: HTMLButtonElement;
  private rankCrest: HTMLSpanElement;
  private rankLabel: HTMLSpanElement;
  private fan: HTMLDivElement;

  private items: string[] = [];
  private selectedIndex = 0;
  private focusIndex = 0;
  private open = false;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.wrap = root.querySelector('.wrap')!;
    this.sheath = root.querySelector('.sheath')!;
    this.rankCrest = root.querySelector('.rank-crest')!;
    this.rankLabel = root.querySelector('.rank-label')!;
    this.fan = root.querySelector('.fan')!;
  }

  connectedCallback(): void {
    this.rebuildBlades();
    this.sheath.addEventListener('click', this.onTriggerClick);
    this.sheath.addEventListener('mouseenter', this.onTriggerEnter);
    this.sheath.addEventListener('keydown', this.onKeyDown);
    document.addEventListener('pointerdown', this.onOutsideDown);
  }

  disconnectedCallback(): void {
    this.sheath.removeEventListener('click', this.onTriggerClick);
    this.sheath.removeEventListener('mouseenter', this.onTriggerEnter);
    this.sheath.removeEventListener('keydown', this.onKeyDown);
    document.removeEventListener('pointerdown', this.onOutsideDown);
  }

  attributeChangedCallback(name: string): void {
    if (name === 'options') this.rebuildBlades();
    if (name === 'value') this.syncValueFromAttr();
    if (name === 'disabled') this.sheath.disabled = this.hasAttribute('disabled');
  }

  get value(): string {
    return this.items[this.selectedIndex] || '';
  }

  set value(val: string) {
    const idx = this.items.indexOf(val);
    if (idx >= 0) {
      this.selectedIndex = idx;
      this.syncUI();
    }
  }

  private rebuildBlades(): void {
    const raw = this.getAttribute('options') || 'S-CLASS,A-CLASS,B-CLASS,C-CLASS';
    this.items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 4);
    if (this.items.length === 0) this.items = ['S-CLASS', 'A-CLASS', 'B-CLASS', 'C-CLASS'];

    // Preserve the decorative .fan-arc SVG, clear previous blade buttons
    this.fan.querySelectorAll('.blade').forEach((n) => n.remove());

    this.items.forEach((label, idx) => {
      const slot = FAN_SLOTS[idx] || FAN_SLOTS[0];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'blade';
      btn.setAttribute('role', 'option');
      btn.style.setProperty('--bx', `${slot.x}px`);
      btn.style.setProperty('--by', `${slot.y}px`);
      btn.style.setProperty('--bx-h', `${slot.hx}px`);
      btn.style.setProperty('--by-h', `${slot.hy}px`);
      btn.style.setProperty('--ba', `${slot.deg}deg`);
      btn.style.transitionDelay = `${idx * 28}ms`;

      const initial = label.charAt(0).toUpperCase();
      btn.innerHTML = `
        <span class="b-letter">${initial}</span>
        <span class="b-name">${label}</span>
      `;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectOption(idx, btn);
      });

      btn.addEventListener('mouseenter', () => {
        this.focusIndex = idx;
        this.syncFocus();
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          fx.playTick(0.45 + idx * 0.14);
          const r = btn.getBoundingClientRect();
          fx.addMany(hoverTicks(r.left + r.width / 2, r.top + 4, { count: 2, radius: 9, color: '#c92a2a' }));
        }
      });

      this.fan.appendChild(btn);
    });

    this.syncValueFromAttr();
    this.syncUI();
  }

  private syncValueFromAttr(): void {
    const attrVal = this.getAttribute('value');
    if (attrVal) {
      const idx = this.items.indexOf(attrVal);
      if (idx >= 0) this.selectedIndex = idx;
    }
    this.syncUI();
  }

  private syncUI(): void {
    const current = this.items[this.selectedIndex] || this.items[0] || 'S-CLASS';
    this.rankLabel.textContent = current;
    this.rankCrest.textContent = current.charAt(0).toUpperCase();
    this.rankCrest.style.backgroundColor = RANK_COLOR[current.toUpperCase()] || '#c92a2a';

    const blades = this.fan.querySelectorAll<HTMLButtonElement>('.blade');
    blades.forEach((b, idx) => {
      b.setAttribute('aria-selected', String(idx === this.selectedIndex));
    });
  }

  private syncFocus(): void {
    const blades = this.fan.querySelectorAll<HTMLButtonElement>('.blade');
    blades.forEach((b, idx) => {
      b.classList.toggle('is-focused', idx === this.focusIndex);
    });
  }

  private setOpen(next: boolean, withFx = true): void {
    if (this.open === next) return;
    this.open = next;
    this.wrap.classList.toggle('is-open', next);
    this.sheath.setAttribute('aria-expanded', String(next));

    if (next) {
      this.focusIndex = this.selectedIndex;
      this.syncFocus();

      if (withFx && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        fx.playTick(0.85);
        const rect = this.sheath.getBoundingClientRect();
        fx.addMany(atomicSlash(rect.left + rect.width / 2, rect.top - 10, rect.width * 1.05));
      }
    }
  }

  private selectOption(idx: number, el?: HTMLElement): void {
    this.selectedIndex = idx;
    const val = this.items[idx];
    this.syncUI();
    this.setOpen(false, false);

    this.dispatchEvent(new CustomEvent('change', { detail: { value: val, index: idx }, bubbles: true }));

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playPunch();
      this.sheath.classList.remove('is-kicking');
      void this.sheath.offsetWidth;
      this.sheath.classList.add('is-kicking');

      const rect = (el || this.sheath).getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      fx.add(
        diagonalSlash(cx, cy, {
          length: 140,
          angle: -0.32,
          duration: 0.22,
          color: '#141416',
          coreColor: '#facc15',
        }),
      );
      fx.add(shockwaveRing(cx, cy, { startRadius: 8, endRadius: 50, duration: 0.22, color: '#c92a2a', lineWidth: 2.5 }));
      fx.addMany(speedLines(cx, cy, { count: 6, minDist: 16, maxDist: 56, duration: 0.18 }));
    }
  }

  private onTriggerEnter = (): void => {
    if (this.open || this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.sheath.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.left + 4, rect.top + rect.height / 2, { count: 3, radius: 12, color: '#141416' }));
  };

  private onTriggerClick = (): void => {
    if (this.hasAttribute('disabled')) return;
    this.setOpen(!this.open, true);
  };

  private onOutsideDown = (e: PointerEvent): void => {
    if (!this.open) return;
    if (!e.composedPath().includes(this)) {
      this.setOpen(false, false);
    }
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.hasAttribute('disabled')) return;
    if (e.key === 'Escape' && this.open) {
      e.preventDefault();
      this.setOpen(false, false);
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (!this.open) {
        this.setOpen(true, true);
      } else {
        this.focusIndex = (this.focusIndex + 1) % this.items.length;
        this.syncFocus();
      }
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!this.open) {
        this.setOpen(true, true);
      } else {
        this.focusIndex = (this.focusIndex - 1 + this.items.length) % this.items.length;
        this.syncFocus();
      }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && this.open) {
      e.preventDefault();
      this.selectOption(this.focusIndex);
    }
  };
}

if (!customElements.get('op-select')) {
  customElements.define('op-select', OpSelect);
}
