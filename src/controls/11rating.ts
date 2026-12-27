/**
 * Control #11 — <op-rating>
 * Cosmic Fear Garou — 5-Tier Singularity Threat Dial (WOLF -> TIGER -> DEMON -> DRAGON -> GOD).
 * Zero generic horizontal stars:
 *   - Center: Garou's starry-void Black-Hole Singularity Orb wrapped in tilted
 *     counter-rotating galaxy rings & live drifting starfield! Clicking the orb
 *     escalates 1 -> 2 -> 3 -> 4 -> 5 -> 1.
 *   - Around the top arc: 5 clickable Subspace Dimensional Threat Nodes (1..5)
 *     arranged in a sweeping cosmic orbit. Hovering any node bends the gravity
 *     rings toward it & previews the threat tier; clicking snaps an orbital
 *     beam into the singularity!
 *   - At 5/5 (GOD · COSMIC FEAR): Accretion disk ignites crimson + hero yellow,
 *     starfield warps, and a Canvas 2D Cosmic Singularity Gamma-Ray Burst erupts!
 *
 * Attributes:
 *   value         1–5 integer rating (default: 3)
 *   disabled      Boolean disabled state
 *
 * Events:
 *   change        CustomEvent<{ value: number; level: string }>
 */

import {
  cosmicSingularity,
  fx,
  hoverTicks,
  shockwaveRing,
} from '../core/fx';

const TIERS = [
  { name: 'WOLF',   ring: '#71717a', glow: 'rgba(113,113,122,0.22)', speed: '11s' },
  { name: 'TIGER',  ring: '#141416', glow: 'rgba(20,20,22,0.24)',    speed: '7.5s' },
  { name: 'DEMON',  ring: '#eab308', glow: 'rgba(250,204,21,0.42)',  speed: '4.8s' },
  { name: 'DRAGON', ring: '#c92a2a', glow: 'rgba(201,42,42,0.42)',   speed: '2.8s' },
  { name: 'GOD',    ring: '#c92a2a', glow: 'rgba(201,42,42,0.58)',   speed: '1.4s' },
];

// 5 orbital threat node coordinates along an upper semicircular arc (radius ~68px around center 106, 86)
const NODE_POS = [
  { x: 32,  y: 78 }, // 1 WOLF   (far left)
  { x: 56,  y: 34 }, // 2 TIGER  (upper left)
  { x: 106, y: 18 }, // 3 DEMON  (top apex)
  { x: 156, y: 34 }, // 4 DRAGON (upper right)
  { x: 180, y: 78 }, // 5 GOD    (far right)
];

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

    .cosmos {
      --ring: #eab308;
      --glow: rgba(250, 204, 21, 0.42);
      --spin: 4.8s;
      position: relative;
      width: 212px;
      height: 154px;
      display: block;
    }

    /* Decorative SVG orbital track + live energy tether from active node to singularity */
    .orbit-svg {
      position: absolute;
      left: 0;
      top: 0;
      width: 212px;
      height: 132px;
      overflow: visible;
      pointer-events: none;
    }

    .arc-bg {
      fill: none;
      stroke: #d4d4d8;
      stroke-width: 2.2;
      stroke-dasharray: 4 4;
    }

    .arc-active {
      fill: none;
      stroke: var(--ring);
      stroke-width: 3;
      stroke-linecap: round;
      transition: stroke 160ms ease, stroke-dashoffset 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .tether-beam {
      fill: none;
      stroke: var(--ring);
      stroke-width: 2.4;
      stroke-linecap: round;
      stroke-dasharray: 5 4;
      opacity: 0.85;
      transition: stroke 160ms ease;
    }

    /* ================= CENTER: COSMIC FEAR GAROU STARRY VOID SINGULARITY ================= */
    .singularity {
      position: absolute;
      left: 106px;
      top: 86px;
      width: 72px;
      height: 72px;
      margin-left: -36px;
      margin-top: -36px;
      padding: 0;
      border: 3px solid #141416;
      border-radius: 50%;
      background:
        radial-gradient(1.6px 1.6px at 22% 28%, #ffffff 99%, transparent),
        radial-gradient(1.3px 1.3px at 74% 24%, #facc15 99%, transparent),
        radial-gradient(1.8px 1.8px at 66% 72%, #ffffff 99%, transparent),
        radial-gradient(1.2px 1.2px at 28% 70%, #ffffff 99%, transparent),
        radial-gradient(1.4px 1.4px at 50% 18%, #ffffff 99%, transparent),
        radial-gradient(circle at 38% 36%, #27272a 0%, #141416 65%, #09090b 100%);
      box-shadow:
        0 0 0 4px var(--glow),
        4px 4px 0 #141416;
      cursor: pointer;
      outline: none;
      display: grid;
      place-items: center;
      overflow: visible;
      transition:
        transform 160ms cubic-bezier(0.22, 1.4, 0.36, 1),
        box-shadow 180ms ease;
    }

    .singularity:hover {
      transform: scale(1.07);
      box-shadow:
        0 0 0 7px var(--glow),
        5px 5px 0 var(--ring);
    }

    .singularity:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 6px;
    }

    /* Tilted spinning galaxy accretion rings around Garou's cosmic void! */
    .galaxy-ring {
      position: absolute;
      inset: -11px;
      border-radius: 50%;
      border: 2.2px solid var(--ring);
      border-left-color: transparent;
      border-right-color: #141416;
      pointer-events: none;
      animation: galaxy-orbit var(--spin) linear infinite;
      transition: border-color 160ms ease;
    }

    .galaxy-ring.r2 {
      inset: -17px;
      border-width: 1.8px;
      border-color: #141416;
      border-top-color: #facc15;
      border-bottom-color: transparent;
      opacity: 0.55;
      animation: galaxy-orbit-rev calc(var(--spin) * 1.4) linear infinite;
    }

    .cosmos.is-god .galaxy-ring.r2 {
      opacity: 1;
      border-top-color: #facc15;
      border-bottom-color: #c92a2a;
    }

    @keyframes galaxy-orbit {
      from { transform: rotateX(64deg) rotateZ(0deg); }
      to   { transform: rotateX(64deg) rotateZ(360deg); }
    }

    @keyframes galaxy-orbit-rev {
      from { transform: rotateX(64deg) rotateY(28deg) rotateZ(360deg); }
      to   { transform: rotateX(64deg) rotateY(28deg) rotateZ(0deg); }
    }

    /* Center cosmic readout inside the starry void */
    .void-readout {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      line-height: 1;
      pointer-events: none;
    }

    .void-num {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 1.05rem;
      color: #ffffff;
      text-shadow: 1.5px 1.5px 0 #c92a2a;
      font-variant-numeric: tabular-nums;
    }

    .void-tier {
      margin-top: 3px;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.52rem;
      letter-spacing: 0.08em;
      color: #facc15;
    }

    .cosmos.is-god .void-num {
      color: #facc15;
      text-shadow: 2px 2px 0 #c92a2a;
    }

    .cosmos.is-god .void-tier {
      color: #ffffff;
    }

    /* Implosion kick animation on click */
    @keyframes void-kick {
      0%   { transform: scale(1); }
      32%  { transform: scale(0.84); }
      68%  { transform: scale(1.14); }
      100% { transform: scale(1); }
    }

    .singularity.is-kicking {
      animation: void-kick 250ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* ================= 5 ORBITING SUBSPACE PORTAL NODES ================= */
    .node {
      position: absolute;
      width: 28px;
      height: 28px;
      margin-left: -14px;
      margin-top: -14px;
      padding: 0;
      border-radius: 50%;
      border: 2.4px solid #141416;
      background: #ffffff;
      color: #71717a;
      box-shadow: 2.5px 2.5px 0 #141416;
      cursor: pointer;
      outline: none;
      display: grid;
      place-items: center;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.66rem;
      line-height: 1;
      transition:
        transform 150ms cubic-bezier(0.22, 1.45, 0.36, 1),
        background-color 120ms ease,
        color 120ms ease,
        box-shadow 130ms ease;
      z-index: 4;
    }

    .node:hover {
      transform: scale(1.22);
      background: #facc15;
      color: #141416;
      box-shadow: 3.5px 3.5px 0 #c92a2a;
      z-index: 6;
    }

    .node:focus-visible {
      outline: 2.5px solid #c92a2a;
      outline-offset: 3px;
    }

    .node.is-lit {
      background: #141416;
      color: #facc15;
      box-shadow: 2.5px 2.5px 0 var(--ring);
    }

    .node.is-current {
      background: #facc15;
      color: #141416;
      transform: scale(1.14);
      box-shadow: 3px 3px 0 #141416;
    }

    .cosmos.is-god .node.is-lit {
      background: #c92a2a;
      color: #ffffff;
      box-shadow: 2.5px 2.5px 0 #facc15;
    }

    .cosmos.is-god .node.is-current {
      background: #facc15;
      color: #141416;
      box-shadow: 3px 3px 0 #c92a2a;
    }

    /* Unmistakable 5-Star Rating Strip anchored below the singularity */
    .rating-strip {
      position: absolute;
      left: 50%;
      bottom: 0;
      transform: translateX(-50%);
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1.8px solid #141416;
      background: #ffffff;
      box-shadow: 2px 2px 0 #141416;
      white-space: nowrap;
      pointer-events: none;
    }

    .rating-tag {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.56rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #52525b;
    }

    .rating-stars {
      display: inline-flex;
      align-items: center;
      gap: 1.5px;
      font-size: 0.72rem;
      line-height: 1;
    }

    .r-star {
      color: #d4d4d8;
      transition: color 130ms ease, transform 150ms cubic-bezier(0.22, 1.4, 0.36, 1);
    }

    .r-star.is-on {
      color: #eab308;
      text-shadow: 0.8px 0.8px 0 #141416;
      transform: scale(1.08);
    }

    .cosmos.is-god .r-star.is-on {
      color: #c92a2a;
      text-shadow: 0.8px 0.8px 0 #facc15;
    }
  </style>

  <div class="cosmos" role="radiogroup" aria-label="Cosmic Garou 5-Star Rating">
    <svg class="orbit-svg" viewBox="0 0 212 132" aria-hidden="true">
      <!-- Upper semicircular orbital track connecting nodes 1 -> 5 -->
      <path class="arc-bg" d="M 32 78 A 74 68 0 0 1 180 78" />
      <path class="arc-active" d="M 32 78 A 74 68 0 0 1 180 78" stroke-dasharray="224" stroke-dashoffset="112" />
      <!-- Live portal tether beam from active node straight into the black-hole singularity -->
      <line class="tether-beam" x1="106" y1="18" x2="106" y2="86" />
    </svg>

    <!-- 5 Orbiting Dimensional Threat Nodes -->
    ${NODE_POS.map(
      (pt, i) => `
      <button
        class="node"
        type="button"
        role="radio"
        aria-checked="false"
        aria-label="Rate ${i + 1} out of 5 stars (${TIERS[i].name})"
        data-val="${i + 1}"
        style="left:${pt.x}px; top:${pt.y}px;"
      >${i + 1}</button>
    `,
    ).join('')}

    <!-- Center Cosmic Fear Singularity Core (click to step up 1..5!) -->
    <button class="singularity" type="button" aria-label="Cycle 1 to 5 star rating">
      <span class="galaxy-ring" aria-hidden="true"></span>
      <span class="galaxy-ring r2" aria-hidden="true"></span>
      <span class="void-readout">
        <span class="void-num">★ 3/5</span>
        <span class="void-tier">DEMON</span>
      </span>
    </button>

    <!-- Live 5-Star Rating Indicator Strip -->
    <div class="rating-strip" aria-hidden="true">
      <span class="rating-tag">RATING</span>
      <span class="rating-stars">
        <span class="r-star">★</span><span class="r-star">★</span><span class="r-star">★</span><span class="r-star">★</span><span class="r-star">★</span>
      </span>
    </div>
  </div>
`;

export class OpRating extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'disabled'];
  }

  private cosmos: HTMLDivElement;
  private singularity: HTMLButtonElement;
  private voidNum: HTMLSpanElement;
  private voidTier: HTMLSpanElement;
  private arcActive: SVGPathElement;
  private tetherBeam: SVGLineElement;
  private nodes: HTMLButtonElement[];
  private miniStars: HTMLSpanElement[];

  private current = 3;
  private hoverVal = 0;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.cosmos = root.querySelector('.cosmos')!;
    this.singularity = root.querySelector('.singularity')!;
    this.voidNum = root.querySelector('.void-num')!;
    this.voidTier = root.querySelector('.void-tier')!;
    this.arcActive = root.querySelector('.arc-active')!;
    this.tetherBeam = root.querySelector('.tether-beam')!;
    this.nodes = Array.from(root.querySelectorAll<HTMLButtonElement>('.node'));
    this.miniStars = Array.from(root.querySelectorAll<HTMLSpanElement>('.r-star'));
  }

  connectedCallback(): void {
    this.syncFromAttr();
    this.nodes.forEach((btn) => {
      btn.addEventListener('mouseenter', this.onNodeEnter);
      btn.addEventListener('click', this.onNodeClick);
    });
    this.cosmos.addEventListener('mouseleave', this.onLeave);
    this.singularity.addEventListener('click', this.onCoreClick);
  }

  disconnectedCallback(): void {
    this.nodes.forEach((btn) => {
      btn.removeEventListener('mouseenter', this.onNodeEnter);
      btn.removeEventListener('click', this.onNodeClick);
    });
    this.cosmos.removeEventListener('mouseleave', this.onLeave);
    this.singularity.removeEventListener('click', this.onCoreClick);
  }

  attributeChangedCallback(name: string): void {
    if (name === 'value') this.syncFromAttr();
  }

  get value(): number {
    return this.current;
  }

  set value(v: number) {
    this.current = Math.max(1, Math.min(5, Math.round(v)));
    this.render(this.current);
  }

  private syncFromAttr(): void {
    const raw = Number(this.getAttribute('value') ?? 3);
    this.current = Number.isFinite(raw) ? Math.max(1, Math.min(5, Math.round(raw))) : 3;
    this.render(this.current);
  }

  private render(activeVal: number): void {
    const tier = TIERS[activeVal - 1] || TIERS[2];
    const isGod = activeVal === 5;

    this.cosmos.style.setProperty('--ring', tier.ring);
    this.cosmos.style.setProperty('--glow', tier.glow);
    this.cosmos.style.setProperty('--spin', tier.speed);
    this.cosmos.classList.toggle('is-god', isGod);

    this.voidNum.textContent = `★ ${activeVal}/5`;
    this.voidTier.textContent = tier.name;

    // Fill the orbital arc smoothly from node 1 -> activeVal
    const frac = (activeVal - 1) / 4;
    this.arcActive.style.strokeDashoffset = (224 * (1 - frac)).toFixed(1);

    // Aim the live dimensional portal tether from the active node into the center singularity
    const pt = NODE_POS[activeVal - 1] || NODE_POS[2];
    this.tetherBeam.setAttribute('x1', String(pt.x));
    this.tetherBeam.setAttribute('y1', String(pt.y));

    this.nodes.forEach((btn, idx) => {
      const n = idx + 1;
      btn.classList.toggle('is-lit', n <= activeVal);
      btn.classList.toggle('is-current', n === activeVal);
      btn.setAttribute('aria-checked', String(n === this.current));
    });

    this.miniStars.forEach((star, idx) => {
      star.classList.toggle('is-on', idx < activeVal);
    });
  }

  private commit(val: number): void {
    this.current = val;
    this.hoverVal = 0;
    this.render(val);

    const level = TIERS[val - 1].name;
    this.dispatchEvent(new CustomEvent('change', { detail: { value: val, level }, bubbles: true }));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.singularity.classList.remove('is-kicking');
    void this.singularity.offsetWidth;
    this.singularity.classList.add('is-kicking');

    const rect = this.singularity.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (val === 5) {
      fx.playPunch();
      fx.shake(this.cosmos, 3.5, 180);
      fx.add(shockwaveRing(cx, cy, { startRadius: 10, endRadius: 64, duration: 0.26, color: '#141416', lineWidth: 3 }));
      fx.addMany(cosmicSingularity(cx, cy));
    } else {
      fx.playTick(0.35 + val * 0.14);
      fx.add(shockwaveRing(cx, cy, { startRadius: 8, endRadius: 42, duration: 0.2, color: TIERS[val - 1].ring, lineWidth: 2.2 }));
    }
  }

  private onNodeEnter = (e: Event): void => {
    if (this.hasAttribute('disabled')) return;
    const btn = e.currentTarget as HTMLButtonElement;
    const val = Number(btn.dataset.val || 1);
    if (val === this.hoverVal) return;
    this.hoverVal = val;
    this.render(val);

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playTick(0.28 + val * 0.14);
      const r = btn.getBoundingClientRect();
      fx.addMany(hoverTicks(r.left + r.width / 2, r.top + 2, { count: 2, radius: 9, color: TIERS[val - 1].ring }));
    }
  };

  private onLeave = (): void => {
    this.hoverVal = 0;
    this.render(this.current);
  };

  private onNodeClick = (e: Event): void => {
    if (this.hasAttribute('disabled')) return;
    const btn = e.currentTarget as HTMLButtonElement;
    this.commit(Number(btn.dataset.val || 1));
  };

  private onCoreClick = (): void => {
    if (this.hasAttribute('disabled')) return;
    const next = (this.current % 5) + 1;
    this.commit(next);
  };
}

if (!customElements.get('op-rating')) {
  customElements.define('op-rating', OpRating);
}
