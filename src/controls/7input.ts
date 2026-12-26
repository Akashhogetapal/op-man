/**
 * Control #7 — <op-input>
 * Kinetic Impact Command Input.
 * - Clicking to focus triggers a subtle, low-impact wake-up: gentle micro-press,
 *   hero-yellow shadow snap, soft tick, and a tiny restrained focus ring.
 * - Typing kicks the box subtly with rising-pitch ticks, a growing energy bar,
 *   and 2 tiny top-edge sparks.
 * - Clicking Send (->) or pressing Enter launches the arrow out the right side
 *   like a projectile while a slanted crimson-and-yellow wipe sweeps across
 *   stamping "✓ SENT" cleanly inside, then smoothly resets.
 *
 * Attributes:
 *   placeholder   Input placeholder text (default: "Type & hit Enter...")
 *   sent-label    Stamp label on submit (default: "SENT")
 *   disabled      Boolean disabled state
 *
 * Events:
 *   input         CustomEvent<{ value: string }>
 *   op-submit     CustomEvent<{ value: string }>
 */

import {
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
      width: 248px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .shell {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      height: 48px;
      background: #ffffff;
      border: 3px solid #141416;
      border-radius: 7px;
      box-shadow: 4px 4px 0 #141416;
      overflow: hidden;
      will-change: transform;
      transition:
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .shell:hover,
    .shell:focus-within {
      box-shadow: 5.5px 5.5px 0 #facc15;
    }

    /* Subtle low-impact focus wake-up when clicking the input box to type */
    @keyframes focus-tap {
      0%   { transform: scale(1); }
      38%  { transform: scale(0.982, 0.965); }
      100% { transform: scale(1); }
    }

    .shell.is-focusing {
      animation: focus-tap 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Subtle keystroke recoil kick */
    @keyframes key-kick {
      0%   { transform: translate3d(0, 0, 0); }
      35%  { transform: translate3d(0, 1.5px, 0) scale(1.006, 0.985); }
      100% { transform: translate3d(0, 0, 0) scale(1, 1); }
    }

    .shell.is-kicking {
      animation: key-kick 110ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Recoil kick when launching the message */
    @keyframes submit-recoil {
      0%   { transform: translate3d(0, 0, 0); }
      28%  { transform: translate3d(-4px, 0, 0) scale(0.985, 1.02); }
      68%  { transform: translate3d(1.5px, 0, 0); }
      100% { transform: translate3d(0, 0, 0); }
    }

    .shell.is-submitting {
      animation: submit-recoil 210ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    input {
      flex: 1;
      min-width: 0;
      height: 100%;
      padding: 0 0.75rem;
      border: 0;
      background: transparent;
      color: #141416;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.8rem;
      font-weight: 600;
      outline: none;
    }

    input::placeholder {
      color: #8c8c96;
      font-weight: 400;
    }

    /* Built-in crimson submit trigger */
    .go-btn {
      position: relative;
      flex-shrink: 0;
      width: 44px;
      height: 100%;
      border: 0;
      border-left: 2.5px solid #141416;
      background: #c92a2a;
      color: #ffffff;
      display: grid;
      place-items: center;
      cursor: pointer;
      outline: none;
      overflow: hidden;
      transition: background-color 110ms ease;
    }

    .go-btn:hover {
      background: #dc2626;
    }

    .go-btn:active {
      background: #991b1b;
    }

    .go-btn svg {
      width: 18px;
      height: 18px;
      stroke: currentColor;
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
      fill: none;
      transition: transform 130ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .go-btn:hover svg {
      transform: translateX(2.5px);
    }

    /* Arrow launches straight out the right edge on submit */
    @keyframes arrow-launch {
      0%   { transform: translateX(0) scale(1); opacity: 1; }
      45%  { transform: translateX(28px) scale(1.2, 0.85); opacity: 0; }
      55%  { transform: translateX(-24px) scale(0.85); opacity: 0; }
      100% { transform: translateX(0) scale(1); opacity: 1; }
    }

    .shell.is-sent .go-btn svg {
      animation: arrow-launch 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Bottom crimson -> hero-yellow energy underline while typing */
    .type-meter {
      position: absolute;
      left: 0;
      bottom: 0;
      height: 3px;
      width: 0%;
      background: linear-gradient(90deg, #c92a2a 0%, #facc15 100%);
      pointer-events: none;
      transition: width 120ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Crimson SENT banner physically pushed left->right by the red hero fist, then reversed back left! */
    .sent-wipe {
      position: absolute;
      inset: 0;
      background: #c92a2a;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2.5rem 0 0.85rem;
      pointer-events: none;
      z-index: 4;
      transform: translate3d(-108%, 0, 0);
      will-change: transform;
      transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .shell.is-sent .sent-wipe {
      transform: translate3d(0%, 0, 0);
    }

    /* Bold hero-yellow leading trim + red hero fist mounted right on the front edge pushing the red banner! */
    .push-fist {
      position: absolute;
      right: 2px;
      top: 50%;
      width: 34px;
      height: 34px;
      transform: translateY(-50%) scaleX(1);
      display: grid;
      place-items: center;
      background: #facc15;
      border: 2.2px solid #141416;
      border-radius: 50%;
      pointer-events: none;
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Flip/pull fist backward when reversing back to the left */
    .shell.is-returning .push-fist {
      transform: translateY(-50%) scaleX(-1);
    }

    .push-fist svg {
      width: 26px;
      height: 26px;
      display: block;
    }

    .sent-left {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.8rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .sent-badge {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #facc15;
      border: 2px solid #141416;
      display: grid;
      place-items: center;
    }

    .sent-badge svg {
      width: 12px;
      height: 12px;
      stroke: #141416;
      stroke-width: 3.4;
      stroke-linecap: round;
      stroke-linejoin: round;
      fill: none;
    }

    .sent-echo {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 600;
      color: #facc15;
      max-width: 82px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  </style>

  <div class="shell">
    <input type="text" placeholder="Type & hit Enter..." autocomplete="off" spellcheck="false" />
    <button class="go-btn" type="button" aria-label="Submit">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 10 H16 M11 5 L16 10 L11 15" />
      </svg>
    </button>
    <span class="type-meter" aria-hidden="true"></span>

    <!-- Crimson SENT banner pushed across by the red hero fist, then reversed back left -->
    <span class="sent-wipe" aria-live="polite">
      <span class="sent-left">
        <span class="sent-badge" aria-hidden="true">
          <svg viewBox="0 0 20 20"><path d="M3.5 10.5 L8 15 L16.5 5.5" /></svg>
        </span>
        <span class="sent-text">SENT</span>
      </span>
      <span class="sent-echo"></span>
      <span class="push-fist" aria-hidden="true">
        <svg viewBox="0 0 48 48">
          <rect x="3" y="16" width="9" height="16" rx="3" fill="#7f1d1d" stroke="#141416" stroke-width="2.8" />
          <rect x="9" y="15" width="4" height="18" rx="1" fill="#facc15" stroke="#141416" stroke-width="2" />
          <path
            d="M12 14 Q12 8 20 8 L34 8 Q43 8 43 18 L43 30 Q43 40 33 40 L20 40 Q12 40 12 34 Z"
            fill="#c92a2a"
            stroke="#141416"
            stroke-width="2.8"
            stroke-linejoin="round"
          />
          <path d="M14 31 Q22 36 40 31 L40 33 Q38 38 32 38 L20 38 Q14 38 14 33 Z" fill="#8c1d22" />
          <path d="M34 14 L34 21 M34 25 L34 32" stroke="#141416" stroke-width="2.2" stroke-linecap="round" />
          <path d="M16 28 Q21 23 28 26 Q31 28 29 33 Q23 36 16 32 Z" fill="#c92a2a" stroke="#141416" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M18 13 Q26 12 31 14" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
        </svg>
      </span>
    </span>
  </div>
`;

export class OpInput extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['placeholder', 'sent-label', 'disabled'];
  }

  private shell: HTMLDivElement;
  private input: HTMLInputElement;
  private goBtn: HTMLButtonElement;
  private meter: HTMLSpanElement;
  private sentText: HTMLSpanElement;
  private sentEcho: HTMLSpanElement;
  private sentTimer: number | null = null;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.shell = root.querySelector('.shell')!;
    this.input = root.querySelector('input')!;
    this.goBtn = root.querySelector('.go-btn')!;
    this.meter = root.querySelector('.type-meter')!;
    this.sentText = root.querySelector('.sent-text')!;
    this.sentEcho = root.querySelector('.sent-echo')!;
  }

  connectedCallback(): void {
    this.syncAttrs();
    this.input.addEventListener('pointerdown', this.onInputTap);
    this.input.addEventListener('input', this.onInput);
    this.input.addEventListener('keydown', this.onKeyDown);
    this.goBtn.addEventListener('click', this.onSubmit);
    this.shell.addEventListener('mouseenter', this.onEnter);
  }

  disconnectedCallback(): void {
    this.input.removeEventListener('pointerdown', this.onInputTap);
    this.input.removeEventListener('input', this.onInput);
    this.input.removeEventListener('keydown', this.onKeyDown);
    this.goBtn.removeEventListener('click', this.onSubmit);
    this.shell.removeEventListener('mouseenter', this.onEnter);
    if (this.sentTimer !== null) window.clearTimeout(this.sentTimer);
  }

  attributeChangedCallback(): void {
    this.syncAttrs();
  }

  get value(): string {
    return this.input.value;
  }

  set value(v: string) {
    this.input.value = v;
    this.updateMeter();
  }

  private syncAttrs(): void {
    this.input.placeholder = this.getAttribute('placeholder') || 'Type & hit Enter...';
    this.sentText.textContent = this.getAttribute('sent-label') || 'SENT';
    const disabled = this.hasAttribute('disabled');
    this.input.disabled = disabled;
    this.goBtn.disabled = disabled;
  }

  private updateMeter(): void {
    const len = this.input.value.length;
    const pct = Math.min(100, (len / 20) * 100);
    this.meter.style.width = `${pct.toFixed(1)}%`;
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.shell.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.right - 14, rect.top + 4, { count: 3, radius: 10, color: '#141416' }));
  };

  /** Low-impact tactile wake-up when clicking the input box to start typing. */
  private onInputTap = (e: PointerEvent): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    fx.playTick(0.18);
    this.shell.classList.remove('is-focusing');
    void this.shell.offsetWidth;
    this.shell.classList.add('is-focusing');

    // Subtle low-impact ring + 2 micro sparks right where you clicked
    fx.add(shockwaveRing(e.clientX, e.clientY, { startRadius: 4, endRadius: 24, duration: 0.17, color: '#141416', lineWidth: 1.8 }));
    fx.addMany(hoverTicks(e.clientX, e.clientY, { count: 2, radius: 8, color: '#141416' }));
  };

  private onInput = (): void => {
    this.updateMeter();
    this.dispatchEvent(new CustomEvent('input', { detail: { value: this.input.value }, bubbles: true }));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const len = this.input.value.length;
    fx.playTick(Math.min(1, len / 18));

    this.shell.classList.remove('is-kicking');
    void this.shell.offsetWidth;
    this.shell.classList.add('is-kicking');

    const rect = this.shell.getBoundingClientRect();
    const x = rect.left + Math.min(rect.width - 54, 18 + len * 7.5);
    fx.addMany(hoverTicks(x, rect.top + 2, { count: 2, radius: 6, color: '#141416' }));
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Enter') {
      e.preventDefault();
      this.onSubmit();
    }
  };

  private onSubmit = (): void => {
    if (this.hasAttribute('disabled')) return;
    const val = this.input.value.trim();
    if (!val) {
      this.shell.classList.remove('is-kicking');
      void this.shell.offsetWidth;
      this.shell.classList.add('is-kicking');
      this.input.focus();
      return;
    }

    this.sentEcho.textContent = val;
    this.dispatchEvent(new CustomEvent('op-submit', { detail: { value: val }, bubbles: true }));

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playPunch();
      this.shell.classList.remove('is-submitting');
      void this.shell.offsetWidth;
      this.shell.classList.add('is-submitting');

      // Crisp directional burst right off the Send button as the arrow launches out
      const rect = this.goBtn.getBoundingClientRect();
      const cx = rect.right;
      const cy = rect.top + rect.height / 2;

      fx.add(shockwaveRing(cx, cy, { startRadius: 5, endRadius: 36, duration: 0.19, color: '#141416', lineWidth: 2.2 }));
      fx.addMany(speedLines(cx, cy, { count: 5, minDist: 10, maxDist: 44, duration: 0.17 }));
    }

    this.shell.classList.remove('is-returning');
    this.shell.classList.add('is-sent');
    this.input.value = '';
    this.updateMeter();

    if (this.sentTimer !== null) window.clearTimeout(this.sentTimer);
    this.sentTimer = window.setTimeout(() => {
      // Flip fist backward and pull the crimson banner cleanly back to the left!
      this.shell.classList.add('is-returning');
      this.shell.classList.remove('is-sent');
      fx.playPuff();
      this.sentTimer = window.setTimeout(() => {
        this.shell.classList.remove('is-returning');
        this.sentTimer = null;
      }, 320);
    }, 1150);
  };
}

if (!customElements.get('op-input')) {
  customElements.define('op-input', OpInput);
}
