/**
 * Control #19 — <op-alert>
 * Hero Association HQ — "Disaster Level: GOD" Anime Eye-Catch Cut-In Trigger.
 * Clicking fires a high-impact diagonal anime broadcast cut-in strip across the
 * viewport with scrolling hazard chevrons, siren synth, and instant dismiss.
 *
 * Attributes:
 *   level         Threat level label (default: "DISASTER LEVEL: GOD")
 *
 * Events:
 *   alert         CustomEvent<{ level: string; count: number }>
 */

import { fx, hoverTicks, mangaStamp, shockwaveRing, speedLines } from '../core/fx';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    *, *::before, *::after {
      box-sizing: border-box;
    }

    :host {
      display: inline-block;
      min-width: 0;
      max-width: 100%;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .siren-btn {
      position: relative;
      appearance: none;
      min-height: 54px;
      padding: 0;
      border: 3px solid #141416;
      border-radius: 8px;
      background: #141416;
      color: #ffffff;
      box-shadow: 5px 5px 0 #c92a2a;
      cursor: pointer;
      outline: none;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      width: min(232px, 100%);
      transition:
        transform 130ms cubic-bezier(0.22, 1.35, 0.36, 1),
        box-shadow 130ms ease;
    }

    .siren-btn:hover {
      transform: translate(-2px, -2px);
      box-shadow: 6.5px 6.5px 0 #facc15;
    }

    .siren-btn:active {
      transform: translate(2px, 2px);
      box-shadow: 2px 2px 0 #141416;
    }

    .siren-btn:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 3px;
    }

    .hazard {
      height: 7px;
      width: 100%;
      background: repeating-linear-gradient(
        -45deg,
        #facc15 0px,
        #facc15 8px,
        #141416 8px,
        #141416 16px
      );
    }

    .core {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.52rem;
      padding: 0.55rem 0.85rem;
      background: #c92a2a;
      transition: background-color 120ms ease, color 120ms ease;
    }

    .siren-btn:hover .core {
      background: #141416;
      color: #facc15;
    }

    .beacon {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #facc15;
      border: 2px solid #141416;
      box-shadow: 0 0 8px #facc15;
      animation: siren-blink 0.95s ease-in-out infinite;
      flex-shrink: 0;
    }

    @keyframes siren-blink {
      0%, 100% { transform: scale(0.88); opacity: 0.75; }
      50%      { transform: scale(1.18); opacity: 1; }
    }

    .label {
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.76rem;
      letter-spacing: 0.07em;
      white-space: nowrap;
    }
  </style>

  <button class="siren-btn" type="button">
    <span class="hazard" aria-hidden="true"></span>
    <span class="core">
      <span class="beacon" aria-hidden="true"></span>
      <span class="label">SOUND GOD SIREN</span>
    </span>
    <span class="hazard" aria-hidden="true"></span>
  </button>
`;

const CUTIN_STYLE_ID = 'op-man-god-cutin-style';

function ensureCutInStyles(): void {
  if (document.getElementById(CUTIN_STYLE_ID)) return;
  const st = document.createElement('style');
  st.id = CUTIN_STYLE_ID;
  st.textContent = `
    .op-god-cutin {
      position: fixed;
      left: -6vw;
      right: -6vw;
      top: 50%;
      z-index: 2147483645;
      transform: translateY(-50%) rotate(-5deg);
      background: #141416;
      color: #ffffff;
      border-top: 4px solid #facc15;
      border-bottom: 4px solid #facc15;
      box-shadow: 0 14px 40px rgba(20, 20, 22, 0.55), 0 0 0 5px #c92a2a;
      pointer-events: auto;
      cursor: pointer;
      overflow: hidden;
      animation: op-cutin-slash 1850ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes op-cutin-slash {
      0%   { opacity: 0; transform: translateY(-50%) rotate(-5deg) scaleY(0.08) translateX(-18vw); }
      14%  { opacity: 1; transform: translateY(-50%) rotate(-5deg) scaleY(1.04) translateX(0); }
      22%  { opacity: 1; transform: translateY(-50%) rotate(-5deg) scaleY(1) translateX(0); }
      84%  { opacity: 1; transform: translateY(-50%) rotate(-5deg) scaleY(1) translateX(0); }
      100% { opacity: 0; transform: translateY(-50%) rotate(-5deg) scaleY(0.12) translateX(18vw); }
    }
    .op-god-hazard {
      height: 10px;
      background: repeating-linear-gradient(
        -45deg,
        #facc15 0px,
        #facc15 14px,
        #141416 14px,
        #141416 28px
      );
      animation: op-hazard-scroll 0.6s linear infinite;
    }
    @keyframes op-hazard-scroll {
      from { background-position: 0 0; }
      to   { background-position: 40px 0; }
    }
    .op-god-inner {
      padding: 0.9rem 8vw;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 0.65rem 1.1rem;
      background: linear-gradient(90deg, #141416 0%, #8c1d22 30%, #c92a2a 50%, #8c1d22 70%, #141416 100%);
      text-align: center;
    }
    .op-god-tag {
      padding: 0.18rem 0.55rem;
      border: 2px solid #141416;
      background: #facc15;
      color: #141416;
      font-family: "Archivo Black", "Impact", sans-serif;
      font-size: 0.75rem;
      letter-spacing: 0.1em;
    }
    .op-god-title {
      font-family: "Archivo Black", "Impact", sans-serif;
      font-size: clamp(1.25rem, 3.8vw, 2.1rem);
      letter-spacing: 0.05em;
      color: #ffffff;
      text-shadow: 3px 3px 0 #141416;
    }
    .op-god-sub {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.75rem;
      font-weight: 600;
      color: #fef08a;
    }
  `;
  document.head.appendChild(st);
}

export class OpAlert extends HTMLElement {
  private btn: HTMLButtonElement;
  private count = 0;
  private activeBanner: HTMLElement | null = null;
  private removeTimer: number | null = null;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.btn = root.querySelector('.siren-btn')!;
  }

  connectedCallback(): void {
    this.btn.addEventListener('click', this.fireAlert);
    this.btn.addEventListener('mouseenter', this.onEnter);
    window.addEventListener('keydown', this.onEsc);
  }

  disconnectedCallback(): void {
    this.btn.removeEventListener('click', this.fireAlert);
    this.btn.removeEventListener('mouseenter', this.onEnter);
    window.removeEventListener('keydown', this.onEsc);
    this.dismissCutIn();
  }

  public replay(): void {
    this.fireAlert();
  }

  private onEnter = (): void => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = this.btn.getBoundingClientRect();
    fx.addMany(hoverTicks(r.left + r.width / 2, r.top + 3, { count: 3, radius: 11, color: '#c92a2a' }));
  };

  private onEsc = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.activeBanner) {
      this.dismissCutIn();
    }
  };

  private dismissCutIn(): void {
    if (this.removeTimer !== null) {
      window.clearTimeout(this.removeTimer);
      this.removeTimer = null;
    }
    this.activeBanner?.remove();
    this.activeBanner = null;
  }

  private fireAlert = (): void => {
    this.count += 1;
    const level = this.getAttribute('level') || 'DISASTER LEVEL: GOD';
    this.dispatchEvent(
      new CustomEvent('alert', {
        detail: { level, count: this.count },
        bubbles: true,
      }),
    );

    ensureCutInStyles();
    this.dismissCutIn();

    const banner = document.createElement('div');
    banner.className = 'op-god-cutin';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.innerHTML = `
      <div class="op-god-hazard" aria-hidden="true"></div>
      <div class="op-god-inner">
        <span class="op-god-tag">HERO HQ // PROPHECY</span>
        <span class="op-god-title">${level}</span>
        <span class="op-god-sub">[CLICK OR ESC TO CLEAR]</span>
      </div>
      <div class="op-god-hazard" aria-hidden="true"></div>
    `;
    banner.addEventListener('click', () => this.dismissCutIn());
    document.body.appendChild(banner);
    this.activeBanner = banner;

    this.removeTimer = window.setTimeout(() => {
      this.dismissCutIn();
    }, 1860);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    fx.playMechaLock(0.75);
    window.setTimeout(() => fx.playPunch(), 90);
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    fx.add(shockwaveRing(cx, cy, { startRadius: 20, endRadius: 220, duration: 0.34, color: '#c92a2a', lineWidth: 5 }));
    fx.addMany(speedLines(cx, cy, { count: 14, minDist: 45, maxDist: 240, duration: 0.28 }));
    fx.addMany(mangaStamp(cx, cy - 64, 'ドォン!', 'EMERGENCY', { color: '#facc15', size: 26 }));
  };
}

if (!customElements.get('op-alert')) {
  customElements.define('op-alert', OpAlert);
}
