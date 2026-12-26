/**
 * Control #5 — <op-tabs>
 * Sonic Afterimage Teleport Tabs + Moving Uppercut Fist.
 * Keeps the mechanical key-deck, superspeed ghost-vibration hover, procedural
 * Canvas 2D afterimage ghost chain + crackling lightning dash arc, and neighbor
 * air-pressure knockback — plus an upward-aimed red hero fist sitting right
 * below the active tab that dashes over and uppercuts the new tab upward!
 *
 * Attributes:
 *   tabs          Comma-separated tab labels (default: "NORMAL,SERIOUS,MAX")
 *   active        Active 0-based tab index (default: 0)
 *   disabled      Boolean disabled state
 *
 * Events:
 *   change        CustomEvent<{ index: number; label: string }>
 */

import {
  afterimageDash,
  crackBolts,
  fx,
  hoverTicks,
  uppercutBurst,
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

    .wrapper {
      position: relative;
      display: inline-flex;
      flex-direction: column;
      align-items: stretch;
    }

    /* Clean white manga mechanical dock housing the 3 slanted keys */
    .dock {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 9px 12px 11px;
      background: #ffffff;
      border: 2.5px solid #141416;
      border-radius: 9px;
      box-shadow: 4px 4px 0 #141416;
      transition: box-shadow 150ms cubic-bezier(0.22, 1, 0.36, 1);
      z-index: 2;
    }

    .dock:hover {
      box-shadow: 5.5px 5.5px 0 #facc15;
    }

    .slot {
      position: relative;
      display: inline-flex;
      will-change: transform;
      transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .socket {
      position: absolute;
      inset: 3px -1px -3px 1px;
      border-radius: 5px;
      background: #141416;
      transform: skewX(-12deg);
      transition: background-color 140ms ease;
      pointer-events: none;
    }

    .slot.is-active .socket {
      background: #facc15;
      box-shadow: inset 0 0 0 2px #141416;
    }

    /* Superspeed "Serious Sideways Jumps" afterimage ghost on hover */
    .ghost-hover {
      position: absolute;
      inset: 0;
      border-radius: 6px;
      border: 2px solid #141416;
      background: #facc15;
      transform: skewX(-12deg);
      opacity: 0;
      pointer-events: none;
      z-index: 1;
    }

    .slot:not(.is-active):hover .ghost-hover {
      animation: sideways-shimmer 150ms steps(2) infinite;
    }

    @keyframes sideways-shimmer {
      0%   { opacity: 0.55; transform: skewX(-12deg) translate3d(-5px, -3px, 0); }
      50%  { opacity: 0.55; transform: skewX(-12deg) translate3d(5px, -3px, 0); }
      100% { opacity: 0.55; transform: skewX(-12deg) translate3d(-5px, -3px, 0); }
    }

    /* Individual slanted comic keycap */
    .tab {
      position: relative;
      z-index: 2;
      appearance: none;
      border: 2.5px solid #141416;
      border-radius: 6px;
      background: #ffffff;
      color: #141416;
      padding: 0.5rem 0.92rem;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.7rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      line-height: 1;
      cursor: pointer;
      outline: none;
      white-space: nowrap;
      overflow: hidden;
      transform: skewX(-12deg) translate3d(0, 0, 0);
      transition:
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 90ms ease,
        color 90ms ease;
    }

    .tab-label {
      display: inline-block;
      transform: skewX(12deg);
      position: relative;
      z-index: 2;
    }

    .tab:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 3px;
    }

    .tab[aria-selected="false"]:hover {
      transform: skewX(-12deg) translate3d(-1.5px, -3.5px, 0);
    }

    /* Active key popped above its hero-yellow socket */
    .tab[aria-selected="true"] {
      background: #c92a2a;
      color: #ffffff;
      transform: skewX(-12deg) translate3d(-2px, -5px, 0);
    }

    /* Arrival squash-and-stretch slam */
    @keyframes arrive-slam {
      0%   { transform: skewX(-12deg) translate3d(0, 1px, 0) scale(0.82, 1.2); }
      38%  { transform: skewX(-12deg) translate3d(-3px, -9px, 0) scale(1.12, 0.9); }
      72%  { transform: skewX(-12deg) translate3d(-1.5px, -4px, 0) scale(0.97, 1.03); }
      100% { transform: skewX(-12deg) translate3d(-2px, -5px, 0) scale(1, 1); }
    }

    .tab.is-arriving {
      animation: arrive-slam 250ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    /* Air-pressure knockback animations for neighboring slots */
    @keyframes knock-left {
      0%   { transform: translate3d(0, 0, 0); }
      28%  { transform: translate3d(-7px, 1px, 0) rotate(-3deg); }
      68%  { transform: translate3d(2px, 0, 0) rotate(0.6deg); }
      100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    }

    @keyframes knock-right {
      0%   { transform: translate3d(0, 0, 0); }
      28%  { transform: translate3d(7px, 1px, 0) rotate(3deg); }
      68%  { transform: translate3d(-2px, 0, 0) rotate(-0.6deg); }
      100% { transform: translate3d(0, 0, 0) rotate(0deg); }
    }

    .slot.knock-left {
      animation: knock-left 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .slot.knock-right {
      animation: knock-right 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Moving red hero fist lane sitting right below the dock */
    .fist-lane {
      position: relative;
      height: 36px;
      margin-top: 8px;
      pointer-events: none;
      z-index: 3;
    }

    .fist-mover {
      position: absolute;
      top: 2px;
      left: 0;
      width: 34px;
      height: 34px;
      will-change: transform;
      transition: transform 210ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .fist-body {
      width: 34px;
      height: 34px;
      display: block;
      transform-origin: center bottom;
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .fist-body.lean-right {
      transform: rotate(12deg) translateY(-1px);
    }

    .fist-body.lean-left {
      transform: rotate(-12deg) translateY(-1px);
    }

    /* Uppercut punch-up animation right into the bottom of the selected tab! */
    @keyframes fist-uppercut {
      0%   { transform: translateY(3px) scale(1.08, 0.88); }
      32%  { transform: translateY(-12px) scale(0.86, 1.22); }
      64%  { transform: translateY(2px) scale(1.06, 0.94); }
      100% { transform: translateY(0) scale(1, 1); }
    }

    .fist-body.is-punching {
      animation: fist-uppercut 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .fist-svg {
      width: 34px;
      height: 34px;
      display: block;
      filter: drop-shadow(2px 2px 0 #facc15);
    }
  </style>

  <div class="wrapper">
    <div class="dock" role="tablist"></div>

    <!-- Upward-aimed red hero fist that dashes under & uppercuts the active tab -->
    <div class="fist-lane" aria-hidden="true">
      <div class="fist-mover">
        <span class="fist-body">
          <svg class="fist-svg" viewBox="0 0 48 48">
            <!-- Rotated -90deg so the clenched red glove punches straight UP! -->
            <g transform="rotate(-90 24 24)">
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
            </g>
          </svg>
        </span>
      </div>
    </div>
  </div>
`;

export class OpTabs extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['tabs', 'active', 'disabled'];
  }

  private dock: HTMLDivElement;
  private fistMover: HTMLDivElement;
  private fistBody: HTMLSpanElement;
  private slots: HTMLDivElement[] = [];
  private buttons: HTMLButtonElement[] = [];
  private resizeObs: ResizeObserver;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.dock = root.querySelector('.dock')!;
    this.fistMover = root.querySelector('.fist-mover')!;
    this.fistBody = root.querySelector('.fist-body')!;
    this.resizeObs = new ResizeObserver(() => this.positionFist(true));
  }

  connectedCallback(): void {
    this.renderTabs();
    this.dock.addEventListener('keydown', this.onKeyDown);
    this.dock.addEventListener('mouseleave', this.onDockLeave);
    this.resizeObs.observe(this.dock);
  }

  disconnectedCallback(): void {
    this.dock.removeEventListener('keydown', this.onKeyDown);
    this.dock.removeEventListener('mouseleave', this.onDockLeave);
    this.resizeObs.disconnect();
  }

  attributeChangedCallback(name: string): void {
    if (name === 'tabs') {
      this.renderTabs();
    } else if (name === 'active') {
      this.syncSelected(false);
    }
  }

  get tabLabels(): string[] {
    const raw = this.getAttribute('tabs') || 'NORMAL,SERIOUS,MAX';
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  get active(): number {
    const labels = this.tabLabels;
    const raw = Number(this.getAttribute('active') ?? 0);
    if (!Number.isFinite(raw)) return 0;
    return Math.min(Math.max(0, Math.round(raw)), Math.max(0, labels.length - 1));
  }

  set active(index: number) {
    this.setAttribute('active', String(index));
  }

  private renderTabs(): void {
    this.slots.forEach((s) => s.remove());
    this.slots = [];
    this.buttons = [];

    const labels = this.tabLabels;
    labels.forEach((label, idx) => {
      const slot = document.createElement('div');
      slot.className = 'slot';

      const socket = document.createElement('span');
      socket.className = 'socket';
      socket.setAttribute('aria-hidden', 'true');

      const ghost = document.createElement('span');
      ghost.className = 'ghost-hover';
      ghost.setAttribute('aria-hidden', 'true');

      const btn = document.createElement('button');
      btn.className = 'tab';
      btn.type = 'button';
      btn.setAttribute('role', 'tab');

      const span = document.createElement('span');
      span.className = 'tab-label';
      span.textContent = label;
      btn.appendChild(span);

      btn.addEventListener('click', () => this.selectTab(idx));
      btn.addEventListener('mouseenter', () => this.onTabEnter(btn, idx));

      slot.appendChild(socket);
      slot.appendChild(ghost);
      slot.appendChild(btn);
      this.dock.appendChild(slot);
      this.slots.push(slot);
      this.buttons.push(btn);
    });

    this.syncSelected(true);
    requestAnimationFrame(() => this.positionFist(true));
  }

  private syncSelected(instant: boolean): void {
    const current = this.active;
    this.buttons.forEach((btn, idx) => {
      const selected = idx === current;
      btn.setAttribute('aria-selected', String(selected));
      btn.tabIndex = selected ? 0 : -1;
      if (!selected) btn.classList.remove('is-arriving');
      this.slots[idx]?.classList.toggle('is-active', selected);
    });
    this.positionFist(instant);
  }

  private positionFist(instant: boolean): void {
    const slot = this.slots[this.active];
    if (!slot) return;
    const centerX = slot.offsetLeft + slot.offsetWidth / 2 - 17;

    if (instant) {
      const prev = this.fistMover.style.transition;
      this.fistMover.style.transition = 'none';
      this.fistMover.style.transform = `translate3d(${centerX.toFixed(1)}px, 0, 0)`;
      void this.fistMover.offsetWidth;
      this.fistMover.style.transition = prev;
      return;
    }

    this.fistMover.style.transform = `translate3d(${centerX.toFixed(1)}px, 0, 0)`;
  }

  private selectTab(nextIdx: number): void {
    const prevIdx = this.active;
    if (this.hasAttribute('disabled') || nextIdx === prevIdx) return;

    const prevBtn = this.buttons[prevIdx];
    const nextBtn = this.buttons[nextIdx];
    const fromRect = prevBtn?.getBoundingClientRect();
    const toRect = nextBtn?.getBoundingClientRect();

    this.fistBody.classList.remove('lean-left', 'lean-right');
    this.active = nextIdx;
    this.syncSelected(false);
    const label = this.tabLabels[nextIdx] || '';
    this.dispatchEvent(new CustomEvent('change', { detail: { index: nextIdx, label }, bubbles: true }));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ratio = this.buttons.length > 1 ? nextIdx / (this.buttons.length - 1) : 1;
    if (nextIdx === this.buttons.length - 1) {
      fx.playPunch();
    } else {
      fx.playTick(0.3 + ratio * 0.65);
    }

    // 1. Uppercut punch-up on the moving red hero fist!
    this.fistBody.classList.remove('is-punching');
    void this.fistBody.offsetWidth;
    this.fistBody.classList.add('is-punching');

    // 2. Procedural Canvas 2D afterimage ghost chain + crackling lightning dash arc
    if (fromRect && toRect) {
      fx.addMany(
        afterimageDash(
          {
            x: fromRect.left + fromRect.width / 2,
            y: fromRect.top + fromRect.height / 2,
            w: fromRect.width,
            h: fromRect.height,
          },
          {
            x: toRect.left + toRect.width / 2,
            y: toRect.top + toRect.height / 2,
            w: toRect.width,
            h: toRect.height,
          },
          { ghosts: Math.abs(nextIdx - prevIdx) > 1 ? 5 : 3, duration: 0.24 },
        ),
      );
    }

    // 3. Arrival squash-and-stretch slam on target tab
    if (nextBtn) {
      nextBtn.classList.remove('is-arriving');
      void nextBtn.offsetWidth;
      nextBtn.classList.add('is-arriving');
    }

    // 4. Air-pressure knockback recoil on neighboring tabs
    this.slots.forEach((slot, idx) => {
      if (idx === nextIdx) return;
      const cls = idx < nextIdx ? 'knock-left' : 'knock-right';
      slot.classList.remove('knock-left', 'knock-right');
      void slot.offsetWidth;
      slot.classList.add(cls);
    });

    // 5. Perspective uppercut shockwave oval + upward punch-wind streaks right where the fist hits!
    if (toRect) {
      const dockRect = this.dock.getBoundingClientRect();
      const strikeX = toRect.left + toRect.width / 2;
      const strikeY = dockRect.bottom - 1;
      fx.addMany(uppercutBurst(strikeX, strikeY));
      fx.addMany(crackBolts(strikeX, strikeY, { count: 3, length: 22, duration: 0.16, color: '#141416' }));
    }
  }

  private onTabEnter(btn: HTMLButtonElement, idx: number): void {
    if (this.hasAttribute('disabled')) return;
    this.fistBody.classList.remove('lean-left', 'lean-right');
    if (idx > this.active) this.fistBody.classList.add('lean-right');
    else if (idx < this.active) this.fistBody.classList.add('lean-left');

    if (idx === this.active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = btn.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.left + rect.width / 2, rect.top + 2, { count: 3, radius: 10, color: '#141416' }));
  }

  private onDockLeave = (): void => {
    this.fistBody.classList.remove('lean-left', 'lean-right');
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.hasAttribute('disabled')) return;
    const total = this.buttons.length;
    if (total === 0) return;

    let next = this.active;
    if (e.key === 'ArrowRight') next = (this.active + 1) % total;
    else if (e.key === 'ArrowLeft') next = (this.active - 1 + total) % total;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = total - 1;
    else return;

    e.preventDefault();
    this.selectTab(next);
    this.buttons[next]?.focus();
  };
}

if (!customElements.get('op-tabs')) {
  customElements.define('op-tabs', OpTabs);
}
