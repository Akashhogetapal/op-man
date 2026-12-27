/**
 * Control #10 — <op-progress>
 * Lord Boros "Meteoric Burst & Collapsing Star Roaring Cannon" vs. Saitama Serious V-Split!
 * Deep-cut Season 1 Finale manga battle stage (zero generic progress bars!):
 *
 *   - Left: Boros's Cyclops Chest-Eye Orb locked behind 4 interlocking Golden
 *     Power-Seal Armor Plates! The pupil tracks your mouse cursor live.
 *   - Stage 1 (0–34% · RED · ARMOR SEALED): Armor plates tremble as crimson seams glow.
 *   - Stage 2 (35–72% · YELLOW · ARMOR SHATTERED!): All 4 golden armor plates
 *     physically fracture & fly apart, exposing Boros's blazing vertical-slit eye!
 *   - Stage 3 (73–99% · EMERALD/WHITE · METEORIC BURST!): Violent helical plasma
 *     ribbons + live crackling lightning surge the Collapsing Star beam across
 *     scrolling manga speed-lines toward Saitama's poised Red Fist on the right!
 *   - Climax (100% · SERIOUS V-SPLIT!): Saitama's Red Fist punches LEFT straight
 *     into the beam, triggering a 2-frame B&W manga invert flash and physically
 *     SPLITTING the entire plasma beam & atmosphere in a razor-sharp V-WEDGE across
 *     the arena while Boros's regeneration core fractures!
 *
 * Attributes:
 *   autoplay      Auto-play on mount (default: true unless "false")
 *   disabled      Boolean disabled state
 *
 * Events:
 *   start         CustomEvent
 *   done          CustomEvent<{ runs: number }>
 */

import {
  crackBolts,
  fx,
  hoverTicks,
  seriousVParting,
  shockwaveRing,
} from '../core/fx';

const BEAM_MAX_X = 286; // SVG X coordinate where beam meets Saitama's fist

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    :host {
      display: block;
      width: 100%;
      max-width: 500px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .arena {
      --beam-main: #dc2626;
      --beam-edge: #991b1b;
      --beam-glow: rgba(220, 38, 38, 0.28);
      --panel-tint: #fff5f5;
      position: relative;
      width: 100%;
      padding: 0;
      border: 0;
      background: transparent;
      display: flex;
      flex-direction: column;
      gap: 0.48rem;
      cursor: pointer;
      outline: none;
      text-align: left;
    }

    .arena.phase-yellow {
      --beam-main: #facc15;
      --beam-edge: #d97706;
      --beam-glow: rgba(250, 204, 21, 0.38);
      --panel-tint: #fefce8;
    }

    .arena.phase-green {
      --beam-main: #10b981;
      --beam-edge: #047857;
      --beam-glow: rgba(16, 185, 129, 0.38);
      --panel-tint: #ecfdf5;
    }

    .arena:focus-visible .battle-frame {
      outline: 3px solid #c92a2a;
      outline-offset: 4px;
    }

    /* Top Manga Battle HUD Strip */
    .hud {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding: 0 2px;
    }

    .phase-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.66rem;
      letter-spacing: 0.08em;
      color: #141416;
    }

    .eye-pip {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--beam-main);
      border: 1.8px solid #141416;
      box-shadow: 0 0 0 3px var(--beam-glow);
      transition: background-color 160ms ease, box-shadow 160ms ease;
    }

    .hud-right {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .boost-tag {
      padding: 0.13rem 0.45rem;
      border-radius: 4px;
      background: #facc15;
      border: 1.6px solid #141416;
      box-shadow: 1.5px 1.5px 0 #141416;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.54rem;
      letter-spacing: 0.07em;
      color: #141416;
      transition: transform 120ms ease, background-color 140ms ease, color 140ms ease;
    }

    .arena:hover .boost-tag {
      transform: translate(-1px, -1px);
    }

    .arena.is-done .boost-tag {
      background: #c92a2a;
      color: #ffffff;
    }

    .pct-readout {
      min-width: 44px;
      text-align: right;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.96rem;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: #141416;
    }

    /* Main Manga Widescreen Battle Panel */
    .battle-frame {
      position: relative;
      width: 100%;
      height: 112px;
      border-radius: 9px;
      border: 3px solid #141416;
      background: linear-gradient(90deg, var(--panel-tint) 0%, #ffffff 55%, #fafafa 100%);
      box-shadow: 5px 5px 0 #141416;
      overflow: hidden;
      display: flex;
      align-items: center;
      transition: box-shadow 160ms ease, background 200ms ease;
    }

    .arena:hover .battle-frame {
      box-shadow: 6px 6px 0 var(--beam-main);
    }

    /* Scrolling Manga Speed-Lines Background */
    .speed-bg {
      position: absolute;
      inset: 0;
      background-image:
        repeating-linear-gradient(
          0deg,
          transparent 0px,
          transparent 11px,
          rgba(20, 20, 22, 0.055) 11px,
          rgba(20, 20, 22, 0.055) 12.5px
        );
      pointer-events: none;
    }

    /* ================= LEFT: BOROS ARMOR-SEALED CYCLOPS CORE ================= */
    .boros-zone {
      position: relative;
      z-index: 4;
      width: 96px;
      height: 100%;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .orb-wrap {
      position: relative;
      width: 66px;
      height: 66px;
      display: grid;
      place-items: center;
    }

    /* Glowing Boros Cyclops Regeneration Eye underneath the 4 armor plates */
    .cyclops-eye {
      position: relative;
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: radial-gradient(circle at 42% 38%, #ffffff 0%, var(--beam-main) 48%, #141416 100%);
      border: 3px solid #141416;
      box-shadow: 0 0 0 4px var(--beam-glow);
      display: grid;
      place-items: center;
      overflow: hidden;
      transition: box-shadow 160ms ease, transform 140ms ease;
    }

    .arena.phase-green .cyclops-eye {
      transform: scale(1.08);
      box-shadow: 0 0 0 6px var(--beam-glow);
    }

    /* Cursor-tracking vertical slit pupil */
    .iris {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: #ffffff;
      border: 2.2px solid #141416;
      display: grid;
      place-items: center;
      transform: translate3d(var(--ex, 0px), var(--ey, 0px), 0);
      transition: transform 90ms linear;
    }

    .slit {
      width: 5px;
      height: 14px;
      border-radius: 999px;
      background: #141416;
      transition: height 140ms ease, width 140ms ease, background-color 140ms ease;
    }

    .arena.phase-green .slit {
      background: #c92a2a;
      width: 6px;
      height: 16px;
    }

    /* Crack overlay across Boros's regeneration marble when shattered at 100%! */
    .orb-cracks {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      pointer-events: none;
      transition: opacity 120ms ease;
    }

    .arena.is-done .orb-cracks {
      opacity: 1;
    }

    .arena.is-done .cyclops-eye {
      filter: grayscale(0.35);
    }

    /* 4 Interlocking Golden Power-Seal Armor Plates covering the Cyclops Eye (0-34%) */
    .armor-plate {
      position: absolute;
      width: 31px;
      height: 31px;
      background: #facc15;
      border: 2.4px solid #141416;
      z-index: 3;
      pointer-events: none;
      transition:
        transform 280ms cubic-bezier(0.22, 1.35, 0.36, 1),
        opacity 220ms ease,
        background-color 150ms ease;
    }

    .armor-plate::after {
      content: "";
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #c92a2a;
      border: 1.5px solid #141416;
    }

    .ap-tl { top: 2px; left: 2px; border-radius: 16px 3px 4px 3px; }
    .ap-tl::after { bottom: 3px; right: 3px; }

    .ap-tr { top: 2px; right: 2px; border-radius: 3px 16px 3px 4px; }
    .ap-tr::after { bottom: 3px; left: 3px; }

    .ap-bl { bottom: 2px; left: 2px; border-radius: 3px 4px 3px 16px; }
    .ap-bl::after { top: 3px; right: 3px; }

    .ap-br { bottom: 2px; right: 2px; border-radius: 4px 3px 16px 3px; }
    .ap-br::after { top: 3px; left: 3px; }

    /* At >= 35% (Released & Meteoric Burst): Armor Seal SHATTERS open outward! */
    .arena.armor-broken .ap-tl {
      transform: translate3d(-13px, -12px, 0) rotate(-22deg) scale(0.76);
      opacity: 0.25;
    }
    .arena.armor-broken .ap-tr {
      transform: translate3d(13px, -12px, 0) rotate(22deg) scale(0.76);
      opacity: 0.25;
    }
    .arena.armor-broken .ap-bl {
      transform: translate3d(-13px, 12px, 0) rotate(20deg) scale(0.76);
      opacity: 0.25;
    }
    .arena.armor-broken .ap-br {
      transform: translate3d(13px, 12px, 0) rotate(-20deg) scale(0.76);
      opacity: 0.25;
    }

    .arena.phase-green .armor-plate {
      opacity: 0 !important;
      transform: scale(0.3) !important;
    }

    /* ================= CENTER/RIGHT: COLLAPSING STAR BEAM vs. SERIOUS PUNCH SVG ================= */
    .clash-svg {
      position: relative;
      z-index: 3;
      flex: 1;
      height: 100%;
      width: 100%;
      display: block;
      overflow: visible;
    }

    /* Saitama's Poised Red Hero Fist on the far-right wall */
    .saitama-fist {
      transform-origin: 312px 56px;
      transition: transform 160ms cubic-bezier(0.22, 1.4, 0.36, 1);
    }

    /* At 100%: Saitama's fist punches LEFT straight into the Collapsing Star Cannon! */
    @keyframes serious-strike {
      0%   { transform: translateX(6px) scale(0.94); }
      28%  { transform: translateX(-24px) scale(1.18, 0.88); }
      62%  { transform: translateX(-14px) scale(1.04); }
      100% { transform: translateX(-16px) scale(1); }
    }

    .arena.is-done .saitama-fist {
      animation: serious-strike 300ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    /* V-Wedge Atmospheric Parting Overlay inside the SVG at 100% */
    .v-split-group {
      opacity: 0;
      transition: opacity 90ms ease;
      pointer-events: none;
    }

    .arena.is-done .v-split-group {
      opacity: 1;
    }

    /* When parted at 100%, the unsplit center beam hides as the upper/lower split ribbons flare! */
    .arena.is-done .beam-unsplit {
      opacity: 0;
    }

    /* 2-frame B&W anime impact invert flash across the entire battle panel! */
    .bw-flash {
      position: absolute;
      inset: 0;
      background: #ffffff;
      mix-blend-mode: difference;
      opacity: 0;
      pointer-events: none;
      z-index: 9;
    }

    @keyframes flash-bw {
      0%, 55% { opacity: 1; }
      100%    { opacity: 0; }
    }

    .bw-flash.is-flashing {
      animation: flash-bw 110ms steps(2) forwards;
    }

    @keyframes arena-jolt {
      0%   { transform: scale(1); }
      35%  { transform: scale(1.018, 0.975); }
      100% { transform: scale(1); }
    }

    .battle-frame.is-jolting {
      animation: arena-jolt 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Bottom Manga Battle Telemetry Caption */
    .foot-caption {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2px;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.6rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      color: #52525b;
    }

    .stage-call {
      color: #141416;
      font-weight: 700;
    }

    .arena.is-done .stage-call {
      color: #c92a2a;
    }
  </style>

  <button class="arena" type="button" aria-label="Lord Boros Meteoric Burst Progress — click to surge or replay">
    <span class="hud">
      <span class="phase-badge">
        <span class="eye-pip" aria-hidden="true"></span>
        <span class="mode-title">BOROS · ARMOR SEALED</span>
      </span>
      <span class="hud-right">
        <span class="boost-tag">⚡ TAP +18% SURGE</span>
        <span class="pct-readout">32%</span>
      </span>
    </span>

    <span class="battle-frame">
      <span class="speed-bg" aria-hidden="true"></span>

      <!-- Left: Boros's 4-Plate Armor-Sealed Cyclops Chest Core -->
      <span class="boros-zone" aria-hidden="true">
        <span class="orb-wrap">
          <span class="armor-plate ap-tl"></span>
          <span class="armor-plate ap-tr"></span>
          <span class="armor-plate ap-bl"></span>
          <span class="armor-plate ap-br"></span>

          <span class="cyclops-eye">
            <span class="iris"><span class="slit"></span></span>
            <svg class="orb-cracks" viewBox="0 0 52 52">
              <path d="M26 4 L23 19 L10 25 M23 19 L31 30 L26 48 M31 30 L45 34" fill="none" stroke="#141416" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
        </span>
      </span>

      <!-- Center-to-Right: Roaring Energy Cannon vs. Saitama's Serious Punch V-Split -->
      <svg class="clash-svg" viewBox="0 0 340 112" preserveAspectRatio="none" aria-hidden="true">
        <!-- Faint target guide rail -->
        <line x1="0" y1="56" x2="286" y2="56" stroke="#d4d4d8" stroke-width="2" stroke-dasharray="5 5" />

        <!-- Live Roaring Plasma Cannon (0 -> 99%) -->
        <g class="beam-unsplit">
          <!-- Muzzle vertical shock oval right at Boros's core -->
          <ellipse class="muzzle-ring" cx="4" cy="56" rx="5" ry="18" fill="#ffffff" stroke="#141416" stroke-width="2.4" />
          <!-- Outer ink-bordered plasma cone -->
          <path class="beam-cone" d="M 4 46 L 90 50 L 90 62 L 4 66 Z" fill="var(--beam-main)" stroke="#141416" stroke-width="2.6" stroke-linejoin="round" />
          <!-- White-hot inner laser core -->
          <path class="beam-core" d="M 4 52 L 88 54 L 88 58 L 4 60 Z" fill="#ffffff" />
          <!-- Helical swirling energy wave + live crackling lightning spine -->
          <path class="beam-helix" d="" fill="none" stroke="#141416" stroke-width="2" stroke-linecap="round" opacity="0.55" />
          <path class="beam-bolt" d="" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Leading blazing plasma fireball head -->
          <circle class="beam-head" cx="90" cy="56" r="10" fill="#ffffff" stroke="#141416" stroke-width="2.6" />
        </g>

        <!-- 100% CLIMAX: Saitama's Serious Punch V-Wedge Splitting the Roaring Cannon & Clouds in Half! -->
        <g class="v-split-group">
          <!-- Upper & lower deflected beam halves blasted apart in a giant V! -->
          <path d="M 4 47 L 130 34 L 274 6 L 274 20 L 140 46 L 4 54 Z" fill="#10b981" stroke="#141416" stroke-width="2.5" stroke-linejoin="round" />
          <path d="M 4 58 L 140 66 L 274 92 L 274 106 L 130 78 L 4 65 Z" fill="#10b981" stroke="#141416" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Pure white atmospheric V-parted sky shockwave corridor -->
          <polygon points="278,56 16,12 16,100" fill="#ffffff" opacity="0.92" />
          <!-- Razor-sharp Serious Punch V-shockwave lines -->
          <polyline points="18,14 278,56 18,98" fill="none" stroke="#141416" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" />
          <line x1="274" y1="56" x2="36" y2="26" stroke="#c92a2a" stroke-width="2.2" stroke-linecap="round" />
          <line x1="274" y1="56" x2="36" y2="86" stroke="#facc15" stroke-width="2.2" stroke-linecap="round" />
          <line x1="270" y1="56" x2="10" y2="56" stroke="#141416" stroke-width="2" stroke-dasharray="9 6" />
        </g>

        <!-- Far-Right: Saitama's Poised Red Hero Glove (facing LEFT toward the incoming beam!) -->
        <g class="saitama-fist">
          <!-- Yellow wrist cuff -->
          <rect x="319" y="45" width="7" height="22" rx="2" fill="#facc15" stroke="#141416" stroke-width="2.5" />
          <rect x="325" y="46" width="8" height="20" rx="2.5" fill="#7f1d1d" stroke="#141416" stroke-width="2.5" />
          <!-- Left-facing crimson glove body -->
          <path
            d="M320 43 Q320 35 310 35 L296 35 Q286 35 286 46 L286 66 Q286 77 296 77 L310 77 Q320 77 320 69 Z"
            fill="#c92a2a"
            stroke="#141416"
            stroke-width="2.8"
            stroke-linejoin="round"
          />
          <!-- Knuckle creases on the left striking face -->
          <path d="M294 42 L294 51 M294 59 L294 68" stroke="#141416" stroke-width="2.2" stroke-linecap="round" />
          <!-- Tucked thumb -->
          <path d="M315 62 Q309 56 301 59 Q297 62 300 68 Q307 72 315 67 Z" fill="#c92a2a" stroke="#141416" stroke-width="2.2" />
          <!-- White comic highlight -->
          <path d="M312 40 Q304 39 298 41" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.9" />
        </g>
      </svg>

      <span class="bw-flash" aria-hidden="true"></span>
    </span>

    <span class="foot-caption">
      <span class="armor-readout">SEAL PLATES: 4/4 INTACT</span>
      <span class="stage-call">COLLAPSING STAR CHARGING</span>
    </span>
  </button>
`;

export class OpProgress extends HTMLElement {
  private arena: HTMLButtonElement;
  private battleFrame: HTMLSpanElement;
  private modeTitleEl: HTMLSpanElement;
  private boostTagEl: HTMLSpanElement;
  private pctEl: HTMLSpanElement;
  private armorReadoutEl: HTMLSpanElement;
  private stageCallEl: HTMLSpanElement;
  private bwFlash: HTMLSpanElement;

  private beamCone: SVGPathElement;
  private beamCore: SVGPathElement;
  private beamHelix: SVGPathElement;
  private beamBolt: SVGPathElement;
  private beamHead: SVGCircleElement;
  private muzzleRing: SVGEllipseElement;

  private value = 28;
  private boost = 0;
  private charging = false;
  private rafId: number | null = null;
  private startTimer: number | null = null;
  private lastBoltTime = 0;
  private runs = 0;
  private silentRun = true;
  private userInteracted = false;
  private armorShatteredFxFired = false;
  private io: IntersectionObserver | null = null;
  private hasAutoStarted = false;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.arena = root.querySelector('.arena')!;
    this.battleFrame = root.querySelector('.battle-frame')!;
    this.modeTitleEl = root.querySelector('.mode-title')!;
    this.boostTagEl = root.querySelector('.boost-tag')!;
    this.pctEl = root.querySelector('.pct-readout')!;
    this.armorReadoutEl = root.querySelector('.armor-readout')!;
    this.stageCallEl = root.querySelector('.stage-call')!;
    this.bwFlash = root.querySelector('.bw-flash')!;

    this.beamCone = root.querySelector('.beam-cone')!;
    this.beamCore = root.querySelector('.beam-core')!;
    this.beamHelix = root.querySelector('.beam-helix')!;
    this.beamBolt = root.querySelector('.beam-bolt')!;
    this.beamHead = root.querySelector('.beam-head')!;
    this.muzzleRing = root.querySelector('.muzzle-ring')!;
  }

  connectedCallback(): void {
    this.arena.addEventListener('click', this.onClick);
    this.arena.addEventListener('mouseenter', this.onEnter);
    this.arena.addEventListener('mousemove', this.onMove);
    this.arena.addEventListener('mouseleave', this.onLeave);

    if (this.getAttribute('autoplay') !== 'false') {
      this.value = 28;
      this.renderArena(performance.now(), true);

      if (typeof IntersectionObserver !== 'undefined') {
        this.io = new IntersectionObserver(
          (entries) => {
            if (this.hasAutoStarted) return;
            if (entries.some((entry) => entry.isIntersecting)) {
              this.hasAutoStarted = true;
              this.io?.disconnect();
              this.io = null;
              this.startTimer = window.setTimeout(() => this.startRun(true, 0), 180);
            }
          },
          { threshold: 0.25 },
        );
        this.io.observe(this);
      } else {
        this.startTimer = window.setTimeout(() => this.startRun(true, 0), 320);
      }
    } else {
      this.renderArena(performance.now(), true);
    }
  }

  disconnectedCallback(): void {
    this.arena.removeEventListener('click', this.onClick);
    this.arena.removeEventListener('mouseenter', this.onEnter);
    this.arena.removeEventListener('mousemove', this.onMove);
    this.arena.removeEventListener('mouseleave', this.onLeave);
    this.io?.disconnect();
    this.io = null;
    this.clearTimers();
  }

  private clearTimers(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.startTimer !== null) {
      window.clearTimeout(this.startTimer);
      this.startTimer = null;
    }
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.battleFrame.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.left + 48, rect.top + 14, { count: 3, radius: 13, color: '#c92a2a' }));
  };

  private onMove = (e: MouseEvent): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.battleFrame.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.2) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    // Boros's cyclops pupil tracks your cursor live!
    const ex = Math.max(-5, Math.min(6, nx * 4.5));
    const ey = Math.max(-5, Math.min(5, ny * 4.5));
    this.arena.style.setProperty('--ex', `${ex.toFixed(1)}px`);
    this.arena.style.setProperty('--ey', `${ey.toFixed(1)}px`);

    const now = performance.now();
    if (!this.charging && !this.arena.classList.contains('is-done') && now - this.lastBoltTime > 70) {
      this.lastBoltTime = now;
      this.renderArena(now, true);
    }
  };

  private onLeave = (): void => {
    this.arena.style.setProperty('--ex', '0px');
    this.arena.style.setProperty('--ey', '0px');
  };

  private onClick = (e: MouseEvent): void => {
    if (this.hasAttribute('disabled')) return;
    this.userInteracted = true;

    // Mid-charge click = +18% Meteoric Surge!
    if (this.charging && this.value < 100) {
      this.boost = Math.min(100, this.boost + 18);
      this.silentRun = false;
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.battleFrame.classList.remove('is-jolting');
        void this.battleFrame.offsetWidth;
        this.battleFrame.classList.add('is-jolting');

        fx.playTick(Math.min(1, (this.value + 18) / 100));
        fx.add(shockwaveRing(e.clientX, e.clientY, { startRadius: 6, endRadius: 40, duration: 0.2, color: '#facc15', lineWidth: 2.5 }));
      }
      return;
    }

    this.startRun(false, 0);
  };

  public startRun(silent = false, initialValue = 0): void {
    this.clearTimers();
    this.silentRun = silent;
    if (!silent) this.userInteracted = true;
    this.charging = true;
    this.value = initialValue;
    this.boost = 0;
    this.armorShatteredFxFired = initialValue >= 35;
    this.arena.classList.remove('is-done', 'phase-yellow', 'phase-green', 'armor-broken');
    this.boostTagEl.textContent = '⚡ TAP +18% SURGE';
    this.renderArena(performance.now(), true);
    this.dispatchEvent(new CustomEvent('start', { bubbles: true }));

    const duration = silent ? 4400 : 2900;
    const start = performance.now();
    let lastBucket = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const surgeWave = Math.sin(t * Math.PI * 3) * (1 - t) * 4;
      const base = Math.max(initialValue, initialValue + t * (100 - initialValue) + surgeWave);
      this.value = Math.min(100, base + this.boost);

      const refreshLightning = !reduced && now - this.lastBoltTime > 55;
      if (refreshLightning) this.lastBoltTime = now;
      this.renderArena(now, refreshLightning);

      // Fire crisp armor-shatter sparks the instant Boros crosses 35%!
      if (!this.armorShatteredFxFired && this.value >= 35) {
        this.armorShatteredFxFired = true;
        if (!reduced) {
          const rect = this.battleFrame.getBoundingClientRect();
          const visible = rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden;
          if (visible) {
            if (!this.silentRun) fx.playTick(0.55);
            fx.addMany(crackBolts(rect.left + 48, rect.top + rect.height / 2, { count: 4, length: 28, duration: 0.22, color: '#facc15' }));
          }
        }
      }

      const bucket = Math.floor(this.value / 20);
      if (bucket > lastBucket && bucket < 5) {
        lastBucket = bucket;
        if (!this.silentRun && !reduced) fx.playTick(0.35 + bucket * 0.14);
      }

      if (this.value < 100) {
        this.rafId = requestAnimationFrame(step);
        return;
      }

      // ================= 100% CLIMAX: SERIOUS PUNCH V-SPLIT! =================
      this.rafId = null;
      this.charging = false;
      this.value = 100;
      this.runs += 1;
      this.arena.classList.add('is-done');
      this.boostTagEl.textContent = '↻ TAP REPLAY';
      this.renderArena(now, false);

      const rect = this.battleFrame.getBoundingClientRect();
      const visible = rect.bottom > 0 && rect.top < window.innerHeight && !document.hidden;
      if (!reduced && visible) {
        if (!this.silentRun) fx.playPunch();
        this.bwFlash.classList.remove('is-flashing');
        void this.bwFlash.offsetWidth;
        this.bwFlash.classList.add('is-flashing');
        fx.shake(this.battleFrame, 4, 200);

        const fistX = rect.right - 38;
        const fistY = rect.top + rect.height / 2;
        fx.add(shockwaveRing(fistX, fistY, { startRadius: 10, endRadius: 72, duration: 0.26, color: '#141416', lineWidth: 3.4 }));
        fx.addMany(seriousVParting(fistX, fistY));
      }

      this.dispatchEvent(new CustomEvent('done', { detail: { runs: this.runs }, bubbles: true }));

      // Keep first-time demo gently alive until user clicks
      if (!this.userInteracted && this.getAttribute('autoplay') !== 'false') {
        this.startTimer = window.setTimeout(() => {
          if (!this.userInteracted && !document.hidden) {
            this.startRun(true, 0);
          }
        }, 1900);
      }
    };

    this.rafId = requestAnimationFrame(step);
  }

  private renderArena(now: number, updateBolts: boolean): void {
    const p = Math.max(0, Math.min(100, this.value));
    const ratio = p / 100;
    this.pctEl.textContent = `${Math.round(p)}%`;

    const armorBroken = p >= 35;
    const isYellow = p >= 35 && p < 73;
    const isGreen = p >= 73;

    this.arena.classList.toggle('armor-broken', armorBroken);
    this.arena.classList.toggle('phase-yellow', isYellow);
    this.arena.classList.toggle('phase-green', isGreen);

    if (p >= 100) {
      this.modeTitleEl.textContent = 'SERIOUS PUNCH · V-SPLIT!';
      this.armorReadoutEl.textContent = 'BOROS CORE: SHATTERED';
      this.stageCallEl.textContent = 'BEAM & SKY PARTED IN V-WEDGE!';
      return;
    }

    if (isGreen) {
      this.modeTitleEl.textContent = 'BOROS · METEORIC BURST!';
      this.armorReadoutEl.textContent = 'LIMITER: VAPORIZED';
      this.stageCallEl.textContent = 'COLLAPSING STAR ROARING CANNON!';
    } else if (isYellow) {
      this.modeTitleEl.textContent = 'BOROS · ARMOR SHATTERED';
      this.armorReadoutEl.textContent = 'SEAL PLATES: BROKEN OFF';
      this.stageCallEl.textContent = 'TRUE POWER UNLEASHED';
    } else {
      this.modeTitleEl.textContent = 'BOROS · ARMOR SEALED';
      this.armorReadoutEl.textContent = 'SEAL PLATES: 4/4 INTACT';
      this.stageCallEl.textContent = 'PRESSURIZING CHEST CORE...';
    }

    // Update live Roaring Cannon SVG geometry stretching from x=4 -> x=BEAM_MAX_X
    const endX = Math.max(16, 8 + ratio * (BEAM_MAX_X - 8));
    const halfBase = 8 + ratio * 13; // Beam widens dramatically in Meteoric Burst!
    const halfTip = 4 + ratio * 8;

    this.muzzleRing.setAttribute('ry', (14 + ratio * 12).toFixed(1));
    this.beamCone.setAttribute(
      'd',
      `M 4 ${(56 - halfBase).toFixed(1)} L ${endX.toFixed(1)} ${(56 - halfTip).toFixed(1)} L ${endX.toFixed(1)} ${(56 + halfTip).toFixed(1)} L 4 ${(56 + halfBase).toFixed(1)} Z`,
    );
    this.beamCore.setAttribute(
      'd',
      `M 4 ${(56 - halfBase * 0.42).toFixed(1)} L ${(endX - 2).toFixed(1)} ${(56 - halfTip * 0.42).toFixed(1)} L ${(endX - 2).toFixed(1)} ${(56 + halfTip * 0.42).toFixed(1)} L 4 ${(56 + halfBase * 0.42).toFixed(1)} Z`,
    );
    this.beamHead.setAttribute('cx', endX.toFixed(1));
    this.beamHead.setAttribute('r', (6.5 + ratio * 6.5).toFixed(1));

    // Animated helical energy wave spiraling along the beam
    const segs = Math.max(4, Math.round(4 + ratio * 12));
    const dx = (endX - 6) / segs;
    const phase = now * 0.018;
    let hd = `M 6 56`;
    for (let i = 1; i <= segs; i++) {
      const x = 6 + i * dx;
      const amp = (halfBase * 0.72) * (1 - (i / segs) * 0.3);
      const y = 56 + Math.sin(phase + i * 1.15) * amp;
      hd += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    this.beamHelix.setAttribute('d', hd);

    if (updateBolts) {
      let bd = `M 6 56`;
      for (let i = 1; i < segs; i++) {
        const x = 6 + i * dx;
        const jitter = (Math.random() - 0.5) * 2 * (halfBase * 0.85);
        bd += ` L ${x.toFixed(1)} ${(56 + jitter).toFixed(1)}`;
      }
      bd += ` L ${endX.toFixed(1)} 56`;
      this.beamBolt.setAttribute('d', bd);
    }
  }
}

if (!customElements.get('op-progress')) {
  customElements.define('op-progress', OpProgress);
}
