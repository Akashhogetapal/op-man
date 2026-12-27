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
      max-width: 100%;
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
      max-width: 100%;
    }

    /* Full-width manga tactical dock housing the 5 big slanted headers */
    .dock {
      position: relative;
      display: inline-flex;
      flex-wrap: wrap;
      justify-content: center;
      align-items: center;
      max-width: 100%;
      box-sizing: border-box;
      gap: 16px;
      padding: 18px 26px 26px;
      background: #ffffff;
      border: 3px solid #141416;
      border-radius: 13px;
      box-shadow: 7px 7px 0 #141416;
      transition: box-shadow 150ms cubic-bezier(0.22, 1, 0.36, 1);
      z-index: 2;
    }

    .dock:hover {
      box-shadow: 8.5px 8.5px 0 #facc15;
    }

    /* Kinetic sliding speed-rail anchored along bottom of dock */
    .speed-rail {
      position: absolute;
      left: 22px;
      right: 22px;
      bottom: 8px;
      height: 5px;
      border-radius: 999px;
      background: #e4e4e7;
      border: 1.5px solid #141416;
      overflow: hidden;
      pointer-events: none;
    }

    .speed-bar {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: 60px;
      background: linear-gradient(90deg, #facc15 0%, #c92a2a 100%);
      border-radius: 999px;
      transition:
        transform 240ms cubic-bezier(0.22, 1.35, 0.36, 1),
        width 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .slot {
      position: relative;
      display: inline-flex;
      will-change: transform, opacity;
      transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Hidden before sequential page-load punch entrance */
    .slot.is-waiting {
      opacity: 0;
      pointer-events: none;
    }

    /* High-impact punch-in arc from UPPER-LEFT -> RIGHT for the 4 non-selected tabs */
    @keyframes punch-enter-left {
      0% {
        opacity: 0;
        transform: translate3d(-200px, -30px, 0) scaleX(1.3) scaleY(0.82) rotate(-8deg);
        filter: drop-shadow(-14px 4px 0 rgba(201, 42, 42, 0.28));
      }
      16% {
        opacity: 1;
      }
      58% {
        opacity: 1;
        transform: translate3d(20px, 5px, 0) scaleX(0.84) scaleY(1.18) rotate(3deg);
        filter: drop-shadow(0 0 0 rgba(201, 42, 42, 0));
      }
      78% {
        opacity: 1;
        transform: translate3d(-7px, -4px, 0) scaleX(1.06) scaleY(0.95) rotate(-1deg);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
        filter: none;
      }
    }

    /* UNIQUE Sky-Drop Meteor Slam from ABOVE for the 1 active/selected tab! */
    @keyframes punch-enter-drop {
      0% {
        opacity: 0;
        transform: translate3d(0, -135px, 0) scale(0.82, 1.32) rotate(-6deg);
        filter: drop-shadow(0 18px 0 rgba(201, 42, 42, 0.35));
      }
      22% {
        opacity: 1;
      }
      56% {
        opacity: 1;
        transform: translate3d(0, 14px, 0) scale(1.22, 0.74) rotate(2deg);
        filter: drop-shadow(0 0 0 rgba(201, 42, 42, 0));
      }
      76% {
        opacity: 1;
        transform: translate3d(0, -9px, 0) scale(0.94, 1.08) rotate(-1deg);
      }
      100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1) rotate(0deg);
        filter: none;
      }
    }

    .slot.enter-left {
      animation: punch-enter-left 330ms cubic-bezier(0.18, 0.94, 0.32, 1.05) forwards;
    }

    .slot.enter-drop {
      animation: punch-enter-drop 420ms cubic-bezier(0.16, 0.96, 0.3, 1.06) forwards;
      z-index: 8;
    }

    /* Side-punching & sky-slamming red hero fist for the page-load entrance */
    .entry-fist {
      position: absolute;
      top: 50%;
      width: 38px;
      height: 28px;
      margin-top: -14px;
      pointer-events: none;
      opacity: 0;
      z-index: 6;
    }

    .entry-fist--left {
      left: -40px;
      top: 42%;
    }

    .entry-fist--top {
      left: 50%;
      top: -32px;
      margin-left: -19px;
      margin-top: 0;
    }

    @keyframes entry-fist-hit-left {
      0%   { opacity: 0; transform: translate3d(-48px, -12px, 0) rotate(12deg) scale(1.12); }
      26%  { opacity: 1; transform: translate3d(10px, 2px, 0) rotate(4deg) scale(1.32); }
      62%  { opacity: 1; transform: translate3d(4px, 0, 0) rotate(0deg) scale(1.12); }
      100% { opacity: 0; transform: translate3d(-28px, -6px, 0) rotate(-6deg) scale(0.82); }
    }

    @keyframes entry-fist-hit-top {
      0%   { opacity: 0; transform: translate3d(0, -48px, 0) rotate(90deg) scale(1.25); }
      30%  { opacity: 1; transform: translate3d(0, 10px, 0) rotate(90deg) scale(1.3); }
      62%  { opacity: 1; transform: translate3d(0, 2px, 0) rotate(90deg) scale(1.08); }
      100% { opacity: 0; transform: translate3d(0, -28px, 0) rotate(90deg) scale(0.75); }
    }

    .slot.enter-left .entry-fist--left {
      animation: entry-fist-hit-left 330ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .slot.enter-drop .entry-fist--top {
      animation: entry-fist-hit-top 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .socket {
      position: absolute;
      inset: 5px -2px -5px 2px;
      border-radius: 7px;
      background: #141416;
      transform: skewX(-12deg);
      transition: background-color 140ms ease;
      pointer-events: none;
    }

    .slot.is-active .socket {
      background: #facc15;
      box-shadow: inset 0 0 0 2.4px #141416;
    }

    /* Superspeed "Serious Sideways Jumps" afterimage ghost on hover */
    .ghost-hover {
      position: absolute;
      inset: 0;
      border-radius: 8px;
      border: 2.4px solid #141416;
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
      0%   { opacity: 0.55; transform: skewX(-12deg) translate3d(-6px, -3px, 0); }
      50%  { opacity: 0.55; transform: skewX(-12deg) translate3d(6px, -3px, 0); }
      100% { opacity: 0.55; transform: skewX(-12deg) translate3d(-6px, -3px, 0); }
    }

    /* Individual big slanted comic keycap */
    .tab {
      position: relative;
      z-index: 2;
      appearance: none;
      border: 3px solid #141416;
      border-radius: 9px;
      background: #ffffff;
      color: #141416;
      padding: 0.96rem 1.7rem;
      min-width: 132px;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.98rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      line-height: 1;
      cursor: pointer;
      outline: none;
      white-space: nowrap;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.48rem;
      transform: skewX(-12deg) translate3d(0, 0, 0);
      transition:
        transform 150ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 90ms ease,
        color 90ms ease,
        box-shadow 140ms ease;
    }

    /* Manga diagonal sheen streak on hover */
    .tab::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(110deg, transparent 30%, rgba(250, 204, 21, 0.32) 50%, transparent 70%);
      transform: translateX(-120%);
      transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
      pointer-events: none;
    }

    .tab:hover::after {
      transform: translateX(120%);
    }

    .tab-inner {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      transform: skewX(12deg);
      position: relative;
      z-index: 2;
    }

    .tab-num {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.62rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      padding: 0.12rem 0.3rem;
      border-radius: 4px;
      background: #f4f4f5;
      color: #52525b;
      border: 1.5px solid #141416;
      transition: background-color 110ms ease, color 110ms ease;
    }

    .tab[aria-selected="true"] .tab-num {
      background: #facc15;
      color: #141416;
    }

    .tab-label {
      display: inline-block;
    }

    .tab:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 3px;
    }

    .tab[aria-selected="false"]:hover {
      background: #fffbeb;
      transform: skewX(-12deg) translate3d(-2.5px, -5.5px, 0);
    }

    /* Active key popped high above its hero-yellow socket */
    .tab[aria-selected="true"] {
      background: #c92a2a;
      color: #ffffff;
      transform: skewX(-12deg) translate3d(-3.5px, -8px, 0);
    }

    /* Arrival squash-and-stretch slam */
    @keyframes arrive-slam {
      0%   { transform: skewX(-12deg) translate3d(0, 1px, 0) scale(0.82, 1.2); }
      38%  { transform: skewX(-12deg) translate3d(-4.5px, -13px, 0) scale(1.13, 0.89); }
      72%  { transform: skewX(-12deg) translate3d(-2.5px, -6px, 0) scale(0.97, 1.03); }
      100% { transform: skewX(-12deg) translate3d(-3.5px, -8px, 0) scale(1, 1); }
    }

    @media (max-width: 900px) {
      .dock {
        gap: 10px;
        padding: 12px 14px 20px;
      }
      .tab {
        min-width: auto;
        min-height: 44px;
        padding: 0.68rem 1.05rem;
        font-size: 0.78rem;
      }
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

    /* Clean, punchy 3D Z-axis fist right at the cursor (x, y) — quick pop-in, hit, then hide */
    .fist-3d {
      position: fixed;
      left: 0;
      top: 0;
      width: 30px;
      height: 30px;
      margin-left: -15px;
      margin-top: -15px;
      pointer-events: none;
      z-index: 2147483001;
      opacity: 0;
      transform: scale(1.3);
      will-change: transform, opacity;
    }

    /* Simple, crisp 3D depth hit -> vanish cleanly */
    @keyframes fist-punch-3d {
      0% {
        opacity: 0;
        transform: scale(1.28) rotate(-5deg);
      }
      24% {
        opacity: 1;
        transform: scale(1.04) rotate(-2deg);
      }
      46% {
        opacity: 1;
        transform: scale(0.84) rotate(2deg);
      }
      66% {
        opacity: 1;
        transform: scale(0.92) rotate(0deg);
      }
      100% {
        opacity: 0;
        transform: scale(0.64) rotate(2deg);
      }
    }

    .fist-3d.is-punching {
      animation: fist-punch-3d 240ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    .fist-svg {
      width: 30px;
      height: 30px;
      display: block;
      filter: drop-shadow(1.5px 1.5px 0 #facc15);
    }
  </style>

  <div class="wrapper">
    <div class="dock" role="tablist">
      <div class="speed-rail" aria-hidden="true">
        <div class="speed-bar"></div>
      </div>
    </div>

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
  private speedBar: HTMLDivElement;
  private fist3d: HTMLDivElement;
  private slots: HTMLDivElement[] = [];
  private buttons: HTMLButtonElement[] = [];
  private entryTimers: number[] = [];
  private io: IntersectionObserver | null = null;
  private hasPlayedIntro = false;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.dock = root.querySelector('.dock')!;
    this.speedBar = root.querySelector('.speed-bar')!;
    this.fist3d = root.querySelector('.fist-3d')!;
  }

  connectedCallback(): void {
    this.renderTabs();
    this.dock.addEventListener('keydown', this.onKeyDown);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Trigger sequential left -> right -> right punch entrance once on page load / refresh
    if (typeof IntersectionObserver !== 'undefined') {
      this.io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting) && !this.hasPlayedIntro) {
            this.hasPlayedIntro = true;
            this.io?.disconnect();
            this.io = null;
            this.playEntrance(true);
          }
        },
        { threshold: 0.25 },
      );
      this.io.observe(this);
    } else {
      this.hasPlayedIntro = true;
      this.playEntrance(true);
    }
  }

  disconnectedCallback(): void {
    this.dock.removeEventListener('keydown', this.onKeyDown);
    this.io?.disconnect();
    this.io = null;
    this.clearEntryTimers();
  }

  private clearEntryTimers(): void {
    this.entryTimers.forEach((id) => window.clearTimeout(id));
    this.entryTimers = [];
  }

  /** Public method to replay the sequential Left -> Right -> Right punch-in entrance */
  public replayEntrance(): void {
    this.playEntrance(false);
  }

  private playEntrance(silent: boolean): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.clearEntryTimers();

    const activeIdx = this.active;

    // Hide all 5 tabs and assign fist direction:
    // - 4 non-selected tabs: punch in LEFT -> RIGHT one by one
    // - 1 selected tab: UNIQUE Sky-Drop Meteor Slam from ABOVE as the grand finale!
    const punchOrder: number[] = [];
    this.slots.forEach((slot, idx) => {
      slot.classList.remove('enter-left', 'enter-drop', 'knock-left', 'knock-right');
      slot.classList.add('is-waiting');
      const fist = slot.querySelector('.entry-fist');
      if (fist) {
        fist.className = idx === activeIdx ? 'entry-fist entry-fist--top' : 'entry-fist entry-fist--left';
      }
      if (idx !== activeIdx) punchOrder.push(idx);
    });
    // Selected tab drops in LAST as the signature hero meteor landing!
    if (this.slots[activeIdx]) punchOrder.push(activeIdx);

    const baseDelay = silent ? 220 : 50;
    const stepMs = 155;

    punchOrder.forEach((slotIdx, orderPos) => {
      const slot = this.slots[slotIdx];
      const isSelected = slotIdx === activeIdx;
      const enterCls = isSelected ? 'enter-drop' : 'enter-left';
      const delay = baseDelay + orderPos * stepMs + (isSelected ? 70 : 0);

      const tLaunch = window.setTimeout(() => {
        slot.classList.remove('is-waiting');
        void slot.offsetWidth;
        slot.classList.add(enterCls);

        // Impact burst timed with the slam landing
        const tHit = window.setTimeout(() => {
          const rect = slot.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;

          if (!silent) {
            if (isSelected) fx.playPunch();
            else fx.playTick(0.4 + orderPos * 0.14);
          }

          fx.shake(this.dock, isSelected ? 5.5 : 3.6, isSelected ? 190 : 140);
          fx.add(
            shockwaveRing(cx, cy, {
              startRadius: 8,
              endRadius: isSelected ? 68 : 48,
              duration: isSelected ? 0.28 : 0.23,
              color: isSelected ? '#c92a2a' : '#141416',
              lineWidth: isSelected ? 3.5 : 2.7,
            }),
          );
          if (!isSelected) {
            fx.add(
              shockwaveRing(cx, cy, {
                startRadius: 10,
                endRadius: 58,
                duration: 0.24,
                color: '#facc15',
                lineWidth: 2,
              }),
            );
          }
          if (isSelected) {
            // Second golden halo ring + domino air-pressure knockback on the other 4 tabs!
            fx.add(
              shockwaveRing(cx, cy, {
                startRadius: 14,
                endRadius: 92,
                duration: 0.34,
                color: '#facc15',
                lineWidth: 2.6,
              }),
            );
            this.slots.forEach((other, j) => {
              if (j === activeIdx) return;
              const dist = Math.abs(j - activeIdx);
              const kCls = j < activeIdx ? 'knock-left' : 'knock-right';
              window.setTimeout(() => {
                other.classList.remove('knock-left', 'knock-right');
                void other.offsetWidth;
                other.classList.add(kCls);
              }, (dist - 1) * 38);
            });
          }
          fx.addMany(
            crackBolts(cx, cy, {
              count: isSelected ? 7 : 5,
              length: isSelected ? 34 : 25,
              duration: isSelected ? 0.24 : 0.2,
              color: '#141416',
            }),
          );
          fx.addMany(
            speedLines(cx, cy, {
              count: isSelected ? 10 : 6,
              minDist: 14,
              maxDist: isSelected ? 66 : 48,
              duration: isSelected ? 0.24 : 0.2,
            }),
          );
        }, isSelected ? 225 : 195);
        this.entryTimers.push(tHit);

        // Clean up entrance class once settled so subsequent click knockbacks work cleanly
        const tDone = window.setTimeout(() => {
          slot.classList.remove('enter-left', 'enter-drop');
        }, isSelected ? 460 : 370);
        this.entryTimers.push(tDone);
      }, delay);

      this.entryTimers.push(tLaunch);
    });
  }

  attributeChangedCallback(name: string): void {
    if (name === 'tabs') {
      this.renderTabs();
    } else if (name === 'active') {
      this.syncSelected();
    }
  }

  get tabLabels(): string[] {
    const raw = this.getAttribute('tabs') || 'NORMAL,SERIOUS,SONIC,BURST,MAX';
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

      const inner = document.createElement('span');
      inner.className = 'tab-inner';

      const num = document.createElement('span');
      num.className = 'tab-num';
      num.textContent = String(idx + 1).padStart(2, '0');

      const span = document.createElement('span');
      span.className = 'tab-label';
      span.textContent = label;

      inner.appendChild(num);
      inner.appendChild(span);
      btn.appendChild(inner);

      btn.addEventListener('click', (e) => this.selectTab(idx, e));
      btn.addEventListener('mouseenter', () => this.onTabEnter(btn, idx));

      // Side-punching / sky-drop red hero fist SVG for the page-load entrance
      const fistSvg = `
        <svg viewBox="0 0 42 30" width="38" height="28" aria-hidden="true">
          <rect x="2" y="8" width="9" height="14" rx="2" fill="#facc15" stroke="#141416" stroke-width="2.4" />
          <path d="M11 6 L29 6 Q39 6 39 15 Q39 24 29 24 L11 24 Z" fill="#c92a2a" stroke="#141416" stroke-width="2.6" stroke-linejoin="round" />
          <path d="M24 7 L24 23 M31 7 L31 23" stroke="#141416" stroke-width="2.1" stroke-linecap="round" />
          <path d="M14 11 Q19 10 21 11" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.85" />
        </svg>
      `;
      const entryFist = document.createElement('span');
      entryFist.className = 'entry-fist entry-fist--left';
      entryFist.setAttribute('aria-hidden', 'true');
      entryFist.innerHTML = fistSvg;

      slot.appendChild(socket);
      slot.appendChild(ghost);
      slot.appendChild(btn);
      slot.appendChild(entryFist);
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
    requestAnimationFrame(() => this.syncSpeedRail(current));
  }

  private syncSpeedRail(idx: number): void {
    const slot = this.slots[idx];
    if (!slot) return;
    const dockRect = this.dock.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    if (dockRect.width <= 0 || slotRect.width <= 0) return;
    const railInset = 22;
    const x = Math.max(0, slotRect.left - dockRect.left - railInset);
    this.speedBar.style.width = `${slotRect.width.toFixed(1)}px`;
    this.speedBar.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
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
    const jumpDist = Math.abs(nextIdx - prevIdx);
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
          { ghosts: Math.min(7, 2 + jumpDist * 2), duration: 0.25 },
        ),
      );
    }

    // 3. Arrival squash-and-stretch slam on target tab + domino wave knockback across neighbors
    window.setTimeout(() => {
      if (nextBtn) {
        nextBtn.classList.remove('is-arriving');
        void nextBtn.offsetWidth;
        nextBtn.classList.add('is-arriving');
      }

      // Cascading domino air-pressure knockback ripple outward from the punched tab!
      this.slots.forEach((slot, idx) => {
        if (idx === nextIdx) return;
        const dist = Math.abs(idx - nextIdx);
        const cls = idx < nextIdx ? 'knock-left' : 'knock-right';
        window.setTimeout(() => {
          slot.classList.remove('knock-left', 'knock-right');
          void slot.offsetWidth;
          slot.classList.add(cls);
        }, (dist - 1) * 42);
      });

      const isMax = nextIdx === this.buttons.length - 1;
      if (isMax) fx.shake(this.dock, 4.5, 160);
      fx.add(
        shockwaveRing(hitX, hitY, {
          startRadius: 7,
          endRadius: isMax ? 54 : 38,
          duration: 0.21,
          color: isMax ? '#c92a2a' : '#141416',
          lineWidth: isMax ? 3 : 2.4,
        }),
      );
      fx.addMany(crackBolts(hitX, hitY, { count: isMax ? 5 : 3, length: isMax ? 28 : 20, duration: 0.17, color: '#141416' }));
      fx.addMany(speedLines(hitX, hitY, { count: isMax ? 8 : 5, minDist: 14, maxDist: isMax ? 54 : 40, duration: 0.18 }));
    }, 70);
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
