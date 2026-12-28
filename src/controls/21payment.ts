/**
 * Control #21 — <op-payment>
 * Hero Association Settlement Vault — Minimalist Full-Stage Payment & Verification Masterpiece.
 * Designed with generous white space, architectural typography, a precision laser
 * authorization sweep, and an oversized, unmistakable "VERIFIED" seal reveal.
 *
 * Attributes:
 *   amount        Formatted payment amount (default: "$49.00")
 *   plan          Plan or item label (default: "S-CLASS PRO PASS")
 *
 * Events:
 *   verify        CustomEvent<{ verified: boolean; amount: string; txId: string }>
 */

import { fx, hoverTicks, paymentVerifiedBurst } from '../core/fx';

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
      max-width: 820px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .vault {
      position: relative;
      width: 100%;
      min-height: 126px;
      padding: 1.25rem 1.5rem;
      border: 2.5px solid #141416;
      border-radius: 12px;
      background: #ffffff;
      box-shadow: 6px 6px 0 #141416;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.25rem;
      transition:
        border-color 180ms ease,
        box-shadow 200ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 200ms ease,
        transform 180ms cubic-bezier(0.22, 1.35, 0.36, 1);
    }

    .vault.is-scanning {
      border-color: #141416;
      box-shadow: 6px 6px 0 #facc15;
    }

    .vault.is-verified {
      background: linear-gradient(90deg, #f0fdf4 0%, #ffffff 48%, #ffffff 100%);
      border-color: #141416;
      box-shadow: 6px 6px 0 #10b981;
      animation: vault-lock-in 320ms cubic-bezier(0.22, 1.4, 0.36, 1);
    }

    @keyframes vault-lock-in {
      0%   { transform: scale(0.985); }
      45%  { transform: scale(1.018); }
      100% { transform: scale(1); }
    }

    /* Precision horizontal laser scan beam during authorization */
    .laser {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      width: 84px;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(16, 185, 129, 0.18) 65%,
        #10b981 94%,
        #facc15 100%
      );
      transform: translateX(-110%);
      opacity: 0;
      pointer-events: none;
      z-index: 4;
    }

    .vault.is-scanning .laser {
      opacity: 1;
      animation: laser-sweep 520ms cubic-bezier(0.32, 0.08, 0.24, 1) forwards;
    }

    @keyframes laser-sweep {
      0%   { transform: translateX(-110%); }
      100% { transform: translateX(980%); }
    }

    /* ==================== VIEW 1: CHECKOUT / AUTHORIZE ==================== */
    .checkout-view {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.35rem;
      width: 100%;
      transition: opacity 150ms ease, transform 150ms ease;
    }

    .vault.is-verified .checkout-view {
      display: none;
    }

    .amount-block {
      display: flex;
      align-items: center;
      gap: 0.95rem;
      min-width: 0;
    }

    .card-chip {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      border: 2.2px solid #141416;
      background: #fafafa;
      box-shadow: 2.5px 2.5px 0 #141416;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }

    .card-chip svg {
      width: 24px;
      height: 24px;
      display: block;
    }

    .price-meta {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      min-width: 0;
    }

    .price-row {
      display: flex;
      align-items: baseline;
      gap: 0.55rem;
      flex-wrap: wrap;
    }

    .amount {
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 1.65rem;
      line-height: 1;
      letter-spacing: -0.02em;
      color: #141416;
      font-variant-numeric: tabular-nums;
    }

    .plan-tag {
      padding: 0.14rem 0.46rem;
      border-radius: 4px;
      border: 1.6px solid #141416;
      background: #facc15;
      color: #141416;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    .card-sub {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.72rem;
      font-weight: 600;
      color: #52525b;
      letter-spacing: 0.03em;
    }

    /* Minimalist 3-step precision verification rail */
    .steps {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      flex-shrink: 0;
    }

    .step {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.22rem 0.5rem;
      border-radius: 999px;
      border: 1.6px solid #e4e4e7;
      background: #fafafa;
      color: #52525b;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 600;
      transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease;
    }

    .step-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #a1a1aa;
      transition: background-color 140ms ease;
    }

    .step.is-lit {
      border-color: #141416;
      background: #fef9c3;
      color: #141416;
    }

    .step.is-lit .step-dot {
      background: #10b981;
    }

    .step-line {
      width: 14px;
      height: 2px;
      background: #e4e4e7;
    }

    .pay-btn {
      position: relative;
      appearance: none;
      min-height: 50px;
      padding: 0.68rem 1.35rem;
      border: 2.5px solid #141416;
      border-radius: 8px;
      background: #141416;
      color: #ffffff;
      box-shadow: 4px 4px 0 #facc15;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.82rem;
      letter-spacing: 0.06em;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      cursor: pointer;
      outline: none;
      flex-shrink: 0;
      white-space: nowrap;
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

    .pay-btn:disabled {
      cursor: wait;
      background: #27272a;
      color: #facc15;
    }

    /* ==================== VIEW 2: BIG MASTERPIECE VERIFIED STATE ==================== */
    .verified-view {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 1.25rem;
      width: 100%;
    }

    .vault.is-verified .verified-view {
      display: flex;
    }

    .verified-hero {
      display: flex;
      align-items: center;
      gap: 1.1rem;
      min-width: 0;
    }

    /* Oversized architectural emerald + ink verification seal */
    .seal {
      position: relative;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: #10b981;
      border: 3px solid #141416;
      box-shadow: 4px 4px 0 #141416;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      animation: seal-slam 340ms cubic-bezier(0.22, 1.5, 0.36, 1);
    }

    @keyframes seal-slam {
      0%   { transform: scale(1.55) rotate(-14deg); opacity: 0; }
      65%  { transform: scale(0.94) rotate(3deg); opacity: 1; }
      100% { transform: scale(1) rotate(0deg); opacity: 1; }
    }

    .seal svg {
      width: 34px;
      height: 34px;
      display: block;
      overflow: visible;
    }

    .check-path {
      fill: none;
      stroke: #ffffff;
      stroke-width: 4.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 48;
      stroke-dashoffset: 48;
    }

    .vault.is-verified .check-path {
      animation: draw-check 340ms 80ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes draw-check {
      to { stroke-dashoffset: 0; }
    }

    .verified-copy {
      display: flex;
      flex-direction: column;
      gap: 0.22rem;
      min-width: 0;
    }

    .verified-headline-row {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      flex-wrap: wrap;
    }

    /* Big-size display centerpiece "VERIFIED" wordmark */
    .verified-word {
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: clamp(1.75rem, 3.6vw, 2.45rem);
      line-height: 0.96;
      letter-spacing: -0.02em;
      color: #141416;
    }

    .verified-stamp {
      padding: 0.2rem 0.58rem;
      border-radius: 5px;
      border: 2px solid #141416;
      background: #141416;
      color: #10b981;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.74rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .verified-receipt {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.73rem;
      font-weight: 600;
      color: #3f3f46;
      letter-spacing: 0.03em;
      font-variant-numeric: tabular-nums;
    }

    .again-btn {
      appearance: none;
      min-height: 44px;
      padding: 0.5rem 0.95rem;
      border: 2px solid #141416;
      border-radius: 7px;
      background: #ffffff;
      color: #141416;
      box-shadow: 3px 3px 0 #141416;
      font-family: "Plus Jakarta Sans", -apple-system, sans-serif;
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
      outline: none;
      flex-shrink: 0;
      white-space: nowrap;
      transition: transform 120ms ease, background-color 120ms ease, box-shadow 120ms ease;
    }

    .again-btn:hover {
      background: #facc15;
      transform: translate(-1px, -1px);
      box-shadow: 4px 4px 0 #141416;
    }

    @media (max-width: 820px) {
      .steps {
        display: none;
      }
    }

    @media (max-width: 600px) {
      .vault {
        padding: 1.05rem 0.95rem;
      }

      .checkout-view,
      .verified-view {
        flex-direction: column;
        align-items: stretch;
        gap: 0.9rem;
      }

      .pay-btn,
      .again-btn {
        width: 100%;
      }

      .verified-hero {
        gap: 0.85rem;
      }

      .seal {
        width: 54px;
        height: 54px;
      }
    }
  </style>

  <div class="vault">
    <div class="laser" aria-hidden="true"></div>

    <!-- Resting / Scanning Checkout Bar -->
    <div class="checkout-view">
      <div class="amount-block">
        <div class="card-chip" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="#141416" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="5" width="20" height="14" rx="3" fill="#facc15"/>
            <line x1="2" y1="10" x2="22" y2="10"/>
            <line x1="6" y1="15" x2="10" y2="15"/>
          </svg>
        </div>
        <div class="price-meta">
          <div class="price-row">
            <span class="amount">$49.00</span>
            <span class="plan-tag">S-CLASS PRO</span>
          </div>
          <span class="card-sub">VISA •••• 4242 · ZERO-FEE INSTANT AUTH</span>
        </div>
      </div>

      <div class="steps" aria-hidden="true">
        <span class="step is-lit" data-step="0"><span class="step-dot"></span>01 AUTH</span>
        <span class="step-line"></span>
        <span class="step" data-step="1"><span class="step-dot"></span>02 SCAN</span>
        <span class="step-line"></span>
        <span class="step" data-step="2"><span class="step-dot"></span>03 VERIFY</span>
      </div>

      <button class="pay-btn" type="button">
        <span class="pay-label">PAY &amp; VERIFY</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>

    <!-- Big-Size Minimalist Masterpiece Verified State -->
    <div class="verified-view" aria-live="polite">
      <div class="verified-hero">
        <div class="seal" aria-hidden="true">
          <svg viewBox="0 0 36 36">
            <path d="M7 18.5 L15 26.5 L29.5 10.5" stroke="#141416" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            <path class="check-path" d="M7 18.5 L15 26.5 L29.5 10.5"/>
          </svg>
        </div>
        <div class="verified-copy">
          <div class="verified-headline-row">
            <span class="verified-word">VERIFIED</span>
            <span class="verified-stamp">PAID · $49.00</span>
          </div>
          <span class="verified-receipt">TX #OPM-9941 · SETTLED IN 0.42s · RECEIPT ISSUED</span>
        </div>
      </div>
      <button class="again-btn" type="button">↻ New Payment</button>
    </div>
  </div>
`;

export class OpPayment extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['amount', 'plan'];
  }

  private vault: HTMLDivElement;
  private payBtn: HTMLButtonElement;
  private payLabel: HTMLSpanElement;
  private againBtn: HTMLButtonElement;
  private amountEl: HTMLSpanElement;
  private planEl: HTMLSpanElement;
  private stampEl: HTMLSpanElement;
  private receiptEl: HTMLSpanElement;
  private stepEls: NodeListOf<HTMLElement>;

  private scanning = false;
  private verified = false;
  private txCounter = 9941;
  private timers: number[] = [];

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.vault = root.querySelector('.vault')!;
    this.payBtn = root.querySelector('.pay-btn')!;
    this.payLabel = root.querySelector('.pay-label')!;
    this.againBtn = root.querySelector('.again-btn')!;
    this.amountEl = root.querySelector('.amount')!;
    this.planEl = root.querySelector('.plan-tag')!;
    this.stampEl = root.querySelector('.verified-stamp')!;
    this.receiptEl = root.querySelector('.verified-receipt')!;
    this.stepEls = root.querySelectorAll('.step');
  }

  connectedCallback(): void {
    this.syncAttrs();
    this.payBtn.addEventListener('click', this.startVerify);
    this.payBtn.addEventListener('mouseenter', this.onEnter);
    this.againBtn.addEventListener('click', this.onAgain);
  }

  disconnectedCallback(): void {
    this.payBtn.removeEventListener('click', this.startVerify);
    this.payBtn.removeEventListener('mouseenter', this.onEnter);
    this.againBtn.removeEventListener('click', this.onAgain);
    this.clearTimers();
  }

  private onAgain = (): void => {
    this.reset(false);
  };

  attributeChangedCallback(): void {
    if (this.isConnected) this.syncAttrs();
  }

  public replay = (): void => {
    this.reset(true);
    this.timers.push(window.setTimeout(() => this.startVerify(), 60));
  };

  public reset = (silent = false): void => {
    this.clearTimers();
    this.scanning = false;
    this.verified = false;
    this.vault.classList.remove('is-scanning', 'is-verified');
    this.payBtn.disabled = false;
    this.payLabel.textContent = 'PAY & VERIFY';
    this.stepEls.forEach((el, i) => el.classList.toggle('is-lit', i === 0));
    if (!silent) {
      fx.playTick(0.4);
      const amount = this.getAttribute('amount') || '$49.00';
      this.dispatchEvent(
        new CustomEvent('verify', {
          detail: { verified: false, amount, txId: '' },
          bubbles: true,
        }),
      );
    }
  };

  private clearTimers(): void {
    this.timers.forEach((id) => window.clearTimeout(id));
    this.timers = [];
  }

  private syncAttrs(): void {
    const amount = this.getAttribute('amount') || '$49.00';
    const plan = this.getAttribute('plan') || 'S-CLASS PRO';
    this.amountEl.textContent = amount;
    this.planEl.textContent = plan;
    this.stampEl.textContent = `PAID · ${amount}`;
  }

  private onEnter = (): void => {
    if (this.scanning || this.verified || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = this.payBtn.getBoundingClientRect();
    fx.addMany(hoverTicks(r.right - 10, r.top + 8, { count: 2, radius: 10, color: '#10b981' }));
  };

  private startVerify = (): void => {
    if (this.scanning || this.verified) return;
    this.scanning = true;
    this.clearTimers();

    this.payBtn.disabled = true;
    this.payLabel.textContent = 'VERIFYING…';
    this.vault.classList.remove('is-verified');
    this.vault.classList.add('is-scanning');

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playTick(0.55);
    }

    // Step 2 lights up mid-scan
    this.timers.push(
      window.setTimeout(() => {
        this.stepEls[1]?.classList.add('is-lit');
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          fx.playTick(0.8);
        }
      }, 220),
    );

    // Step 3 -> Big VERIFIED Masterpiece Lock-In!
    this.timers.push(
      window.setTimeout(() => {
        this.stepEls[2]?.classList.add('is-lit');
        this.scanning = false;
        this.verified = true;
        this.txCounter += 1;
        const txId = `OPM-${this.txCounter}`;
        const amount = this.getAttribute('amount') || '$49.00';
        this.receiptEl.textContent = `TX #${txId} · SETTLED IN 0.48s · RECEIPT ISSUED`;

        this.vault.classList.remove('is-scanning');
        this.vault.classList.add('is-verified');

        this.dispatchEvent(
          new CustomEvent('verify', {
            detail: { verified: true, amount, txId },
            bubbles: true,
          }),
        );

        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          fx.playVerifiedChime();
          const rect = this.vault.getBoundingClientRect();
          const sealX = rect.left + Math.min(72, rect.width * 0.25);
          const sealY = rect.top + rect.height / 2;
          fx.addMany(paymentVerifiedBurst(sealX, sealY));
        }
      }, 500),
    );
  };
}

if (!customElements.get('op-payment')) {
  customElements.define('op-payment', OpPayment);
}
