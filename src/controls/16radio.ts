/**
 * Control #16 — <op-radio>
 * Drive Knight (S-Class Rank 9) — "Black Box Tactical Transformation" Radio Matrix.
 * Switching Shogi tactical forms (SILVER, GOLD, CHARIOT, BISHOP) morphs the
 * obsidian cyber-core SVG emblem and locks a crimson laser reticle onto the form.
 *
 * Attributes:
 *   value         Selected tactical form ("SILVER" | "GOLD" | "CHARIOT" | "BISHOP")
 *
 * Events:
 *   change        CustomEvent<{ value: string; index: number }>
 */

import { fx, hoverTicks, tacticalLaserLock } from '../core/fx';

interface TacticalForm {
  id: string;
  accent: string;
  role: string;
  path: string;
}

const FORMS: TacticalForm[] = [
  {
    id: 'SILVER',
    accent: '#e4e4e7',
    role: 'BLADE ASSAULT',
    path: 'M32 6 L44 26 L58 18 L46 40 L32 58 L18 40 L6 18 L20 26 Z',
  },
  {
    id: 'GOLD',
    accent: '#facc15',
    role: 'THERMAL AEGIS',
    path: 'M32 6 L54 16 L54 38 L32 58 L10 38 L10 16 Z',
  },
  {
    id: 'CHARIOT',
    accent: '#c92a2a',
    role: 'HIGH-SPEED INTERCEPT',
    path: 'M12 22 L32 10 L52 22 L58 36 L48 50 L16 50 L6 36 Z',
  },
  {
    id: 'BISHOP',
    accent: '#10b981',
    role: 'HEAVY TITAN ARMOR',
    path: 'M24 8 L40 8 L56 24 L50 54 L14 54 L8 24 Z',
  },
];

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
      max-width: 248px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .box {
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      width: 100%;
    }

    /* Drive Knight Obsidian Black-Box Visor Core */
    .visor {
      position: relative;
      display: flex;
      align-items: center;
      gap: 0.68rem;
      padding: 0.55rem 0.72rem;
      border: 2.5px solid #141416;
      border-radius: 7px;
      background: #141416;
      color: #ffffff;
      box-shadow: 4px 4px 0 #c92a2a;
      overflow: hidden;
    }

    .scanline {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent 0%, rgba(250, 204, 21, 0.35) 50%, transparent 100%);
      transform: translateX(-110%);
      pointer-events: none;
    }

    .visor.is-scanning .scanline {
      animation: visor-scan 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes visor-scan {
      from { transform: translateX(-110%); }
      to   { transform: translateX(110%); }
    }

    .emblem {
      width: 44px;
      height: 44px;
      flex-shrink: 0;
      display: block;
    }

    .emblem-shape {
      transition: d 200ms ease, fill 160ms ease, transform 220ms cubic-bezier(0.22, 1.4, 0.36, 1);
      transform-origin: 32px 32px;
    }

    .visor.is-scanning .emblem-shape {
      transform: rotate(90deg) scale(0.86);
    }

    .meta {
      display: flex;
      flex-direction: column;
      gap: 0.12rem;
      min-width: 0;
    }

    .kicker {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.64rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      color: #facc15;
    }

    .form-name {
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.88rem;
      letter-spacing: 0.05em;
      color: #ffffff;
    }

    .form-role {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.66rem;
      color: #d4d4d8;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* 2x2 Tactical Form Matrix (44px+ accessible radio buttons) */
    .matrix {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.42rem;
    }

    .cell {
      appearance: none;
      min-height: 44px;
      padding: 0.35rem 0.45rem;
      border: 2.2px solid #141416;
      border-radius: 6px;
      background: #ffffff;
      color: #141416;
      box-shadow: 2.5px 2.5px 0 #141416;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.7rem;
      letter-spacing: 0.06em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.32rem;
      cursor: pointer;
      outline: none;
      transition:
        transform 120ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 120ms ease,
        color 120ms ease,
        box-shadow 120ms ease;
    }

    .cell:hover {
      background: #fef08a;
      transform: translate(-1px, -1px);
    }

    .cell:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 2px;
    }

    .cell[aria-checked="true"] {
      background: #141416;
      color: #facc15;
      box-shadow: 3px 3px 0 #c92a2a;
    }

    .dot {
      width: 7px;
      height: 7px;
      transform: rotate(45deg);
      background: #d4d4d8;
      border: 1.4px solid #141416;
      flex-shrink: 0;
    }

    .cell[aria-checked="true"] .dot {
      background: #c92a2a;
      border-color: #facc15;
    }
  </style>

  <div class="box">
    <div class="visor">
      <span class="scanline" aria-hidden="true"></span>
      <svg class="emblem" viewBox="0 0 64 64" aria-hidden="true">
        <polygon class="emblem-outer" points="32,3 59,18 59,46 32,61 5,46 5,18" fill="#27272a" stroke="#52525b" stroke-width="2.5"/>
        <path class="emblem-shape" d="M32 6 L54 16 L54 38 L32 58 L10 38 L10 16 Z" fill="#facc15" stroke="#141416" stroke-width="2.5"/>
        <!-- Drive Knight single crimson cyber-eye -->
        <polygon points="20,31 32,26 44,31 32,36" fill="#141416"/>
        <circle cx="32" cy="31" r="3.6" fill="#c92a2a"/>
      </svg>
      <div class="meta">
        <span class="kicker">BLACK BOX // FORM</span>
        <span class="form-name">GOLD</span>
        <span class="form-role">THERMAL AEGIS</span>
      </div>
    </div>

    <div class="matrix" role="radiogroup" aria-label="Tactical Transformation Forms"></div>
  </div>
`;

export class OpRadio extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['value'];
  }

  private visor: HTMLDivElement;
  private shapeEl: SVGPathElement;
  private nameEl: HTMLSpanElement;
  private roleEl: HTMLSpanElement;
  private matrix: HTMLDivElement;
  private selectedIdx = 1; // GOLD default

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.visor = root.querySelector('.visor')!;
    this.shapeEl = root.querySelector('.emblem-shape')!;
    this.nameEl = root.querySelector('.form-name')!;
    this.roleEl = root.querySelector('.form-role')!;
    this.matrix = root.querySelector('.matrix')!;
  }

  connectedCallback(): void {
    const attr = this.getAttribute('value')?.toUpperCase();
    if (attr) {
      const idx = FORMS.findIndex((f) => f.id === attr);
      if (idx >= 0) this.selectedIdx = idx;
    }
    this.buildCells();
    this.syncUI();
  }

  attributeChangedCallback(name: string, _oldV: string | null, newV: string | null): void {
    if (name === 'value' && newV && this.isConnected) {
      const idx = FORMS.findIndex((f) => f.id === newV.toUpperCase());
      if (idx >= 0 && idx !== this.selectedIdx) {
        this.selectedIdx = idx;
        this.syncUI();
      }
    }
  }

  public replay(): void {
    this.select((this.selectedIdx + 1) % FORMS.length);
  }

  private buildCells(): void {
    this.matrix.innerHTML = '';
    FORMS.forEach((f, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cell';
      btn.setAttribute('role', 'radio');
      btn.innerHTML = `<span class="dot" aria-hidden="true"></span><span>${f.id}</span>`;
      btn.addEventListener('click', () => this.select(idx));
      btn.addEventListener('mouseenter', () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = btn.getBoundingClientRect();
        fx.addMany(hoverTicks(r.left + r.width / 2, r.top + 3, { count: 2, radius: 8, color: '#141416' }));
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = (idx + 1) % FORMS.length;
          this.select(next);
          (this.matrix.children[next] as HTMLButtonElement | undefined)?.focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = (idx - 1 + FORMS.length) % FORMS.length;
          this.select(prev);
          (this.matrix.children[prev] as HTMLButtonElement | undefined)?.focus();
        }
      });
      this.matrix.appendChild(btn);
    });
  }

  private select(idx: number): void {
    this.selectedIdx = idx;
    this.syncUI();
    const f = FORMS[idx];
    this.dispatchEvent(
      new CustomEvent('change', {
        detail: { value: f.id, index: idx },
        bubbles: true,
      }),
    );

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    fx.playMechaLock(0.85 + idx * 0.12);
    this.visor.classList.remove('is-scanning');
    void this.visor.offsetWidth;
    this.visor.classList.add('is-scanning');

    const rect = this.visor.getBoundingClientRect();
    fx.addMany(tacticalLaserLock(rect.left + 32, rect.top + rect.height / 2, f.accent));
  }

  private syncUI(): void {
    const f = FORMS[this.selectedIdx] || FORMS[0];
    this.shapeEl.setAttribute('d', f.path);
    this.shapeEl.setAttribute('fill', f.accent);
    this.nameEl.textContent = f.id;
    this.roleEl.textContent = f.role;

    const cells = this.matrix.querySelectorAll<HTMLButtonElement>('.cell');
    cells.forEach((c, idx) => {
      const checked = idx === this.selectedIdx;
      c.setAttribute('aria-checked', String(checked));
      c.tabIndex = checked ? 0 : -1;
    });
  }
}

if (!customElements.get('op-radio')) {
  customElements.define('op-radio', OpRadio);
}
