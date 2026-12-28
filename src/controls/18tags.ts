/**
 * Control #18 — <op-tags>
 * Speed-o'-Sound Sonic — "Exploding Shuriken" Dismissible Tag Chips.
 * Clicking any bounty tag spins a 4-blade ninja shuriken onto it and detonates
 * it into comic smoke puffs & paper scraps; "+ Spawn" throws fresh tags in.
 *
 * Attributes:
 *   tags          Comma-separated initial tags (default: "S-BOUNTY,SHADOW,KUNAI")
 *
 * Events:
 *   change        CustomEvent<{ tags: string[]; action: 'detonate' | 'spawn'; tag: string }>
 */

import { fx, hoverTicks, shurikenDetonate, smokePuffs } from '../core/fx';

const EXTRA_TAGS = ['S-BOUNTY', 'SHADOW', 'KUNAI', 'AFTERIMAGE', 'TEN-SHADOW', 'WIND-BLADE'];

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
      max-width: 256px;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    .board {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.48rem;
      width: 100%;
    }

    .chip {
      position: relative;
      appearance: none;
      min-height: 44px;
      padding: 0.35rem 0.65rem;
      border: 2.2px solid #141416;
      border-radius: 6px;
      background: #141416;
      color: #ffffff;
      box-shadow: 3px 3px 0 #facc15;
      font-family: "Archivo Black", "Impact", system-ui, sans-serif;
      font-size: 0.68rem;
      letter-spacing: 0.06em;
      display: inline-flex;
      align-items: center;
      gap: 0.38rem;
      cursor: pointer;
      outline: none;
      transform: skewX(-8deg);
      transition:
        transform 120ms cubic-bezier(0.22, 1.35, 0.36, 1),
        background-color 110ms ease,
        box-shadow 120ms ease;
    }

    .chip:hover {
      background: #c92a2a;
      box-shadow: 3.5px 3.5px 0 #141416;
      transform: skewX(-8deg) translate(-1px, -2px);
    }

    .chip:focus-visible,
    .spawn:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 2px;
    }

    .chip.is-hit {
      background: #facc15;
      color: #141416;
      transform: skewX(-8deg) scale(1.12) rotate(4deg);
    }

    .star {
      width: 13px;
      height: 13px;
      display: block;
      flex-shrink: 0;
      transition: transform 180ms ease;
    }

    .chip:hover .star {
      transform: rotate(135deg);
    }

    .spawn {
      appearance: none;
      min-height: 44px;
      padding: 0.35rem 0.68rem;
      border: 2px dashed #141416;
      border-radius: 6px;
      background: #fafafa;
      color: #141416;
      font-family: "IBM Plex Mono", ui-monospace, monospace;
      font-size: 0.72rem;
      font-weight: 700;
      cursor: pointer;
      outline: none;
      transition: background-color 120ms ease, transform 120ms ease;
    }

    .spawn:hover {
      background: #facc15;
      border-style: solid;
      transform: translateY(-1px);
    }
  </style>

  <div class="board" role="group" aria-label="Exploding Shuriken Ninja Tags"></div>
`;

export class OpTags extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['tags'];
  }

  private board: HTMLDivElement;
  private tags: string[] = ['S-BOUNTY', 'SHADOW', 'KUNAI'];
  private poolIdx = 3;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.board = root.querySelector('.board')!;
  }

  connectedCallback(): void {
    const raw = this.getAttribute('tags');
    if (raw) {
      const parsed = raw.split(',').map((s) => s.trim()).filter(Boolean);
      if (parsed.length) this.tags = parsed;
    }
    this.render();
  }

  attributeChangedCallback(name: string, _o: string | null, n: string | null): void {
    if (name === 'tags' && n && this.isConnected) {
      this.tags = n.split(',').map((s) => s.trim()).filter(Boolean);
      this.render();
    }
  }

  public replay(): void {
    const firstChip = this.board.querySelector<HTMLButtonElement>('.chip');
    if (firstChip) {
      firstChip.click();
    } else {
      this.spawnNext();
    }
  }

  private render(): void {
    this.board.innerHTML = '';

    this.tags.forEach((label, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip';
      btn.title = `Detonate ${label} tag`;
      btn.innerHTML = `
        <span>${label}</span>
        <svg class="star" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 1 L12.6 7.4 L19 10 L12.6 12.6 L10 19 L7.4 12.6 L1 10 L7.4 7.4 Z" fill="#facc15" stroke="#141416" stroke-width="1.5"/>
        </svg>
      `;
      btn.addEventListener('mouseenter', () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = btn.getBoundingClientRect();
        fx.addMany(hoverTicks(r.right - 6, r.top + 6, { count: 2, radius: 8, color: '#facc15' }));
      });
      btn.addEventListener('click', () => this.detonate(idx, btn));
      this.board.appendChild(btn);
    });

    const spawnBtn = document.createElement('button');
    spawnBtn.type = 'button';
    spawnBtn.className = 'spawn';
    spawnBtn.textContent = this.tags.length === 0 ? '↻ Reload Ninja Set' : '+ Throw';
    spawnBtn.addEventListener('click', () => this.spawnNext());
    this.board.appendChild(spawnBtn);
  }

  private detonate(idx: number, btn: HTMLButtonElement): void {
    const removed = this.tags[idx];
    if (!removed) return;
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playSlash();
      btn.classList.add('is-hit');
      fx.addMany(shurikenDetonate(cx, cy));
    }

    window.setTimeout(() => {
      this.tags.splice(idx, 1);
      this.render();
      this.dispatchEvent(
        new CustomEvent('change', {
          detail: { tags: [...this.tags], action: 'detonate', tag: removed },
          bubbles: true,
        }),
      );
    }, 95);
  }

  private spawnNext(): void {
    if (this.tags.length === 0) {
      this.tags = ['S-BOUNTY', 'SHADOW', 'KUNAI'];
    } else {
      let candidate = EXTRA_TAGS[this.poolIdx % EXTRA_TAGS.length];
      this.poolIdx += 1;
      if (this.tags.includes(candidate)) {
        candidate = `${candidate}-${this.poolIdx}`;
      }
      if (this.tags.length >= 4) this.tags.shift();
      this.tags.push(candidate);
    }
    this.render();

    const last = this.tags[this.tags.length - 1];
    this.dispatchEvent(
      new CustomEvent('change', {
        detail: { tags: [...this.tags], action: 'spawn', tag: last },
        bubbles: true,
      }),
    );

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playTick(0.75);
      const r = this.board.getBoundingClientRect();
      fx.addMany(smokePuffs(r.left + r.width / 2, r.top + r.height / 2, 4));
    }
  }
}

if (!customElements.get('op-tags')) {
  customElements.define('op-tags', OpTags);
}
