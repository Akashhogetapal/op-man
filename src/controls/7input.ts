/**
 * Control #7 — <op-input>
 * Kinetic Impact Command Input.
 * Clean white ink-bordered text input with a built-in crimson submit button.
 * Typing kicks the box subtly with rising-pitch micro-ticks and tiny top-edge
 * Canvas 2D sparks; pressing Enter or clicking submit fires a crisp diagonal
 * slash + tight shockwave + ink cracks and stamps "SENT!" cleanly inside.
 *
 * Attributes:
 *   placeholder   Input placeholder text (default: "Type & hit Enter...")
 *   sent-label    Flash stamp label on submit (default: "SENT!")
 *   disabled      Boolean disabled state
 *
 * Events:
 *   input         CustomEvent<{ value: string }>
 *   submit        CustomEvent<{ value: string }>
 */

import {
  crackBolts,
  diagonalSlash,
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

    /* Subtle keystroke recoil kick */
    @keyframes key-kick {
      0%   { transform: translate3d(0, 0, 0); }
      35%  { transform: translate3d(0, 2px, 0) scale(1.01, 0.98); }
      100% { transform: translate3d(0, 0, 0) scale(1, 1); }
    }

    .shell.is-kicking {
      animation: key-kick 120ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Harder recoil on Enter / Submit */
    @keyframes submit-recoil {
      0%   { transform: translate3d(0, 0, 0); }
      28%  { transform: translate3d(5px, 0, 0) scale(0.98, 1.03); }
      65%  { transform: translate3d(-2px, 0, 0); }
      100% { transform: translate3d(0, 0, 0); }
    }

    .shell.is-submitting {
      animation: submit-recoil 220ms cubic-bezier(0.22, 1, 0.36, 1);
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
      transition: background-color 110ms ease, transform 100ms ease;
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

    /* Bottom crimson energy underline that grows as you type */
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

    /* Crisp "SENT!" stamp overlay flashing cleanly on submit */
    .sent-banner {
      position: absolute;
      inset: 0;
      background: #facc15;
      color: #141416;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.84rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      opacity: 0;
      pointer-events: none;
      transform: translateY(100%);
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease;
      z-index: 4;
    }

    .shell.is-sent .sent-banner {
      opacity: 1;
      transform: translateY(0);
    }

    .sent-banner svg {
      width: 16px;
      height: 16px;
      stroke: #141416;
      stroke-width: 3.4;
      stroke-linecap: round;
      stroke-linejoin: round;
      fill: none;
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
    <span class="sent-banner" aria-live="polite">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3.5 10.5 L8 15 L16.5 5.5" />
      </svg>
      <span class="sent-text">SENT!</span>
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
  }

  connectedCallback(): void {
    this.syncAttrs();
    this.input.addEventListener('input', this.onInput);
    this.input.addEventListener('keydown', this.onKeyDown);
    this.goBtn.addEventListener('click', this.onSubmit);
    this.shell.addEventListener('mouseenter', this.onEnter);
  }

  disconnectedCallback(): void {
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
    this.sentText.textContent = this.getAttribute('sent-label') || 'SENT!';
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

  private onInput = (): void => {
    this.updateMeter();
    this.dispatchEvent(new CustomEvent('input', { detail: { value: this.input.value }, bubbles: true }));

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const len = this.input.value.length;
    fx.playTick(Math.min(1, len / 18));

    this.shell.classList.remove('is-kicking');
    void this.shell.offsetWidth;
    this.shell.classList.add('is-kicking');

    // Tiny subtle manga spark off the top edge tracking typing progress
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
      // Gentle empty shake nudge
      this.shell.classList.remove('is-kicking');
      void this.shell.offsetWidth;
      this.shell.classList.add('is-kicking');
      this.input.focus();
      return;
    }

    this.dispatchEvent(new CustomEvent('op-submit', { detail: { value: val }, bubbles: true }));

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playPunch();
      this.shell.classList.remove('is-submitting');
      void this.shell.offsetWidth;
      this.shell.classList.add('is-submitting');

      const rect = this.shell.getBoundingClientRect();
      const cx = rect.right - 22;
      const cy = rect.top + rect.height / 2;

      fx.add(
        diagonalSlash(rect.left + rect.width / 2, cy, {
          length: rect.width * 1.15,
          angle: -0.18,
          duration: 0.22,
          color: '#141416',
          coreColor: '#facc15',
        }),
      );
      fx.add(shockwaveRing(cx, cy, { startRadius: 6, endRadius: 48, duration: 0.2, color: '#141416', lineWidth: 2.6 }));
      fx.addMany(crackBolts(cx, cy, { count: 3, length: 26, duration: 0.17, color: '#141416' }));
      fx.addMany(speedLines(cx, cy, { count: 5, minDist: 14, maxDist: 50, duration: 0.17 }));
    }

    this.shell.classList.add('is-sent');
    this.input.value = '';
    this.updateMeter();

    if (this.sentTimer !== null) window.clearTimeout(this.sentTimer);
    this.sentTimer = window.setTimeout(() => {
      this.shell.classList.remove('is-sent');
      this.sentTimer = null;
    }, 1050);
  };
}

if (!customElements.get('op-input')) {
  customElements.define('op-input', OpInput);
}
