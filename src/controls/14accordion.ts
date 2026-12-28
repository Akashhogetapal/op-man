/**
 * Control #14 — <op-accordion>
 * Genos "Demon Cyborg" — Incineration Cannon Tactical Vent Accordion.
 * Clicking any sealed titanium vent unlatches dual mechanical clamps, fires an
 * amber-crimson thermal plasma jet along the seam, and hydraulically expands
 * the cyborg spec drawer.
 *
 * Attributes:
 *   open-index    Index of initially open vent ("0", "1", "2", or "-1" for all sealed)
 *
 * Events:
 *   change        CustomEvent<{ index: number; title: string; open: boolean }>
 */

import { fx, hoverTicks, incinerationJet, shockwaveRing, smokePuffs } from '../core/fx';

interface VentItem {
  code: string;
  title: string;
  spec: string;
  metric: string;
  detail: string;
}

const VENTS: VentItem[] = [
  {
    code: 'VENT-01',
    title: 'CORE: INCINERATION CANNON',
    spec: '9,800°C PLASMA',
    metric: 'OUTPUT 98%',
    detail: 'Dual palm ports unlatch to release a concentrated thermal beam capable of vaporizing city-block threats.',
  },
  {
    code: 'VENT-02',
    title: 'ARMS: JET DRIVE ARROW',
    spec: 'MACH 4.2 THRUST',
    metric: 'BOOST +340%',
    detail: 'Rear shoulder boosters ignite in sequence, propelling the cyborg frame forward like an armor-piercing shell.',
  },
  {
    code: 'VENT-03',
    title: 'BLITZ: TRUE SPIRAL INCINERATE',
    spec: '1.4 GW OVERCLOCK',
    metric: 'CORE LIMIT',
    detail: 'Helical chest reactor vents spin open at full aperture — maximum destructive yield for 10 seconds.',
  },
];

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
      max-width: 470px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .stack {
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      width: 100%;
    }

    .vent {
      position: relative;
      border: 2.5px solid #141416;
      border-radius: 7px;
      background: #ffffff;
      box-shadow: 4px 4px 0 #141416;
      overflow: hidden;
      transition:
        transform 140ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 140ms cubic-bezier(0.22, 1, 0.36, 1),
        border-color 140ms ease;
    }

    .vent.is-open {
      border-color: #141416;
      box-shadow: 5px 5px 0 #c92a2a;
    }

    .trigger {
      position: relative;
      appearance: none;
      width: 100%;
      min-height: 46px;
      padding: 0.55rem 0.78rem;
      border: 0;
      background: #141416;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.55rem;
      cursor: pointer;
      text-align: left;
      outline: none;
      transition: background-color 130ms ease;
    }

    .trigger:hover {
      background: #222228;
    }

    .trigger:focus-visible {
      outline: 3px solid #facc15;
      outline-offset: -3px;
    }

    .vent.is-open .trigger {
      background: #141416;
    }

    .left {
      display: flex;
      align-items: center;
      gap: 0.52rem;
      min-width: 0;
    }

    .led {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #52525b;
      border: 1.5px solid #a1a1aa;
      flex-shrink: 0;
      transition: background-color 140ms ease, box-shadow 140ms ease, border-color 140ms ease;
    }

    .trigger:hover .led {
      background: #f97316;
      border-color: #facc15;
    }

    .vent.is-open .led {
      background: #facc15;
      border-color: #ffffff;
      box-shadow: 0 0 8px #f97316;
    }

    .code {
      padding: 0.1rem 0.36rem;
      border-radius: 3px;
      background: #27272a;
      color: #facc15;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      flex-shrink: 0;
    }

    .vent.is-open .code {
      background: #c92a2a;
      color: #ffffff;
    }

    .title {
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.74rem;
      letter-spacing: 0.04em;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .clamp {
      display: inline-flex;
      align-items: center;
      gap: 0.32rem;
      flex-shrink: 0;
    }

    .spec-chip {
      padding: 0.12rem 0.4rem;
      border-radius: 3px;
      border: 1.4px solid #3f3f46;
      background: #1f1f24;
      color: #e4e4e7;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.68rem;
      font-weight: 600;
      white-space: nowrap;
    }

    .vent.is-open .spec-chip {
      background: #facc15;
      border-color: #141416;
      color: #141416;
    }

    .chevron {
      width: 18px;
      height: 18px;
      display: grid;
      place-items: center;
      border-radius: 3px;
      background: #27272a;
      color: #facc15;
      font-family: "IBM Plex Mono", monospace;
      font-size: 0.76rem;
      font-weight: 700;
      transition: transform 200ms cubic-bezier(0.22, 1.35, 0.36, 1), background-color 140ms ease;
    }

    .vent.is-open .chevron {
      transform: rotate(180deg);
      background: #c92a2a;
      color: #ffffff;
    }

    /* Thermal plasma seam line between trigger and drawer */
    .seam {
      height: 3px;
      width: 100%;
      background: linear-gradient(90deg, #c92a2a 0%, #f97316 35%, #facc15 50%, #f97316 65%, #c92a2a 100%);
      transform: scaleX(0);
      transform-origin: center;
      transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .vent.is-open .seam {
      transform: scaleX(1);
    }

    .drawer {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows 220ms cubic-bezier(0.22, 1, 0.36, 1);
      background: #fafafa;
    }

    .vent.is-open .drawer {
      grid-template-rows: 1fr;
    }

    .drawer-inner {
      overflow: hidden;
    }

    .body {
      padding: 0.65rem 0.82rem 0.72rem;
      display: flex;
      flex-direction: column;
      gap: 0.42rem;
    }

    .desc {
      margin: 0;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      font-size: 0.78rem;
      line-height: 1.42;
      color: #27272a;
    }

    .telemetry {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      padding-top: 0.2rem;
    }

    .heat-track {
      flex: 1;
      height: 8px;
      border: 1.6px solid #141416;
      border-radius: 999px;
      background: #e4e4e7;
      overflow: hidden;
    }

    .heat-fill {
      height: 100%;
      width: 0%;
      background: repeating-linear-gradient(
        -45deg,
        #c92a2a 0px,
        #c92a2a 6px,
        #facc15 6px,
        #facc15 12px
      );
      transition: width 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .vent.is-open .heat-fill {
      width: 92%;
    }

    .metric {
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.7rem;
      font-weight: 600;
      color: #141416;
      white-space: nowrap;
    }

    @media (max-width: 520px) {
      .spec-chip {
        display: none;
      }
      .title {
        font-size: 0.7rem;
      }
    }
  </style>

  <div class="stack"></div>
`;

export class OpAccordion extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['open-index'];
  }

  private stack: HTMLDivElement;
  private openIndex = 0;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.stack = root.querySelector('.stack')!;
  }

  connectedCallback(): void {
    const attr = this.getAttribute('open-index');
    if (attr !== null) {
      const parsed = Number(attr);
      if (!Number.isNaN(parsed)) this.openIndex = parsed;
    }
    this.render();
  }

  attributeChangedCallback(name: string, _oldVal: string | null, newVal: string | null): void {
    if (name === 'open-index' && newVal !== null && this.isConnected) {
      const parsed = Number(newVal);
      if (!Number.isNaN(parsed)) {
        this.openIndex = parsed;
        this.syncState();
      }
    }
  }

  public replay(): void {
    const next = (this.openIndex + 1) % VENTS.length;
    this.toggleVent(next, true);
  }

  private render(): void {
    this.stack.innerHTML = '';
    VENTS.forEach((v, idx) => {
      const item = document.createElement('div');
      item.className = 'vent';
      const panelId = `vent-panel-${idx}`;
      const btnId = `vent-btn-${idx}`;
      item.innerHTML = `
        <button class="trigger" id="${btnId}" type="button" aria-expanded="false" aria-controls="${panelId}">
          <span class="left">
            <span class="led" aria-hidden="true"></span>
            <span class="code">${v.code}</span>
            <span class="title">${v.title}</span>
          </span>
          <span class="clamp" aria-hidden="true">
            <span class="spec-chip">${v.spec}</span>
            <span class="chevron">▾</span>
          </span>
        </button>
        <div class="seam" aria-hidden="true"></div>
        <div class="drawer" id="${panelId}" role="region" aria-labelledby="${btnId}">
          <div class="drawer-inner">
            <div class="body">
              <p class="desc">${v.detail}</p>
              <div class="telemetry">
                <div class="heat-track" aria-hidden="true"><div class="heat-fill"></div></div>
                <span class="metric">${v.metric}</span>
              </div>
            </div>
          </div>
        </div>
      `;

      const btn = item.querySelector<HTMLButtonElement>('.trigger')!;
      btn.addEventListener('click', () => this.toggleVent(idx));
      btn.addEventListener('mouseenter', () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = btn.getBoundingClientRect();
        fx.addMany(hoverTicks(r.right - 14, r.top + r.height / 2, { count: 2, radius: 10, color: '#f97316' }));
      });
      this.stack.appendChild(item);
    });
    this.syncState();
  }

  private toggleVent(idx: number, forceOpen = false): void {
    const opening = forceOpen ? true : this.openIndex !== idx;
    this.openIndex = opening ? idx : -1;
    this.syncState();

    const ventEl = this.stack.children[idx] as HTMLElement | undefined;
    const v = VENTS[idx];
    this.dispatchEvent(
      new CustomEvent('change', {
        detail: { index: idx, title: v.title, open: opening },
        bubbles: true,
      }),
    );

    if (!ventEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ventEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const seamY = rect.top + 46;

    if (opening) {
      fx.playIncinerate();
      fx.shake(ventEl, 3, 140);
      fx.addMany(incinerationJet(cx, seamY, Math.min(rect.width * 0.92, 340)));
      fx.add(shockwaveRing(cx, seamY, { startRadius: 12, endRadius: 72, duration: 0.24, color: '#f97316', lineWidth: 3 }));
    } else {
      fx.playPuff();
      fx.addMany(smokePuffs(cx, seamY, 4));
    }
  }

  private syncState(): void {
    const vents = this.stack.querySelectorAll<HTMLElement>('.vent');
    vents.forEach((el, idx) => {
      const isOpen = idx === this.openIndex;
      el.classList.toggle('is-open', isOpen);
      const btn = el.querySelector<HTMLButtonElement>('.trigger');
      btn?.setAttribute('aria-expanded', String(isOpen));
    });
  }
}

if (!customElements.get('op-accordion')) {
  customElements.define('op-accordion', OpAccordion);
}
