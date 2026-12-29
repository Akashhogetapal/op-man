/**
 * Control #21 — <op-payment>
 * Metal Knight / Hero HQ "Chrono-Vault Biometric Coin-Flip" Square Verification Box.
 *
 * Exact vertical square-box shape with a bold, high-contrast industrial-luxury UI:
 *   1. Resting: Matte-ink hardware vault header strip ("VAULT // 021" + 3 status LEDs)
 *      over a sculpted 118x118 Deep-Obsidian Biometric Medallion containing 5 glowing
 *      concentric Touch-ID / Passkey ridges + 4 cardinal deadbolt pins.
 *   2. Scanning (~760ms): Tapping VERIFY clacks all 4 golden deadbolts inward, spins
 *      counter-rotating vault tumbler arcs, and lights up each concentric biometric
 *      fingerprint ridge wave-by-wave in vivid emerald while counting 00% -> 100%.
 *   3. Verified: At 100%, the 118x118 obsidian medallion executes a physical 3D coin-flip
 *      (rotateY 180deg) into a solid Minted Emerald & Gold Hero Seal with a self-drawing
 *      bold checkmark above an unmistakable "VERIFIED" stamp banner!
 *
 * Events:
 *   verify        CustomEvent<{ verified: boolean; txId: string }>
 */

import { fx, hoverTicks, paymentVerifiedBurst } from '../core/fx';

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
      max-width: 328px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    /* Bold Architectural Square-Box Hardware Security Card */
    .vault {
      position: relative;
      width: 100%;
      min-height: 342px;
      border-radius: 16px;
      border: 3px solid #141416;
      background: #ffffff;
      color: #141416;
      box-shadow: 7px 7px 0 #141416;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition:
        box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 240ms cubic-bezier(0.22, 1.35, 0.36, 1),
        background-color 220ms ease;
    }

    .vault.is-scanning {
      box-shadow: 7px 7px 0 #facc15;
    }

    .vault.is-verified {
      background: #f0fdf4;
      box-shadow: 7px 7px 0 #10b981;
      animation: box-stamp-kick 360ms cubic-bezier(0.22, 1.45, 0.36, 1);
    }

    @keyframes box-stamp-kick {
      0%   { transform: scale(0.96); }
      50%  { transform: scale(1.025); }
      100% { transform: scale(1); }
    }

    /* Top Matte-Ink Hardware Console Header Bar */
    .top-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.52rem 0.9rem;
      background: #141416;
      color: #ffffff;
      border-bottom: 2.5px solid #141416;
    }

    .serial {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #facc15;
    }

    .leds {
      display: inline-flex;
      align-items: center;
      gap: 0.32rem;
    }

    .led {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #3f3f46;
      border: 1.5px solid #71717a;
      transition: background-color 140ms ease, box-shadow 140ms ease, border-color 140ms ease;
    }

    .led--1 {
      background: #facc15;
      border-color: #fef08a;
    }

    .vault.is-scanning .led--2 {
      background: #facc15;
      border-color: #ffffff;
      box-shadow: 0 0 6px #facc15;
    }

    .vault.is-verified .led {
      background: #10b981;
      border-color: #a7f3d0;
      box-shadow: 0 0 6px #10b981;
    }

    /* Inner Square Stage Body */
    .body {
      flex: 1;
      padding: 1.2rem 1.25rem 1.15rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      text-align: center;
      background-image: radial-gradient(circle, rgba(20, 20, 22, 0.08) 1px, transparent 1px);
      background-size: 10px 10px;
    }

    /* ==================== 118x118 3D COIN-FLIPPING OBSIDIAN MEDALLION ==================== */
    .coin-scene {
      width: 118px;
      height: 118px;
      perspective: 760px;
      flex-shrink: 0;
    }

    .coin {
      position: relative;
      width: 100%;
      height: 100%;
      transform-style: preserve-3d;
      transition: transform 540ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    .vault.is-verified .coin {
      transform: rotateY(180deg);
    }

    .coin-face {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      display: grid;
      place-items: center;
    }

    /* FRONT FACE: Deep Obsidian Biometric Touch-ID + 4 Cardinal Deadbolts */
    .coin-front {
      background: #141416;
      border: 3.5px solid #141416;
      box-shadow:
        inset 0 0 0 3px #27272a,
        0 8px 20px rgba(20, 20, 22, 0.18),
        3.5px 3.5px 0 #facc15;
      transition: box-shadow 200ms ease, transform 180ms ease;
    }

    .vault:hover:not(.is-scanning):not(.is-verified) .coin-front {
      transform: scale(1.03);
      box-shadow:
        inset 0 0 0 3px #3f3f46,
        0 10px 24px rgba(20, 20, 22, 0.22),
        4.5px 4.5px 0 #10b981;
    }

    .vault.is-scanning .coin-front {
      box-shadow:
        inset 0 0 0 3px #10b981,
        0 0 24px rgba(16, 185, 129, 0.38);
    }

    /* BACK FACE (revealed via 3D flip at 100%!): Minted Emerald & Gold Official Hero Seal */
    .coin-back {
      transform: rotateY(180deg);
      background: #10b981;
      border: 3.5px solid #141416;
      box-shadow:
        inset 0 0 0 4px #facc15,
        0 10px 24px rgba(16, 185, 129, 0.28),
        4px 4px 0 #141416;
    }

    .medallion-svg {
      width: 108px;
      height: 108px;
      display: block;
      overflow: visible;
    }

    /* 4 Cardinal Mechanical Deadbolt Pins (N, E, S, W) */
    .bolt {
      fill: #facc15;
      stroke: #141416;
      stroke-width: 1.6;
      transition: transform 220ms cubic-bezier(0.22, 1.4, 0.36, 1);
    }

    .vault.is-scanning .bolt--n { transform: translateY(5px); }
    .vault.is-scanning .bolt--s { transform: translateY(-5px); }
    .vault.is-scanning .bolt--w { transform: translateX(5px); }
    .vault.is-scanning .bolt--e { transform: translateX(-5px); }

    /* Counter-rotating vault tumbler arcs */
    .tumbler {
      fill: none;
      stroke: #3f3f46;
      stroke-width: 2.2;
      stroke-linecap: round;
      stroke-dasharray: 28 24;
      transform-origin: 54px 54px;
      transition: stroke 180ms ease;
    }

    .vault.is-scanning .tumbler {
      stroke: #facc15;
      animation: tumbler-spin 900ms linear infinite;
    }

    @keyframes tumbler-spin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(180deg); }
    }

    /* 360° Emerald Perimeter Ring */
    .scan-arc {
      fill: none;
      stroke: #10b981;
      stroke-width: 4;
      stroke-linecap: round;
      stroke-dasharray: 276;
      stroke-dashoffset: 276;
      transform: rotate(-90deg);
      transform-origin: 54px 54px;
    }

    /* 5 Concentric Biometric Touch-ID / Passkey Ridge Waves */
    .ridge {
      fill: none;
      stroke: #a1a1aa;
      stroke-width: 2.5;
      stroke-linecap: round;
      transition: stroke 160ms ease, filter 160ms ease;
    }

    .vault:hover:not(.is-scanning):not(.is-verified) .ridge--1,
    .vault:hover:not(.is-scanning):not(.is-verified) .ridge--3 {
      stroke: #facc15;
    }

    .ridge.is-lit {
      stroke: #10b981;
      filter: drop-shadow(0 0 4px rgba(16, 185, 129, 0.75));
    }

    /* Minted Back-Face Seal Checkmark */
    .seal-svg {
      width: 74px;
      height: 74px;
      display: block;
      overflow: visible;
    }

    .seal-check-ink {
      fill: none;
      stroke: #141416;
      stroke-width: 10;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 56;
      stroke-dashoffset: 56;
    }

    .seal-check-white {
      fill: none;
      stroke: #ffffff;
      stroke-width: 5.8;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 56;
      stroke-dashoffset: 56;
    }

    .vault.is-verified .seal-check-ink,
    .vault.is-verified .seal-check-white {
      animation: draw-mint-check 360ms 180ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes draw-mint-check {
      to { stroke-dashoffset: 0; }
    }

    /* ==================== BOLD STAMP READOUT & ACTION ==================== */
    .status-block {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.24rem;
      width: 100%;
    }

    .state-title {
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 1.18rem;
      letter-spacing: 0.02em;
      color: #141416;
    }

    .vault.is-verified .state-title {
      display: none;
    }

    /* Big Unmistakable "VERIFIED" Hero Stamp Lockup */
    .verified-word {
      display: none;
      padding: 0.12rem 0.75rem;
      border: 2.5px solid #141416;
      border-radius: 6px;
      background: #facc15;
      color: #141416;
      box-shadow: 3.5px 3.5px 0 #141416;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 1.75rem;
      line-height: 1.05;
      letter-spacing: 0.04em;
      transform: skewX(-6deg);
      animation: stamp-slam 320ms 140ms cubic-bezier(0.22, 1.5, 0.36, 1) both;
    }

    .vault.is-verified .verified-word {
      display: inline-block;
    }

    @keyframes stamp-slam {
      0%   { opacity: 0; transform: skewX(-6deg) scale(1.38); }
      70%  { opacity: 1; transform: skewX(-6deg) scale(0.95); }
      100% { opacity: 1; transform: skewX(-6deg) scale(1); }
    }

    .sub-caption {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.7rem;
      font-weight: 600;
      color: #52525b;
      letter-spacing: 0.03em;
      font-variant-numeric: tabular-nums;
    }

    .vault.is-verified .sub-caption {
      color: #065f46;
      font-weight: 700;
      margin-top: 0.18rem;
    }

    .action-slot {
      width: 100%;
    }

    .pay-btn {
      appearance: none;
      width: 100%;
      min-height: 48px;
      padding: 0.62rem 1.15rem;
      border-radius: 10px;
      border: 2.5px solid #141416;
      background: #141416;
      color: #facc15;
      box-shadow: 4px 4px 0 #c92a2a;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.84rem;
      letter-spacing: 0.08em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      cursor: pointer;
      outline: none;
      transition:
        transform 130ms cubic-bezier(0.22, 1.35, 0.36, 1),
        background-color 120ms ease,
        color 120ms ease,
        box-shadow 130ms ease;
    }

    .pay-btn:hover:not(:disabled) {
      background: #facc15;
      color: #141416;
      transform: translate(-1.5px, -2px);
      box-shadow: 5px 5px 0 #141416;
    }

    .pay-btn:active:not(:disabled) {
      transform: translate(1.5px, 1.5px);
      box-shadow: 2px 2px 0 #141416;
    }

    .pay-btn:focus-visible,
    .again-btn:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 3px;
    }

    .vault.is-scanning .pay-btn {
      background: #141416;
      color: #10b981;
      box-shadow: 3px 3px 0 #10b981;
      cursor: default;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }

    .vault.is-verified .pay-btn {
      display: none;
    }

    .again-btn {
      display: none;
      appearance: none;
      width: 100%;
      min-height: 46px;
      padding: 0.55rem 1rem;
      border-radius: 10px;
      border: 2.2px solid #141416;
      background: #ffffff;
      color: #141416;
      box-shadow: 3.5px 3.5px 0 #141416;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      outline: none;
      transition: transform 120ms ease, background-color 120ms ease, box-shadow 120ms ease;
    }

    .vault.is-verified .again-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
    }

    .again-btn:hover {
      background: #facc15;
      transform: translate(-1px, -1px);
      box-shadow: 4.5px 4.5px 0 #141416;
    }
  </style>

  <div class="vault">
    <div class="top-strip" aria-hidden="true">
      <span class="serial">BOFOI VAULT // #021</span>
      <span class="leds">
        <span class="led led--1"></span>
        <span class="led led--2"></span>
        <span class="led led--3"></span>
      </span>
    </div>

    <div class="body">
      <!-- 118x118 3D Coin-Flipping Obsidian Biometric Vault Medallion -->
      <div class="coin-scene" aria-hidden="true">
        <div class="coin">
          <!-- FRONT: Deep Obsidian Biometric Ridges + 4 Cardinal Deadbolts -->
          <div class="coin-face coin-front">
            <svg class="medallion-svg" viewBox="0 0 108 108">
              <circle class="tumbler" cx="54" cy="54" r="44" />
              <circle class="scan-arc" cx="54" cy="54" r="44" />

              <!-- 4 Cardinal Mechanical Deadbolt Latches -->
              <rect class="bolt bolt--n" x="50" y="3" width="8" height="11" rx="2" />
              <rect class="bolt bolt--s" x="50" y="94" width="8" height="11" rx="2" />
              <rect class="bolt bolt--w" x="3" y="50" width="11" height="8" rx="2" />
              <rect class="bolt bolt--e" x="94" y="50" width="11" height="8" rx="2" />

              <!-- 5 Concentric Biometric Touch-ID / Passkey Ridge Waves -->
              <path class="ridge ridge--1" d="M50 58 V52 A4 4 0 0 1 58 52 V59" />
              <path class="ridge ridge--2" d="M44 62 V51 A10 10 0 0 1 64 51 V62" />
              <path class="ridge ridge--3" d="M38 65 V50 A16 16 0 0 1 70 50 V64 M47 68 Q54 71 61 68" />
              <path class="ridge ridge--4" d="M32 60 V49 A22 22 0 0 1 76 49 V60 M39 71 Q54 77 69 71" />
              <path class="ridge ridge--5" d="M27 54 A27 27 0 0 1 81 54 M33 74 Q54 84 75 74" />
            </svg>
          </div>

          <!-- BACK: Minted Solid Emerald & Gold Hero Approval Coin -->
          <div class="coin-face coin-back">
            <svg class="seal-svg" viewBox="0 0 74 74">
              <path class="seal-check-ink" d="M18 38.5 L31.5 52 L57 23.5" />
              <path class="seal-check-white" d="M18 38.5 L31.5 52 L57 23.5" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Status & Big Hero Stamp "VERIFIED" -->
      <div class="status-block" aria-live="polite">
        <span class="state-title">BIOMETRIC PASSKEY</span>
        <span class="verified-word">VERIFIED</span>
        <span class="sub-caption">TAP TO SCAN &amp; MINT SEAL</span>
      </div>

      <!-- Action Trigger -->
      <div class="action-slot">
        <button class="pay-btn" type="button">
          <span class="pay-label">VERIFY NOW</span>
        </button>
        <button class="again-btn" type="button">↻ Verify Again</button>
      </div>
    </div>
  </div>
`;

const CIRCUMFERENCE = 276; // 2 * Math.PI * 44

export class OpPayment extends HTMLElement {
  private vault: HTMLDivElement;
  private payBtn: HTMLButtonElement;
  private payLabel: HTMLSpanElement;
  private againBtn: HTMLButtonElement;
  private stateTitle: HTMLSpanElement;
  private subCaption: HTMLSpanElement;
  private scanArc: SVGCircleElement;
  private ridges: NodeListOf<SVGPathElement>;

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
    this.stateTitle = root.querySelector('.state-title')!;
    this.subCaption = root.querySelector('.sub-caption')!;
    this.scanArc = root.querySelector('.scan-arc')!;
    this.ridges = root.querySelectorAll('.ridge');
  }

  connectedCallback(): void {
    this.payBtn.addEventListener('click', this.startVerify);
    this.payBtn.addEventListener('mouseenter', this.onEnter);
    this.againBtn.addEventListener('click', this.onAgain);
  }

  disconnectedCallback(): void {
    this.payBtn.removeEventListener('click', this.startVerify);
    this.payBtn.removeEventListener('mouseenter', this.onEnter);
    this.againBtn.removeEventListener('click', this.onAgain);
    this.stopAnim();
  }

  public replay = (): void => {
    this.reset(true);
    window.setTimeout(() => this.startVerify(), 50);
  };

  public reset = (silent = false): void => {
    this.stopAnim();
    this.scanning = false;
    this.verified = false;
    this.vault.classList.remove('is-scanning', 'is-verified');
    this.payBtn.disabled = false;
    this.payLabel.textContent = 'VERIFY NOW';
    this.stateTitle.textContent = 'BIOMETRIC PASSKEY';
    this.subCaption.textContent = 'TAP TO SCAN & MINT SEAL';
    this.scanArc.style.strokeDashoffset = String(CIRCUMFERENCE);
    this.ridges.forEach((r) => r.classList.remove('is-lit'));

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

  private stopAnim(): void {
    if (this.scanRaf !== null) {
      cancelAnimationFrame(this.scanRaf);
      this.scanRaf = null;
    }
  }

  private onEnter = (): void => {
    if (this.scanning || this.verified || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = this.payBtn.getBoundingClientRect();
    fx.addMany(hoverTicks(r.right - 12, r.top + 8, { count: 2, radius: 10, color: '#facc15' }));
  };

  private startVerify = (): void => {
    if (this.scanning || this.verified) return;
    this.scanning = true;
    this.stopAnim();

    this.payBtn.disabled = true;
    this.vault.classList.remove('is-verified');
    this.vault.classList.add('is-scanning');
    this.stateTitle.textContent = 'SCANNING RIDGES…';
    this.subCaption.textContent = 'DEADBOLTS LOCKED · 256-BIT';

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.finishVerified();
      return;
    }

    fx.playShieldLock();
    const start = performance.now();
    const duration = 740;
    let lastLitRidge = 0;

    const step = (now: number) => {
      const rawT = Math.min(1, (now - start) / duration);
      const ease = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

      this.scanArc.style.strokeDashoffset = (CIRCUMFERENCE * (1 - ease)).toFixed(1);

      // Sequentially light up each concentric Touch-ID ridge wave from center outward (1 -> 5)
      const litRidges = Math.min(5, Math.floor(ease * 6));
      if (litRidges > lastLitRidge) {
        lastLitRidge = litRidges;
        fx.playTick(0.4 + litRidges * 0.11);
      }
      this.ridges.forEach((rg, idx) => rg.classList.toggle('is-lit', idx < litRidges));

      this.payLabel.textContent = `VERIFYING ${String(Math.round(ease * 100)).padStart(2, '0')}%`;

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
    this.scanArc.style.strokeDashoffset = '0';
    this.ridges.forEach((rg) => rg.classList.add('is-lit'));

    this.subCaption.textContent = `✓ APPROVED · SEAL #${txId}`;

    this.dispatchEvent(
      new CustomEvent('verify', {
        detail: { verified: true, txId },
        bubbles: true,
      }),
    );

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playVerifiedChime();
      const coin = this.shadowRoot?.querySelector('.coin-scene');
      const rect = (coin || this.vault).getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      fx.addMany(paymentVerifiedBurst(cx, cy));
    }
  }
}

if (!customElements.get('op-payment')) {
  customElements.define('op-payment', OpPayment);
}
