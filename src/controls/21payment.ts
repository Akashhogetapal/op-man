/**
 * Control #21 — <op-payment>
 * Apple-Caliber Spatial Biometric & Payment Verification Centerpiece ("VERIFY" -> "VERIFIED").
 *
 * Choreography:
 *   1. Resting: Minimalist architectural capsule with a 96x96 multi-ring optical
 *      biometric emblem (Face-ID corner brackets, 36 radial precision ticks, cursor-reactive
 *      wireframe sphere) and clean "VERIFY" trigger.
 *   2. Scanning (~760ms): Capsule morphs smoothly into an obsidian Dynamic-Island scan
 *      chamber; 3D latitude/longitude biometric arcs rotate at 60 FPS while an optical
 *      laser plane sweeps across and a 360° liquid emerald ring closes around the perimeter.
 *   3. Verified: The wireframe collapses and blooms into a big 92x92 precision emerald
 *      medallion as a continuous Apple-Pay-style vector checkmark draws itself smoothly
 *      beside oversized, razor-clean "VERIFIED" display typography.
 *
 * Events:
 *   verify        CustomEvent<{ verified: boolean; txId: string }>
 */

import { fx, hoverTicks, paymentVerifiedBurst } from '../core/fx';

// Pre-build 36 radial precision watch/optical ticks around (50, 50)
const TICKS_SVG = Array.from({ length: 36 }, (_, i) => {
  const deg = i * 10;
  const major = i % 3 === 0;
  const y1 = major ? 4.5 : 6.2;
  const y2 = 9.5;
  return `<line class="tick" data-idx="${i}" x1="50" y1="${y1}" x2="50" y2="${y2}" transform="rotate(${deg} 50 50)" />`;
}).join('');

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
    }

    :host {
      display: block;
      width: 100%;
      min-width: 0;
      max-width: 720px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .vault {
      position: relative;
      width: 100%;
      min-height: 164px;
      padding: 1.45rem 1.85rem;
      border-radius: 28px;
      border: 2.5px solid #141416;
      background: #ffffff;
      color: #141416;
      box-shadow: 0 12px 32px -12px rgba(20, 20, 22, 0.14), 5px 5px 0 #141416;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      overflow: hidden;
      transition:
        background-color 320ms cubic-bezier(0.22, 1, 0.36, 1),
        color 280ms ease,
        border-color 280ms ease,
        box-shadow 340ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 340ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    /* Phase 1: Dynamic Island obsidian biometric scan chamber */
    .vault.is-scanning {
      background: #101013;
      color: #ffffff;
      border-color: #101013;
      box-shadow: 0 20px 44px -12px rgba(16, 185, 129, 0.32), 0 0 0 2px #10b981;
      transform: scale(0.988);
    }

    /* Phase 2: Big minimalist architectural VERIFIED masterpiece */
    .vault.is-verified {
      background: #ffffff;
      color: #141416;
      border-color: #141416;
      box-shadow: 0 18px 42px -14px rgba(16, 185, 129, 0.28), 6px 6px 0 #10b981;
      animation: island-bloom 440ms cubic-bezier(0.22, 1.4, 0.36, 1);
    }

    @keyframes island-bloom {
      0%   { transform: scale(0.96); }
      52%  { transform: scale(1.018); }
      100% { transform: scale(1); }
    }

    /* Soft ambient emerald aura behind the biometric ring */
    .aura {
      position: absolute;
      left: 24px;
      top: 50%;
      width: 148px;
      height: 148px;
      margin-top: -74px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(16, 185, 129, 0.22) 0%, rgba(16, 185, 129, 0) 70%);
      opacity: 0;
      pointer-events: none;
      transition: opacity 320ms ease, transform 420ms ease;
    }

    .vault.is-scanning .aura {
      opacity: 0.9;
      transform: scale(1.18);
    }

    .vault.is-verified .aura {
      opacity: 1;
      transform: scale(1.35);
    }

    .left-cluster {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      gap: 1.4rem;
      min-width: 0;
      flex: 1;
    }

    /* ==================== 96x96 PRECISION OPTICAL BIOMETRIC RING ==================== */
    .orb-wrap {
      position: relative;
      width: 96px;
      height: 96px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
    }

    .orb-svg {
      width: 96px;
      height: 96px;
      display: block;
      overflow: visible;
    }

    .tick {
      stroke: #d4d4d8;
      stroke-width: 1.35;
      stroke-linecap: round;
      transition: stroke 120ms ease, stroke-width 120ms ease;
    }

    .vault.is-scanning .tick {
      stroke: #27272a;
    }

    .tick.is-lit {
      stroke: #10b981;
      stroke-width: 1.9;
    }

    .vault.is-verified .tick {
      stroke: #a7f3d0;
    }

    /* Outer track & 360° Apple-Pay liquid emerald progress ring */
    .ring-track {
      fill: none;
      stroke: #f4f4f5;
      stroke-width: 3.2;
      transition: stroke 240ms ease;
    }

    .vault.is-scanning .ring-track {
      stroke: #27272a;
    }

    .ring-progress {
      fill: none;
      stroke: #10b981;
      stroke-width: 4;
      stroke-linecap: round;
      stroke-dasharray: 239;
      stroke-dashoffset: 239;
      transform: rotate(-90deg);
      transform-origin: 50px 50px;
      transition: stroke-width 240ms ease;
    }

    .vault.is-verified .ring-progress {
      stroke-dashoffset: 0 !important;
      stroke-width: 4.5;
    }

    /* Face-ID optical framing brackets + 3D biometric sphere */
    .bio-group {
      transform-origin: 50px 50px;
      transition: opacity 220ms ease, transform 340ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    .vault:hover:not(.is-scanning):not(.is-verified) .bio-group {
      transform: scale(1.05);
    }

    .vault.is-scanning .bio-brackets {
      animation: brackets-lock 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
      transform-origin: 50px 50px;
    }

    @keyframes brackets-lock {
      0%   { transform: scale(1) rotate(0deg); }
      35%  { transform: scale(0.9) rotate(45deg); }
      100% { transform: scale(0.94) rotate(90deg); }
    }

    .bracket {
      fill: none;
      stroke: #141416;
      stroke-width: 2.6;
      stroke-linecap: round;
      stroke-linejoin: round;
      transition: stroke 220ms ease;
    }

    .vault.is-scanning .bracket {
      stroke: #10b981;
    }

    .mesh-line {
      fill: none;
      stroke: #52525b;
      stroke-width: 1.35;
      transition: stroke 220ms ease;
    }

    .vault.is-scanning .mesh-line {
      stroke: rgba(16, 185, 129, 0.82);
    }

    .core-node {
      fill: #141416;
      transition: fill 220ms ease;
    }

    .vault.is-scanning .core-node {
      fill: #facc15;
    }

    /* Optical horizontal laser bar sweeping inside the ring during Phase 1 */
    .scan-beam {
      stroke: #facc15;
      stroke-width: 2.2;
      stroke-linecap: round;
      opacity: 0;
    }

    .vault.is-scanning .scan-beam {
      opacity: 1;
    }

    .vault.is-verified .bio-group {
      opacity: 0;
      transform: scale(0.35);
      pointer-events: none;
    }

    /* Phase 2: Solid Emerald Medallion + Continuous Self-Drawing Checkmark */
    .verified-seal {
      transform-origin: 50px 50px;
      opacity: 0;
      transform: scale(0.4);
      transition:
        opacity 220ms ease,
        transform 380ms cubic-bezier(0.22, 1.45, 0.36, 1);
    }

    .vault.is-verified .verified-seal {
      opacity: 1;
      transform: scale(1);
    }

    .seal-disc {
      fill: #10b981;
      stroke: #141416;
      stroke-width: 2.8;
    }

    .check-stroke {
      fill: none;
      stroke: #ffffff;
      stroke-width: 5.2;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 46;
      stroke-dashoffset: 46;
    }

    .vault.is-verified .check-stroke {
      animation: apple-check-draw 380ms 90ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes apple-check-draw {
      to { stroke-dashoffset: 0; }
    }

    /* ==================== ARCHITECTURAL TYPOGRAPHY LOCKUP ==================== */
    .copy-stack {
      display: flex;
      flex-direction: column;
      gap: 0.28rem;
      min-width: 0;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 600;
      letter-spacing: 0.1em;
      color: #52525b;
      text-transform: uppercase;
      transition: color 220ms ease;
    }

    .eyebrow-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #a1a1aa;
      transition: background-color 220ms ease, box-shadow 220ms ease;
    }

    .vault.is-scanning .eyebrow {
      color: #a7f3d0;
    }

    .vault.is-scanning .eyebrow-dot {
      background: #facc15;
      box-shadow: 0 0 8px #facc15;
    }

    .vault.is-verified .eyebrow {
      color: #047857;
      font-weight: 700;
    }

    .vault.is-verified .eyebrow-dot {
      background: #10b981;
    }

    .headline-wrap {
      display: flex;
      align-items: baseline;
      gap: 0.7rem;
      flex-wrap: wrap;
    }

    /*Resting/Scanning title*/
    .state-title {
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: inherit;
    }

    .vault.is-verified .state-title {
      display: none;
    }

    /* Big-Size Centerpiece "VERIFIED" Wordmark (hidden until verified) */
    .verified-word {
      display: none;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: clamp(2.05rem, 4.4vw, 2.95rem);
      line-height: 0.94;
      letter-spacing: -0.03em;
      color: #141416;
      animation: word-glide 380ms cubic-bezier(0.22, 1.3, 0.36, 1);
    }

    .vault.is-verified .verified-word {
      display: inline-block;
    }

    @keyframes word-glide {
      0%   { opacity: 0; color: #10b981; transform: translateY(10px) scale(0.96); }
      45%  { opacity: 1; color: #10b981; }
      100% { opacity: 1; color: #141416; transform: translateY(0) scale(1); }
    }

    .sub-caption {
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 0.82rem;
      font-weight: 500;
      color: #52525b;
      transition: color 220ms ease;
    }

    .vault.is-scanning .sub-caption {
      color: #a1a1aa;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.76rem;
    }

    .vault.is-verified .sub-caption {
      color: #3f3f46;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.74rem;
      font-weight: 600;
    }

    /* ==================== MINIMALIST TACTILE ACTION PILLS ==================== */
    .action-slot {
      position: relative;
      z-index: 2;
      flex-shrink: 0;
      display: flex;
      align-items: center;
    }

    .pay-btn {
      appearance: none;
      min-height: 52px;
      padding: 0.72rem 1.55rem;
      border-radius: 999px;
      border: 2.2px solid #141416;
      background: #141416;
      color: #ffffff;
      box-shadow: 0 6px 16px rgba(20, 20, 22, 0.16), 3.5px 3.5px 0 #facc15;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 0.88rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.55rem;
      cursor: pointer;
      outline: none;
      white-space: nowrap;
      transition:
        transform 150ms cubic-bezier(0.22, 1.35, 0.36, 1),
        background-color 150ms ease,
        color 150ms ease,
        box-shadow 150ms ease,
        opacity 180ms ease;
    }

    .pay-btn:hover:not(:disabled) {
      background: #10b981;
      color: #141416;
      transform: translateY(-2px);
      box-shadow: 0 10px 22px rgba(16, 185, 129, 0.25), 4px 4px 0 #141416;
    }

    .pay-btn:active:not(:disabled) {
      transform: translateY(1px) scale(0.98);
    }

    .pay-btn:focus-visible,
    .again-btn:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 3px;
    }

    .vault.is-scanning .pay-btn {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(16, 185, 129, 0.55);
      color: #10b981;
      box-shadow: none;
      cursor: default;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-variant-numeric: tabular-nums;
    }

    .vault.is-verified .pay-btn {
      display: none;
    }

    .btn-icon {
      width: 17px;
      height: 17px;
      display: block;
      flex-shrink: 0;
    }

    .again-btn {
      display: none;
      appearance: none;
      min-height: 46px;
      padding: 0.55rem 1.1rem;
      border-radius: 999px;
      border: 2px solid #141416;
      background: #fafafa;
      color: #141416;
      box-shadow: 2.5px 2.5px 0 #141416;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      outline: none;
      white-space: nowrap;
      transition: transform 130ms ease, background-color 130ms ease, box-shadow 130ms ease;
    }

    .vault.is-verified .again-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.38rem;
    }

    .again-btn:hover {
      background: #facc15;
      transform: translateY(-1px);
      box-shadow: 3.5px 3.5px 0 #141416;
    }

    @media (max-width: 640px) {
      .vault {
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 1.35rem 1.1rem;
        border-radius: 22px;
        gap: 1.1rem;
      }

      .left-cluster {
        flex-direction: column;
        align-items: center;
        gap: 0.9rem;
      }

      .eyebrow {
        justify-content: center;
      }

      .headline-wrap {
        justify-content: center;
      }

      .action-slot,
      .pay-btn,
      .again-btn {
        width: 100%;
        justify-content: center;
      }

      .aura {
        left: 50%;
        top: 64px;
        margin-left: -74px;
        margin-top: -74px;
      }
    }
  </style>

  <div class="vault">
    <div class="aura" aria-hidden="true"></div>

    <div class="left-cluster">
      <!-- 96x96 Apple-Style Spatial Biometric Optical Ring -->
      <div class="orb-wrap" aria-hidden="true">
        <svg class="orb-svg" viewBox="0 0 100 100">
          <!-- 36 Precision Radial Dial Ticks -->
          <g class="ticks-ring">${TICKS_SVG}</g>

          <!-- Circular Ring Track + 360° Liquid Emerald Progress Arc -->
          <circle class="ring-track" cx="50" cy="50" r="38" />
          <circle class="ring-progress" cx="50" cy="50" r="38" />

          <!-- Biometric Optical Mesh & Rounded Face-ID Corner Brackets -->
          <g class="bio-group">
            <g class="mesh-group">
              <circle class="mesh-line" cx="50" cy="50" r="21" />
              <ellipse class="mesh-line mesh-lat" cx="50" cy="50" rx="21" ry="8.5" />
              <ellipse class="mesh-line mesh-lon" cx="50" cy="50" rx="8.5" ry="21" />
              <circle class="core-node" cx="50" cy="50" r="2.8" />
            </g>
            <line class="scan-beam" x1="27" y1="50" x2="73" y2="50" />
            <g class="bio-brackets">
              <path class="bracket" d="M26 36 V29 A3 3 0 0 1 29 26 H36" />
              <path class="bracket" d="M64 26 H71 A3 3 0 0 1 74 29 V36" />
              <path class="bracket" d="M74 64 V71 A3 3 0 0 1 71 74 H64" />
              <path class="bracket" d="M36 74 H29 A3 3 0 0 1 26 71 V64" />
            </g>
          </g>

          <!-- Phase 2: Solid Emerald Verification Medallion + Self-Drawing Checkmark -->
          <g class="verified-seal">
            <circle class="seal-disc" cx="50" cy="50" r="31" />
            <path class="check-stroke" d="M36.5 51 L46 60.5 L64.5 40.5" />
          </g>
        </svg>
      </div>

      <!-- Minimalist Architectural Copy & Big "VERIFIED" Reveal -->
      <div class="copy-stack" aria-live="polite">
        <span class="eyebrow">
          <span class="eyebrow-dot" aria-hidden="true"></span>
          <span class="eyebrow-text">BIOMETRIC · PASSKEY</span>
        </span>
        <div class="headline-wrap">
          <span class="state-title">Ready to Verify</span>
          <span class="verified-word">VERIFIED</span>
        </div>
        <span class="sub-caption">Instant cryptographic &amp; biometric confirmation</span>
      </div>
    </div>

    <div class="action-slot">
      <button class="pay-btn" type="button">
        <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
        <span class="pay-label">VERIFY</span>
      </button>
      <button class="again-btn" type="button">↻ Verify Again</button>
    </div>
  </div>
`;

const CIRCUMFERENCE = 239; // 2 * Math.PI * 38

export class OpPayment extends HTMLElement {
  private vault: HTMLDivElement;
  private payBtn: HTMLButtonElement;
  private payLabel: HTMLSpanElement;
  private againBtn: HTMLButtonElement;
  private eyebrowText: HTMLSpanElement;
  private stateTitle: HTMLSpanElement;
  private subCaption: HTMLSpanElement;
  private ringProgress: SVGCircleElement;
  private meshLat: SVGEllipseElement;
  private meshLon: SVGEllipseElement;
  private meshGroup: SVGGElement;
  private scanBeam: SVGLineElement;
  private ticks: NodeListOf<SVGLineElement>;

  private scanning = false;
  private verified = false;
  private scanRaf: number | null = null;
  private txCounter = 9941;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.vault = root.querySelector('.vault')!;
    this.payBtn = root.querySelector('.pay-btn')!;
    this.payLabel = root.querySelector('.pay-label')!;
    this.againBtn = root.querySelector('.again-btn')!;
    this.eyebrowText = root.querySelector('.eyebrow-text')!;
    this.stateTitle = root.querySelector('.state-title')!;
    this.subCaption = root.querySelector('.sub-caption')!;
    this.ringProgress = root.querySelector('.ring-progress')!;
    this.meshLat = root.querySelector('.mesh-lat')!;
    this.meshLon = root.querySelector('.mesh-lon')!;
    this.meshGroup = root.querySelector('.mesh-group')!;
    this.scanBeam = root.querySelector('.scan-beam')!;
    this.ticks = root.querySelectorAll('.tick');
  }

  connectedCallback(): void {
    this.payBtn.addEventListener('click', this.startVerify);
    this.payBtn.addEventListener('mouseenter', this.onEnter);
    this.againBtn.addEventListener('click', this.onAgain);
    this.vault.addEventListener('pointermove', this.onPointerMove);
    this.vault.addEventListener('pointerleave', this.onPointerLeave);
  }

  disconnectedCallback(): void {
    this.payBtn.removeEventListener('click', this.startVerify);
    this.payBtn.removeEventListener('mouseenter', this.onEnter);
    this.againBtn.removeEventListener('click', this.onAgain);
    this.vault.removeEventListener('pointermove', this.onPointerMove);
    this.vault.removeEventListener('pointerleave', this.onPointerLeave);
    this.stopScanRaf();
  }

  public replay = (): void => {
    this.reset(true);
    window.setTimeout(() => this.startVerify(), 50);
  };

  public reset = (silent = false): void => {
    this.stopScanRaf();
    this.scanning = false;
    this.verified = false;
    this.vault.classList.remove('is-scanning', 'is-verified');
    this.payBtn.disabled = false;
    this.payLabel.textContent = 'VERIFY';
    this.eyebrowText.textContent = 'BIOMETRIC · PASSKEY';
    this.stateTitle.textContent = 'Ready to Verify';
    this.subCaption.textContent = 'Instant cryptographic & biometric confirmation';
    this.ringProgress.style.strokeDashoffset = String(CIRCUMFERENCE);
    this.meshLat.setAttribute('ry', '8.5');
    this.meshLon.setAttribute('rx', '8.5');
    this.ticks.forEach((t) => t.classList.remove('is-lit'));

    if (!silent) {
      fx.playTick(0.42);
      this.dispatchEvent(
        new CustomEvent('verify', {
          detail: { verified: false, txId: '' },
          bubbles: true,
        }),
      );
    }
  };

  private onAgain = (): void => {
    this.reset(false);
  };

  private stopScanRaf(): void {
    if (this.scanRaf !== null) {
      cancelAnimationFrame(this.scanRaf);
      this.scanRaf = null;
    }
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (this.scanning || this.verified || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = this.vault.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    this.meshGroup.style.transform = `translate(${(nx * 2.5).toFixed(1)}px, ${(ny * 2.5).toFixed(1)}px)`;
  };

  private onPointerLeave = (): void => {
    this.meshGroup.style.transform = '';
  };

  private onEnter = (): void => {
    if (this.scanning || this.verified || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = this.payBtn.getBoundingClientRect();
    fx.addMany(hoverTicks(r.right - 12, r.top + 8, { count: 2, radius: 10, color: '#10b981' }));
  };

  private startVerify = (): void => {
    if (this.scanning || this.verified) return;
    this.scanning = true;
    this.stopScanRaf();
    this.meshGroup.style.transform = '';

    this.payBtn.disabled = true;
    this.vault.classList.remove('is-verified');
    this.vault.classList.add('is-scanning');
    this.eyebrowText.textContent = 'OPTICAL SCAN ACTIVE';
    this.stateTitle.textContent = 'Authenticating…';
    this.subCaption.textContent = 'MAPPING BIOMETRIC VECTOR · 256-BIT';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.finishVerified();
      return;
    }

    fx.playTick(0.5);
    const start = performance.now();
    const duration = 740;
    let midTickPlayed = false;

    const step = (now: number) => {
      const rawT = Math.min(1, (now - start) / duration);
      // Smooth Apple ease-in-out curve
      const ease = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

      // 1. 360° emerald liquid ring sweep
      this.ringProgress.style.strokeDashoffset = (CIRCUMFERENCE * (1 - ease)).toFixed(1);

      // 2. Illuminate the 36 radial precision ticks around the perimeter
      const litCount = Math.floor(ease * 36);
      this.ticks.forEach((tk, idx) => tk.classList.toggle('is-lit', idx < litCount));

      // 3. 3D rotating biometric sphere breathing + horizontal optical scan plane
      const phase = rawT * Math.PI * 2.4;
      const ry = 3 + Math.abs(Math.cos(phase)) * 16;
      const rx = 3 + Math.abs(Math.sin(phase)) * 16;
      this.meshLat.setAttribute('ry', ry.toFixed(1));
      this.meshLon.setAttribute('rx', rx.toFixed(1));

      const beamY = 50 + Math.sin(rawT * Math.PI * 2) * 18;
      this.scanBeam.setAttribute('y1', beamY.toFixed(1));
      this.scanBeam.setAttribute('y2', beamY.toFixed(1));

      // 4. Live tabular percentage inside the active capsule pill
      this.payLabel.textContent = `${Math.round(ease * 100)}%`;

      if (!midTickPlayed && rawT >= 0.52) {
        midTickPlayed = true;
        fx.playTick(0.78);
      }

      if (rawT < 1) {
        this.scanRaf = requestAnimationFrame(step);
      } else {
        this.scanRaf = null;
        this.finishVerified();
      }
    };

    this.scanRaf = requestAnimationFrame(step);
  };

  private finishVerified(): void {
    this.scanning = false;
    this.verified = true;
    this.txCounter += 1;
    const txId = `OPM-${this.txCounter}`;

    this.vault.classList.remove('is-scanning');
    this.vault.classList.add('is-verified');
    this.ticks.forEach((tk) => tk.classList.add('is-lit'));
    this.ringProgress.style.strokeDashoffset = '0';

    this.eyebrowText.textContent = 'CONFIRMED · SEALED';
    this.subCaption.textContent = `AUTH #${txId} · VERIFIED IN 0.74s`;

    this.dispatchEvent(
      new CustomEvent('verify', {
        detail: { verified: true, txId },
        bubbles: true,
      }),
    );

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playVerifiedChime();
      const orb = this.shadowRoot?.querySelector('.orb-wrap');
      const rect = (orb || this.vault).getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      fx.addMany(paymentVerifiedBurst(cx, cy));
    }
  }
}

if (!customElements.get('op-payment')) {
  customElements.define('op-payment', OpPayment);
}
