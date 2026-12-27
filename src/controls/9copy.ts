/**
 * Control #9 — <op-copy>
 * One-Punch Copy-to-Clipboard Command Bar.
 * Displays a crisp mono command with a crimson copy-sheets icon button on the
 * right. Hovering peels the two copy sheets apart with a glint & yellow shadow.
 * Clicking copies the text to the real clipboard, fires a tight diagonal slash
 * + shockwave, and stamps an emerald "OK. COPIED!" overlay before resetting.
 *
 * Attributes:
 *   value         Text to display & copy (default: "npm i op-man")
 *   copied-label  Label shown after copy (default: "COPIED!")
 *   disabled      Boolean disabled state
 *
 * Events:
 *   copy          CustomEvent<{ value: string }>
 */

import {
  atomicSlash,
  fx,
  hoverTicks,
  shockwaveRing,
} from '../core/fx';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    :host {
      display: inline-block;
      width: 234px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .copy-btn {
      position: relative;
      width: 100%;
      height: 48px;
      padding: 0;
      border: 3px solid #141416;
      border-radius: 7px;
      background: #ffffff;
      box-shadow: 4px 4px 0 #141416;
      display: flex;
      align-items: center;
      cursor: pointer;
      outline: none;
      overflow: hidden;
      transform: translate3d(var(--mx, 0px), var(--my, 0px), 0);
      transition:
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .copy-btn:hover {
      box-shadow: 5.5px 5.5px 0 #facc15;
    }

    .copy-btn:active {
      transform: translate3d(2px, 2px, 0);
      box-shadow: 2px 2px 0 #141416;
    }

    .copy-btn:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 5px;
    }

    /* Diagonal glint sweep across command bar on hover */
    .copy-btn::after {
      content: "";
      position: absolute;
      top: -25%;
      left: -65%;
      width: 36%;
      height: 150%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(250, 204, 21, 0.48) 48%,
        rgba(255, 255, 255, 0.75) 55%,
        transparent 100%
      );
      transform: skewX(-24deg);
      opacity: 0;
      pointer-events: none;
    }

    .copy-btn:not(.is-copied):hover::after {
      animation: copy-glint 450ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes copy-glint {
      0%   { opacity: 0.95; transform: skewX(-24deg) translate3d(0, 0, 0); }
      100% { opacity: 0;    transform: skewX(-24deg) translate3d(460%, 0, 0); }
    }

    .cmd {
      flex: 1;
      min-width: 0;
      padding: 0 0.75rem;
      text-align: left;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.76rem;
      font-weight: 600;
      color: #141416;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .prompt {
      color: #c92a2a;
      margin-right: 0.35rem;
      font-weight: 700;
    }

    /* Right lacquer-crimson copy-sheets icon cell */
    .icon-cell {
      position: relative;
      z-index: 5;
      flex-shrink: 0;
      width: 44px;
      height: 100%;
      border-left: 2.5px solid #141416;
      background: #c92a2a;
      display: grid;
      place-items: center;
      overflow: hidden;
      transition: background-color 110ms ease;
    }

    .copy-btn:hover .icon-cell {
      background: #dc2626;
    }

    .sheets-svg {
      width: 20px;
      height: 20px;
      overflow: visible;
      position: relative;
      z-index: 1;
    }

    /* Crisp hero-yellow shutter sweeping left -> right over the red cell simultaneously with the green wipe! */
    .icon-shutter {
      position: absolute;
      inset: 0;
      background: #facc15;
      display: grid;
      place-items: center;
      z-index: 2;
      transform: translate3d(-105%, 0, 0);
      will-change: transform;
      transition: transform 420ms cubic-bezier(0.3, 0.9, 0.35, 1);
    }

    .copy-btn.is-copied .icon-shutter {
      transform: translate3d(0%, 0, 0);
    }

    /* Razor-sharp 4-bladed black shuriken — stays 100% opaque while rolling clearly LEFT -> RIGHT and reversing RIGHT -> LEFT! */
    .copied-star {
      position: absolute;
      right: 10px;
      top: 50%;
      margin-top: -12px;
      width: 24px;
      height: 24px;
      overflow: visible;
      pointer-events: none;
      z-index: 6;
      opacity: 1;
      transform: translate3d(-232px, 0, 0) rotate(-720deg);
      will-change: transform;
      transition: transform 520ms cubic-bezier(0.3, 0.9, 0.35, 1);
    }

    .copy-btn.is-copied .copied-star {
      transform: translate3d(0, 0, 0) rotate(0deg);
    }

    .sheet-back,
    .sheet-front {
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    /* Hover peels the two copy sheets slightly apart! */
    .copy-btn:hover .sheet-back {
      transform: translate(-1.8px, -1.8px);
    }

    .copy-btn:hover .sheet-front {
      transform: translate(1.8px, 1.8px);
    }

    /* Emerald "OK. COPIED!" overlay: stops BEFORE the 44px red cell with a sharp katana-cut diagonal bevel! */
    .copied-layer {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 0;
      right: 44px;
      background: #16a34a;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      padding-right: 12px;
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.74rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      clip-path: polygon(0 0, 0 0, -14% 100%, 0 100%);
      transition: clip-path 420ms cubic-bezier(0.3, 0.9, 0.35, 1);
      pointer-events: none;
      z-index: 4;
    }

    /* Sharp katana-cut diagonal bevel at the right end of the green layer */
    .copy-btn.is-copied .copied-layer {
      clip-path: polygon(0 0, 100% 0, 86% 100%, 0 100%);
    }

    /* Thin hero-yellow blade edge right along the sharp diagonal cut */
    .copied-layer::after {
      content: "";
      position: absolute;
      top: -4px;
      right: 9px;
      width: 5px;
      height: 125%;
      background: #facc15;
      border-left: 2px solid #141416;
      transform: rotate(26deg);
      pointer-events: none;
    }

    .copy-btn.is-copied {
      box-shadow: 5px 5px 0 #16a34a;
    }

    .ok-pill {
      padding: 0.15rem 0.42rem;
      border-radius: 999px;
      background: #ffffff;
      color: #141416;
      border: 2px solid #141416;
      font-size: 0.65rem;
      letter-spacing: 0.04em;
      line-height: 1.1;
    }

    @keyframes copy-kick {
      0%   { transform: scale(1); }
      28%  { transform: scale(0.95, 0.92); }
      68%  { transform: scale(1.03); }
      100% { transform: scale(1); }
    }

    .copy-btn.is-kicking {
      animation: copy-kick 210ms cubic-bezier(0.22, 1, 0.36, 1);
    }
  </style>

  <button class="copy-btn" type="button" aria-label="Copy command to clipboard">
    <span class="cmd"><span class="prompt">$</span><span class="cmd-text">npm i @akashhogetapal/op-man</span></span>

    <span class="icon-cell" aria-hidden="true">
      <svg class="sheets-svg" viewBox="0 0 22 22" fill="none">
        <rect class="sheet-back" x="3.5" y="3.5" width="10" height="12" rx="2" fill="#facc15" stroke="#141416" stroke-width="2" />
        <rect class="sheet-front" x="8.5" y="6.5" width="10" height="12" rx="2" fill="#ffffff" stroke="#141416" stroke-width="2" />
      </svg>
      <span class="icon-shutter"></span>
    </span>

    <!-- Black 4-bladed shuriken rolls left -> right across the whole bar and locks into the yellow cell! -->
    <svg class="copied-star" viewBox="0 0 28 28" aria-hidden="true">
      <path
        d="M14 1 L17.6 10.4 L27 14 L17.6 17.6 L14 27 L10.4 17.6 L1 14 L10.4 10.4 Z"
        fill="#141416"
        stroke="#141416"
        stroke-width="1"
        stroke-linejoin="miter"
      />
      <path d="M14 3.5 L15.6 10.5 M24.5 14 L17.5 15.6 M14 24.5 L12.4 17.5 M3.5 14 L10.5 12.4" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.7" />
      <circle cx="14" cy="14" r="2.8" fill="#facc15" stroke="#141416" stroke-width="1.4" />
    </svg>

    <span class="copied-layer" aria-live="polite">
      <span class="ok-pill">OK.</span>
      <span class="copied-text">COPIED!</span>
    </span>
  </button>
`;

export class OpCopy extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['value', 'copied-label', 'disabled'];
  }

  private btn: HTMLButtonElement;
  private cmdText: HTMLSpanElement;
  private copiedText: HTMLSpanElement;
  private resetTimer: number | null = null;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.btn = root.querySelector('.copy-btn')!;
    this.cmdText = root.querySelector('.cmd-text')!;
    this.copiedText = root.querySelector('.copied-text')!;
  }

  connectedCallback(): void {
    this.syncAttrs();
    this.btn.addEventListener('click', this.onClick);
    this.btn.addEventListener('mouseenter', this.onEnter);
    this.btn.addEventListener('mousemove', this.onMove);
    this.btn.addEventListener('mouseleave', this.onLeave);
  }

  disconnectedCallback(): void {
    this.btn.removeEventListener('click', this.onClick);
    this.btn.removeEventListener('mouseenter', this.onEnter);
    this.btn.removeEventListener('mousemove', this.onMove);
    this.btn.removeEventListener('mouseleave', this.onLeave);
    if (this.resetTimer !== null) window.clearTimeout(this.resetTimer);
  }

  attributeChangedCallback(): void {
    this.syncAttrs();
  }

  get value(): string {
    return this.getAttribute('value') || 'npm i @akashhogetapal/op-man';
  }

  private syncAttrs(): void {
    this.cmdText.textContent = this.value;
    this.copiedText.textContent = this.getAttribute('copied-label') || 'COPIED!';
    this.btn.disabled = this.hasAttribute('disabled');
  }

  private onEnter = (): void => {
    if (this.hasAttribute('disabled') || this.btn.classList.contains('is-copied')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.right - 10, rect.top + 4, { count: 3, radius: 11, color: '#141416' }));
  };

  private onMove = (e: MouseEvent): void => {
    if (this.hasAttribute('disabled') || this.btn.classList.contains('is-copied')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = this.btn.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    this.btn.style.setProperty('--mx', `${(nx * 3).toFixed(1)}px`);
    this.btn.style.setProperty('--my', `${(ny * 2.2).toFixed(1)}px`);
  };

  private onLeave = (): void => {
    this.btn.style.setProperty('--mx', '0px');
    this.btn.style.setProperty('--my', '0px');
  };

  private onClick = (): void => {
    if (this.hasAttribute('disabled')) return;
    const text = this.value;

    // Copy to real clipboard (with fallback for older browsers / non-HTTPS contexts)
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      } catch {
        // Ignore clipboard errors in restricted environments
      }
    }
    this.dispatchEvent(new CustomEvent('copy', { detail: { value: text }, bubbles: true }));

    this.btn.classList.add('is-copied');
    this.btn.style.setProperty('--mx', '0px');
    this.btn.style.setProperty('--my', '0px');

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playTick(0.92);
      this.btn.classList.remove('is-kicking');
      void this.btn.offsetWidth;
      this.btn.classList.add('is-kicking');

      const rect = this.btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // Atomic Samurai 3-hit crisscrossing katana slash + tight emerald ring
      fx.addMany(atomicSlash(cx, cy, rect.width * 0.78));
      fx.add(shockwaveRing(rect.right - 22, cy, { startRadius: 5, endRadius: 36, duration: 0.19, color: '#141416', lineWidth: 2.2 }));
    }

    if (this.resetTimer !== null) window.clearTimeout(this.resetTimer);
    this.resetTimer = window.setTimeout(() => {
      this.btn.classList.remove('is-copied');
      this.resetTimer = null;
    }, 1800);
  };

  public reset(): void {
    if (this.resetTimer !== null) {
      window.clearTimeout(this.resetTimer);
      this.resetTimer = null;
    }
    this.btn.classList.remove('is-copied');
  }

  public replay(): void {
    this.reset();
    window.requestAnimationFrame(() => this.onClick());
  }
}

if (!customElements.get('op-copy')) {
  customElements.define('op-copy', OpCopy);
}
