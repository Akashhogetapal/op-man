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

    /* 3D Z-axis punch overlay — flies straight from camera into the exact cursor (x, y), slams, then hides */
    .fist-3d {
      position: fixed;
      left: 0;
      top: 0;
      width: 52px;
      height: 52px;
      margin-left: -26px;
      margin-top: -26px;
      pointer-events: none;
      z-index: 2147483001;
      opacity: 0;
      transform: scale(2.4);
      will-change: transform, opacity, filter;
    }

    /* Fly from viewer (huge, soft) -> SLAM sharp onto cursor -> vanish cleanly */
    @keyframes fist-punch-3d {
      0% {
        opacity: 0;
        transform: scale(2.5) rotate(-10deg);
        filter: blur(2.5px) drop-shadow(0 12px 10px rgba(20, 20, 22, 0.25));
      }
      18% {
        opacity: 0.95;
        transform: scale(1.55) rotate(-5deg);
        filter: blur(1px) drop-shadow(0 6px 6px rgba(20, 20, 22, 0.22));
      }
      38% {
        opacity: 1;
        transform: scale(0.84) rotate(2deg);
        filter: blur(0px) drop-shadow(2px 2px 0 #facc15);
      }
      56% {
        opacity: 1;
        transform: scale(0.96) rotate(0deg);
        filter: blur(0px) drop-shadow(2px 2px 0 #facc15);
      }
      100% {
        opacity: 0;
        transform: scale(0.62) rotate(4deg);
        filter: blur(0px) drop-shadow(0 0 0 transparent);
      }
    }

    .fist-3d.is-punching {
      animation: fist-punch-3d 330ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .fist-svg {
      width: 52px;
      height: 52px;
      display: block;
    }
  </style>

  <div class="wrapper">
    <div class="dock" role="tablist"></div>

    <!-- Front-facing 3D clenched red hero fist (knuckles straight into the screen!) -->
    <div class="fist-3d" aria-hidden="true">
      <svg class="fist-svg" viewBox="0 0 56 56">
        <!-- Main clenched knuckles mass facing straight into screen -->
        <rect x="7" y="12" width="42" height="32" rx="12" fill="#c92a2a" stroke="#141416" stroke-width="3.2" />
        <!-- Lower palm depth shade -->
        <path d="M10 34 Q28 42 46 34 L46 36 Q45 42 36 42 L20 42 Q11 42 10 36 Z" fill="#8c1d22" />
        <!-- 4 individual finger knuckles across top -->
        <path d="M18 13 L18 25" stroke="#141416" stroke-width="2.6" stroke-linecap="round" />
        <path d="M28 12 L28 25" stroke="#141416" stroke-width="2.6" stroke-linecap="round" />
        <path d="M38 13 L38 25" stroke="#141416" stroke-width="2.6" stroke-linecap="round" />
        <!-- Knuckle crease line -->
        <path d="M11 26 Q28 29 45 26" fill="none" stroke="#141416" stroke-width="2.6" stroke-linecap="round" />
        <!-- Tucked thumb across bottom-left -->
        <path
          d="M11 29 Q17 24 27 28 Q31 30 29 36 Q21 40 12 36 Z"
          fill="#c92a2a"
          stroke="#141416"
          stroke-width="2.6"
          stroke-linejoin="round"
        />
        <!-- Crisp comic knuckle gleam highlights -->
        <path d="M12 16 Q15 15 16 16" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
        <path d="M21 15 Q24 14 26 15" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
        <path d="M31 15 Q34 14 36 15" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
        <!-- Subtle hero-yellow cuff rim peeking at wrist bottom -->
        <rect x="17" y="42" width="22" height="5" rx="2" fill="#facc15" stroke="#141416" stroke-width="2.2" />
      </svg>
    </div>
  </div>
`;

export class OpTabs extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['tabs', 'active', 'disabled'];
  }

  private dock: HTMLDivElement;
  private fist3d: HTMLDivElement;
  private slots: HTMLDivElement[] = [];
  private buttons: HTMLButtonElement[] = [];

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.dock = root.querySelector('.dock')!;
    this.fist3d = root.querySelector('.fist-3d')!;
  }

  connectedCallback(): void {
    this.renderTabs();
    this.dock.addEventListener('keydown', this.onKeyDown);
  }

  disconnectedCallback(): void {
    this.dock.removeEventListener('keydown', this.onKeyDown);
  }

  attributeChangedCallback(name: string): void {
    if (name === 'tabs') {
      this.renderTabs();
    } else if (name === 'active') {
      this.syncSelected();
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

      btn.addEventListener('click', (e) => this.selectTab(idx, e));
      btn.addEventListener('mouseenter', () => this.onTabEnter(btn, idx));

      slot.appendChild(socket);
      slot.appendChild(ghost);
      slot.appendChild(btn);
      this.dock.appendChild(slot);
      this.slots.push(slot);
      this.buttons.push(btn);
    });

    this.syncSelected();
  }

  private syncSelected(): void {
    const current = this.active;
    this.buttons.forEach((btn, idx) => {
      const selected = idx === current;
      btn.setAttribute('aria-selected', String(selected));
      btn.tabIndex = selected ? 0 : -1;
      if (!selected) btn.classList.remove('is-arriving');
      this.slots[idx]?.classList.toggle('is-active', selected);
    });
  }

  private selectTab(nextIdx: number, clickEvent?: MouseEvent): void {
    const prevIdx = this.active;
    if (this.hasAttribute('disabled') || nextIdx === prevIdx) return;

    const prevBtn = this.buttons[prevIdx];
    const nextBtn = this.buttons[nextIdx];
    const fromRect = prevBtn?.getBoundingClientRect();
    const toRect = nextBtn?.getBoundingClientRect();
    const dockRect = this.dock.getBoundingClientRect();

    this.active = nextIdx;
    this.syncSelected();
    const label = this.tabLabels[nextIdx] || '';
    this.dispatchEvent(new CustomEvent('change', { detail: { index: nextIdx, label }, bubbles: true }));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ratio = this.buttons.length > 1 ? nextIdx / (this.buttons.length - 1) : 1;
    if (nextIdx === this.buttons.length - 1) {
      fx.playPunch();
    } else {
      fx.playTick(0.3 + ratio * 0.65);
    }

    // 1. Fire front-facing 3D fist straight into the screen at the exact cursor (x, y), then vanish!
    const hasPointer = clickEvent && (clickEvent.clientX !== 0 || clickEvent.clientY !== 0);
    const hitX = hasPointer
      ? clickEvent.clientX
      : toRect
        ? toRect.left + toRect.width / 2
        : dockRect.left + dockRect.width / 2;
    const hitY = hasPointer
      ? clickEvent.clientY
      : toRect
        ? toRect.top + toRect.height / 2
        : dockRect.top + dockRect.height / 2;

    this.fist3d.style.left = `${hitX.toFixed(1)}px`;
    this.fist3d.style.top = `${hitY.toFixed(1)}px`;
    this.fist3d.classList.remove('is-punching');
    void this.fist3d.offsetWidth;
    this.fist3d.classList.add('is-punching');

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

    // 3. Arrival squash-and-stretch slam on target tab + 3D screen-punch impact timed with fist contact
    window.setTimeout(() => {
      if (nextBtn) {
        nextBtn.classList.remove('is-arriving');
        void nextBtn.offsetWidth;
        nextBtn.classList.add('is-arriving');
      }

      // Air-pressure knockback recoil on neighboring tabs
      this.slots.forEach((slot, idx) => {
        if (idx === nextIdx) return;
        const cls = idx < nextIdx ? 'knock-left' : 'knock-right';
        slot.classList.remove('knock-left', 'knock-right');
        void slot.offsetWidth;
        slot.classList.add(cls);
      });

      // Tight radial 3D screen-impact shockwave + cracks + speed lines right at cursor (hitX, hitY)
      fx.add(shockwaveRing(hitX, hitY, { startRadius: 8, endRadius: 52, duration: 0.22, color: '#141416', lineWidth: 2.8 }));
      fx.add(shockwaveRing(hitX, hitY, { startRadius: 5, endRadius: 34, duration: 0.18, color: '#c92a2a', lineWidth: 2, delay: 0.02 }));
      fx.addMany(crackBolts(hitX, hitY, { count: 4, length: 28, duration: 0.18, color: '#141416' }));
      fx.addMany(speedLines(hitX, hitY, { count: 6, minDist: 14, maxDist: 52, duration: 0.18 }));
    }, 85);
  }

  private onTabEnter(btn: HTMLButtonElement, idx: number): void {
    if (this.hasAttribute('disabled') || idx === this.active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = btn.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.left + rect.width / 2, rect.top + 2, { count: 3, radius: 10, color: '#141416' }));
  }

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
