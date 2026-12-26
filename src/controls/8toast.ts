/**
 * Control #8 — <op-toast>
 * 3 Interactive Manga Toast Launchers + Swipe-to-Flick Dismissable Toasts.
 * Inside the card: 3 slanted comic action tiles with unique live-animated hover
 * icons (check-pop, revving spinner, popping trash lid).
 * Toasts:
 *   - Hovering any toast pauses its countdown & lifts it cleanly.
 *   - Grab & swipe any toast right to flick it off-screen with a dust trail!
 *   - DELETE toast's UNDO button flips it live into a green "RESTORED!" flash.
 *   - PROCESS toast charges live and snaps into "PROCESS COMPLETE".
 *
 * Attributes:
 *   duration      Auto-dismiss duration in ms (default: 3600)
 *   disabled      Boolean disabled state
 *
 * Events:
 *   toast         CustomEvent<{ count: number; kind: 'success' | 'process' | 'delete' }>
 */

import {
  afterimageDash,
  crackBolts,
  flickTrail,
  fx,
  hoverTicks,
  shockwaveRing,
  smokePuffs,
  speedLines,
} from '../core/fx';

type ToastKind = 'success' | 'process' | 'delete';

let toastStack: HTMLDivElement | null = null;

function ensureToastInfra(): HTMLDivElement {
  if (!document.getElementById('op-toast-global-styles')) {
    const style = document.createElement('style');
    style.id = 'op-toast-global-styles';
    style.textContent = `
      @keyframes op-toast-spin {
        to { transform: rotate(360deg); }
      }
      @keyframes op-toast-fist-hit {
        0%   { opacity: 0; transform: scale(1.65) rotate(-8deg); }
        24%  { opacity: 1; transform: scale(1.1) rotate(-2deg); }
        46%  { opacity: 1; transform: scale(0.84) rotate(2deg); }
        68%  { opacity: 1; transform: scale(0.94) rotate(0deg); }
        100% { opacity: 0; transform: scale(0.65) rotate(3deg); }
      }
    `;
    document.head.appendChild(style);
  }

  if (toastStack && document.body.contains(toastStack)) return toastStack;
  const stack = document.createElement('div');
  stack.setAttribute('data-op-toast-stack', '');
  Object.assign(stack.style, {
    position: 'fixed',
    right: '24px',
    bottom: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    zIndex: '2147482900',
    pointerEvents: 'none',
    maxWidth: 'calc(100vw - 32px)',
  });
  document.body.appendChild(stack);
  toastStack = stack;
  return stack;
}

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = /* html */ `
  <style>
    :host {
      display: inline-block;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    :host([disabled]) {
      opacity: 0.45;
      pointer-events: none;
    }

    .deck {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }

    /* Slanted manga action tiles with live-animated icons */
    .tile {
      position: relative;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 5px;
      width: 78px;
      height: 66px;
      padding: 0;
      background: #ffffff;
      color: #141416;
      border: 2.5px solid #141416;
      border-radius: 7px;
      box-shadow: 3.5px 3.5px 0 #141416;
      transform: skewX(-10deg) translate3d(0, 0, 0);
      cursor: pointer;
      outline: none;
      overflow: hidden;
      transition:
        transform 160ms cubic-bezier(0.22, 1, 0.36, 1),
        box-shadow 160ms cubic-bezier(0.22, 1, 0.36, 1),
        background-color 120ms ease;
    }

    .tile:focus-visible {
      outline: 3px solid #c92a2a;
      outline-offset: 4px;
    }

    .tile:hover {
      transform: skewX(-10deg) translate3d(-2px, -4px, 0);
    }

    .tile:active {
      transform: skewX(-10deg) translate3d(2px, 2px, 0);
      box-shadow: 1.5px 1.5px 0 #141416;
    }

    .tile.success:hover { box-shadow: 5.5px 5.5px 0 #16a34a; }
    .tile.process:hover { box-shadow: 5.5px 5.5px 0 #facc15; }
    .tile.delete:hover  { box-shadow: 5.5px 5.5px 0 #c92a2a; }

    /* Diagonal glint sweep across tile on hover */
    .tile::after {
      content: "";
      position: absolute;
      top: -25%;
      left: -85%;
      width: 55%;
      height: 150%;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(250, 204, 21, 0.5) 48%,
        rgba(255, 255, 255, 0.78) 55%,
        transparent 100%
      );
      transform: skewX(-18deg) translate3d(0, 0, 0);
      opacity: 0;
      pointer-events: none;
    }

    .tile:hover::after {
      animation: tile-glint 400ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes tile-glint {
      0%   { opacity: 0.95; transform: skewX(-18deg) translate3d(0, 0, 0); }
      100% { opacity: 0;    transform: skewX(-18deg) translate3d(380%, 0, 0); }
    }

    .tile-inner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      transform: skewX(10deg);
    }

    .icon-pill {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      border: 2px solid #141416;
      display: grid;
      place-items: center;
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .tile.success .icon-pill { background: #16a34a; }
    .tile.process .icon-pill { background: #facc15; border-radius: 50%; }
    .tile.delete  .icon-pill { background: #c92a2a; }

    /* Unique hover icon animations for each of the 3 tiles */
    .tile.success:hover .icon-pill {
      transform: scale(1.14) rotate(-6deg);
    }

    .tile.process .spin-svg {
      transition: transform 200ms ease;
    }

    .tile.process:hover .spin-svg {
      animation: rev-spin 520ms linear infinite;
    }

    @keyframes rev-spin {
      to { transform: rotate(360deg); }
    }

    .tile.delete .lid {
      transform-box: fill-box;
      transform-origin: 15% 100%;
      transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .tile.delete:hover .lid {
      transform: rotate(-28deg) translateY(-1.5px);
    }

    .tile-text {
      font-family: "Archivo Black", "Impact", "Arial Black", system-ui, sans-serif;
      font-size: 0.58rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      line-height: 1;
    }

    @keyframes tile-kick {
      0%   { transform: skewX(-10deg) scale(1); }
      30%  { transform: skewX(-10deg) scale(0.88, 0.86); }
      72%  { transform: skewX(-10deg) translate3d(-2px, -6px, 0) scale(1.06); }
      100% { transform: skewX(-10deg) translate3d(0, 0, 0) scale(1); }
    }

    .tile.is-kicking {
      animation: tile-kick 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }
  </style>

  <div class="deck">
    <button class="tile success" type="button" data-kind="success">
      <span class="tile-inner">
        <span class="icon-pill" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3.5 10.5 L8 15 L16.5 5.5" />
          </svg>
        </span>
        <span class="tile-text">SUCCESS</span>
      </span>
    </button>

    <button class="tile process" type="button" data-kind="process">
      <span class="tile-inner">
        <span class="icon-pill" aria-hidden="true">
          <svg class="spin-svg" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="#141416" stroke-width="2.8" stroke-linecap="round">
            <path d="M10 2.5 A7.5 7.5 0 1 1 3.2 13.2" />
          </svg>
        </span>
        <span class="tile-text">PROCESS</span>
      </span>
    </button>

    <button class="tile delete" type="button" data-kind="delete">
      <span class="tile-inner">
        <span class="icon-pill" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="overflow: visible">
            <g class="lid">
              <path d="M4 6 H16" />
              <path d="M8 6 V4 H12 V6" />
            </g>
            <path d="M6 6 L7 16 H13 L14 6" />
          </svg>
        </span>
        <span class="tile-text">DELETE</span>
      </span>
    </button>
  </div>
`;

export class OpToast extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['duration', 'disabled'];
  }

  private tiles: HTMLButtonElement[];
  private count = 0;
  private lastKind: ToastKind = 'success';

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.appendChild(TEMPLATE.content.cloneNode(true));
    this.tiles = Array.from(root.querySelectorAll('.tile'));
  }

  connectedCallback(): void {
    this.tiles.forEach((btn) => {
      btn.addEventListener('click', this.onTriggerClick);
      btn.addEventListener('mouseenter', this.onTriggerEnter);
    });
  }

  disconnectedCallback(): void {
    this.tiles.forEach((btn) => {
      btn.removeEventListener('click', this.onTriggerClick);
      btn.removeEventListener('mouseenter', this.onTriggerEnter);
    });
  }

  get duration(): number {
    const raw = Number(this.getAttribute('duration') ?? 3600);
    return Math.max(1500, Number.isFinite(raw) ? raw : 3600);
  }

  private onTriggerEnter = (e: Event): void => {
    if (this.hasAttribute('disabled') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const btn = e.currentTarget as HTMLButtonElement;
    const kind = btn.dataset.kind;
    const color = kind === 'success' ? '#16a34a' : kind === 'delete' ? '#c92a2a' : '#141416';
    const rect = btn.getBoundingClientRect();
    fx.addMany(hoverTicks(rect.left + rect.width / 2, rect.top + 2, { count: 3, radius: 11, color }));
  };

  private onTriggerClick = (e: Event): void => {
    if (this.hasAttribute('disabled')) return;
    const btn = e.currentTarget as HTMLButtonElement;
    const kind = (btn.dataset.kind as ToastKind) || 'success';

    this.lastKind = kind;
    this.count += 1;
    this.dispatchEvent(new CustomEvent('toast', { detail: { count: this.count, kind }, bubbles: true }));

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      btn.classList.remove('is-kicking');
      void btn.offsetWidth;
      btn.classList.add('is-kicking');
    }

    this.spawnToast(kind);
  };

  public replay(): void {
    const btn = this.tiles.find((t) => t.dataset.kind === this.lastKind) || this.tiles[0];
    if (btn) btn.click();
  }

  private spawnToast(kind: ToastKind): void {
    const stack = ensureToastInfra();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    while (stack.children.length >= 3) {
      stack.firstElementChild?.remove();
    }

    if (kind === 'success') {
      this.spawnSuccessPill(stack, reduced);
    } else if (kind === 'process') {
      this.spawnProcessHud(stack, reduced);
    } else {
      this.spawnDeleteTicket(stack, reduced);
    }
  }

  /** Helper: attach swipe-right-to-flick dismiss + auto-dismiss to any toast element. */
  private wireDismiss(
    el: HTMLElement,
    reduced: boolean,
    durationMs: number,
    onCleanup?: () => void,
  ): { dismiss: (flicked: boolean) => void; resetTimer: (ms: number) => void } {
    let dismissed = false;
    let autoTimer = window.setTimeout(() => dismiss(false), durationMs);

    const dismiss = (flicked: boolean) => {
      if (dismissed) return;
      dismissed = true;
      window.clearTimeout(autoTimer);
      onCleanup?.();
      const rect = el.getBoundingClientRect();
      if (!reduced) {
        if (flicked) {
          fx.playPunch();
          fx.addMany(flickTrail(rect.left + 30, rect.top + rect.height / 2));
        } else {
          fx.playPuff();
          fx.addMany(smokePuffs(rect.left + rect.width / 2, rect.top + rect.height / 2, 5));
        }
      }
      el.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease';
      el.style.opacity = '0';
      el.style.transform = flicked ? 'translate3d(260px, -24px, 0) rotate(12deg)' : 'scale(0.86)';
      window.setTimeout(() => el.remove(), 220);
    };

    const resetTimer = (ms: number) => {
      window.clearTimeout(autoTimer);
      autoTimer = window.setTimeout(() => dismiss(false), ms);
    };

    // Swipe-right to flick off-screen
    let dragStartX = 0;
    let dragging = false;
    let dragDx = 0;
    const baseTransform = el.dataset.baseTransform || '';

    el.addEventListener('pointerdown', (ev) => {
      if ((ev.target as HTMLElement).closest('button')) return;
      dragging = true;
      dragStartX = ev.clientX;
      dragDx = 0;
      el.style.cursor = 'grabbing';
      el.style.transition = 'none';
      el.setPointerCapture(ev.pointerId);
      window.clearTimeout(autoTimer);
    });

    el.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      dragDx = Math.max(-16, ev.clientX - dragStartX);
      el.style.transform = `${baseTransform} translate3d(${dragDx.toFixed(1)}px, 0, 0) rotate(${(dragDx * 0.04).toFixed(1)}deg)`;
    });

    const endDrag = (ev: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      el.style.cursor = 'grab';
      if (el.hasPointerCapture(ev.pointerId)) el.releasePointerCapture(ev.pointerId);
      if (dragDx > 64) {
        dismiss(true);
      } else {
        el.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = baseTransform || 'translate3d(0, 0, 0)';
        resetTimer(2000);
      }
    };

    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);

    return { dismiss, resetTimer };
  }

  /** 1. SUCCESS — Sonic Afterimage Dash-In Stamp Card ("OK · SAVED") */
  private spawnSuccessPill(stack: HTMLDivElement, reduced: boolean): void {
    const card = document.createElement('div');
    card.dataset.baseTransform = 'skewX(-8deg)';
    Object.assign(card.style, {
      position: 'relative',
      alignSelf: 'flex-end',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '10px',
      padding: '9px 14px 9px 10px',
      background: '#ffffff',
      color: '#141416',
      border: '3px solid #141416',
      borderRadius: '6px',
      boxShadow: '5px 5px 0 #16a34a',
      pointerEvents: 'auto',
      cursor: 'grab',
      fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
      transform: reduced ? 'skewX(-8deg)' : 'skewX(-8deg) translate3d(120px, 0, 0) scale(1.18, 0.86)',
      opacity: reduced ? '1' : '0',
      transition: reduced ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 110ms ease',
    });

    const inner = document.createElement('div');
    Object.assign(inner.style, {
      transform: 'skewX(8deg)',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '10px',
    });

    // Iconic OPM "OK." emerald stamp badge
    const okStamp = document.createElement('span');
    okStamp.textContent = 'OK.';
    Object.assign(okStamp.style, {
      width: '34px',
      height: '34px',
      borderRadius: '50%',
      background: '#16a34a',
      color: '#ffffff',
      border: '2.5px solid #141416',
      boxShadow: '2px 2px 0 #facc15',
      display: 'grid',
      placeItems: 'center',
      fontFamily: '"Archivo Black", "Impact", "Arial Black", system-ui, sans-serif',
      fontSize: '0.68rem',
      letterSpacing: '0.02em',
      flexShrink: '0',
    });

    const copy = document.createElement('div');
    const title = document.createElement('div');
    title.textContent = 'SAVED CLEANLY';
    Object.assign(title.style, {
      fontFamily: '"Archivo Black", "Impact", "Arial Black", system-ui, sans-serif',
      fontSize: '0.76rem',
      letterSpacing: '0.06em',
      lineHeight: '1.15',
    });

    const sub = document.createElement('div');
    sub.textContent = 'Synced in 12ms · Swipe to flick';
    Object.assign(sub.style, {
      fontSize: '0.64rem',
      color: '#52525b',
      marginTop: '2px',
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Dismiss');
    Object.assign(closeBtn.style, {
      appearance: 'none',
      border: '0',
      background: 'transparent',
      color: '#141416',
      fontSize: '1.1rem',
      fontWeight: '900',
      lineHeight: '1',
      cursor: 'pointer',
      padding: '0 2px',
    });

    copy.appendChild(title);
    copy.appendChild(sub);
    inner.appendChild(okStamp);
    inner.appendChild(copy);
    inner.appendChild(closeBtn);
    card.appendChild(inner);
    stack.appendChild(card);

    const { dismiss } = this.wireDismiss(card, reduced, this.duration);
    closeBtn.addEventListener('click', () => dismiss(false));

    requestAnimationFrame(() => {
      card.style.opacity = '1';
      card.style.transform = 'skewX(-8deg) translate3d(0, 0, 0) scale(1)';
      if (!reduced) {
        fx.playTick(0.9);
        window.setTimeout(() => {
          const rect = card.getBoundingClientRect();
          const cy = rect.top + rect.height / 2;
          // Sonic afterimage dash trail flying in from the right!
          fx.addMany(
            afterimageDash(
              { x: rect.right + 70, y: cy, w: rect.width * 0.7, h: rect.height * 0.85 },
              { x: rect.left + rect.width / 2, y: cy, w: rect.width, h: rect.height },
              { ghosts: 3, duration: 0.2 },
            ),
          );
          fx.add(shockwaveRing(rect.left + 26, cy, { startRadius: 6, endRadius: 34, duration: 0.18, color: '#16a34a', lineWidth: 2.4 }));
        }, 45);
      }
    });
  }

  /** 2. PROCESS — Slanted Hero-Yellow Anime HUD Scanner with Live 5-Block Charge Meter */
  private spawnProcessHud(stack: HTMLDivElement, reduced: boolean): void {
    const hud = document.createElement('div');
    hud.dataset.baseTransform = 'skewX(-10deg)';
    Object.assign(hud.style, {
      alignSelf: 'flex-end',
      width: '286px',
      maxWidth: '100%',
      padding: '10px 14px',
      background: '#facc15',
      color: '#141416',
      border: '3px solid #141416',
      borderRadius: '4px',
      boxShadow: '5px 5px 0 #141416',
      pointerEvents: 'auto',
      cursor: 'grab',
      fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
      transform: reduced ? 'skewX(-10deg)' : 'skewX(-10deg) translate3d(38px, 0, 0)',
      opacity: reduced ? '1' : '0',
      transition: reduced ? 'none' : 'transform 210ms cubic-bezier(0.22, 1, 0.36, 1), opacity 130ms ease, background-color 140ms ease, color 140ms ease',
    });

    const inner = document.createElement('div');
    Object.assign(inner.style, {
      transform: 'skewX(10deg)',
      display: 'flex',
      flexDirection: 'column',
      gap: '7px',
    });

    const topRow = document.createElement('div');
    Object.assign(topRow.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '8px',
    });

    const leftMeta = document.createElement('div');
    Object.assign(leftMeta.style, {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '7px',
    });

    const spinner = document.createElement('span');
    spinner.innerHTML = `<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" style="display:block;animation: op-toast-spin 580ms linear infinite"><path d="M10 2.5 A7.5 7.5 0 1 1 3.2 13.2"/></svg>`;

    const label = document.createElement('span');
    label.textContent = 'IN PROCESS...';
    Object.assign(label.style, {
      fontFamily: '"Archivo Black", "Impact", "Arial Black", system-ui, sans-serif',
      fontSize: '0.74rem',
      letterSpacing: '0.07em',
    });

    const pctEl = document.createElement('span');
    pctEl.textContent = '20%';
    Object.assign(pctEl.style, {
      fontSize: '0.72rem',
      fontWeight: '700',
      fontVariantNumeric: 'tabular-nums',
    });

    leftMeta.appendChild(spinner);
    leftMeta.appendChild(label);
    topRow.appendChild(leftMeta);
    topRow.appendChild(pctEl);

    // 5 discrete segmented scanner blocks
    const blocksRow = document.createElement('div');
    Object.assign(blocksRow.style, {
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      gap: '5px',
    });

    const blocks: HTMLSpanElement[] = [];
    for (let i = 0; i < 5; i++) {
      const b = document.createElement('span');
      Object.assign(b.style, {
        height: '8px',
        border: '2px solid #141416',
        background: i === 0 ? '#141416' : '#ffffff',
        transition: 'background-color 110ms ease',
      });
      blocksRow.appendChild(b);
      blocks.push(b);
    }

    inner.appendChild(topRow);
    inner.appendChild(blocksRow);
    hud.appendChild(inner);
    stack.appendChild(hud);

    let step = 1;
    const stepMs = Math.round((this.duration * 0.58) / 4);
    const intervalId = window.setInterval(() => {
      step += 1;
      if (step <= 5) {
        blocks.forEach((b, idx) => {
          b.style.background = idx < step ? '#141416' : '#ffffff';
        });
        pctEl.textContent = `${step * 20}%`;
        if (!reduced) fx.playTick(0.35 + step * 0.12);
      }
      if (step >= 5) {
        window.clearInterval(intervalId);
        // Snap into dark ink + hero-yellow COMPLETE state!
        hud.style.background = '#141416';
        hud.style.color = '#facc15';
        hud.style.boxShadow = '5px 5px 0 #facc15';
        spinner.innerHTML = `<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="#facc15" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M3.5 10.5 L8 15 L16.5 5.5"/></svg>`;
        label.textContent = 'COMPLETE';
        blocks.forEach((b) => {
          b.style.borderColor = '#facc15';
          b.style.background = '#facc15';
        });
      }
    }, stepMs);

    this.wireDismiss(hud, reduced, this.duration, () => window.clearInterval(intervalId));

    requestAnimationFrame(() => {
      hud.style.opacity = '1';
      hud.style.transform = 'skewX(-10deg) translate3d(0, 0, 0)';
      if (!reduced) fx.playTick(0.4);
    });
  }

  /** 3. DELETE — One-Punch Cracked Dark-Ink Impact Banner + 3D Fist Slam + Live UNDO */
  private spawnDeleteTicket(stack: HTMLDivElement, reduced: boolean): void {
    const ticket = document.createElement('div');
    Object.assign(ticket.style, {
      position: 'relative',
      alignSelf: 'flex-end',
      width: '306px',
      maxWidth: '100%',
      background: '#141416',
      color: '#ffffff',
      border: '3px solid #141416',
      borderRadius: '6px',
      boxShadow: '5px 5px 0 #c92a2a',
      padding: '11px 12px 11px 14px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '10px',
      pointerEvents: 'auto',
      cursor: 'grab',
      overflow: 'hidden',
      fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
      transform: reduced ? 'none' : 'scale(1.12)',
      opacity: reduced ? '1' : '0',
      transition: reduced ? 'none' : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 120ms ease, background-color 140ms ease',
    });

    // Diagonal crimson energy slash strip across the left edge
    const slash = document.createElement('span');
    Object.assign(slash.style, {
      position: 'absolute',
      left: '-8px',
      top: '0',
      bottom: '0',
      width: '18px',
      background: '#c92a2a',
      transform: 'skewX(-16deg)',
      pointerEvents: 'none',
    });
    ticket.appendChild(slash);

    // Etched white comic impact cracks right where the 3D fist punches the toast
    const crackSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    crackSvg.setAttribute('viewBox', '0 0 80 56');
    Object.assign(crackSvg.style, {
      position: 'absolute',
      right: '0',
      top: '0',
      width: '74px',
      height: '52px',
      pointerEvents: 'none',
      opacity: '0.35',
    });
    crackSvg.innerHTML = `<path d="M56 26 L74 10 M56 26 L78 32 M56 26 L68 50 M56 26 L42 14 M56 26 L44 42" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>`;
    ticket.appendChild(crackSvg);

    const copy = document.createElement('div');
    copy.style.position = 'relative';
    copy.style.zIndex = '2';
    copy.style.marginLeft = '6px';

    const headTitle = document.createElement('div');
    headTitle.textContent = 'ONE-PUNCH DELETED';
    Object.assign(headTitle.style, {
      fontFamily: '"Archivo Black", "Impact", "Arial Black", system-ui, sans-serif',
      fontSize: '0.74rem',
      letterSpacing: '0.07em',
      color: '#ffffff',
    });

    const bodyText = document.createElement('div');
    bodyText.textContent = 'Wiped out · Click UNDO';
    Object.assign(bodyText.style, {
      fontSize: '0.64rem',
      color: '#d4d4d8',
      marginTop: '2px',
    });

    copy.appendChild(headTitle);
    copy.appendChild(bodyText);

    const actions = document.createElement('div');
    Object.assign(actions.style, {
      position: 'relative',
      zIndex: '2',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
    });

    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.textContent = 'UNDO';
    Object.assign(undoBtn.style, {
      appearance: 'none',
      fontFamily: '"Archivo Black", "Impact", "Arial Black", system-ui, sans-serif',
      fontSize: '0.62rem',
      letterSpacing: '0.08em',
      padding: '5px 9px',
      background: '#facc15',
      color: '#141416',
      border: '2px solid #141416',
      borderRadius: '4px',
      cursor: 'pointer',
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Dismiss');
    Object.assign(closeBtn.style, {
      appearance: 'none',
      border: '0',
      background: 'transparent',
      color: '#ffffff',
      fontSize: '1.1rem',
      fontWeight: '900',
      lineHeight: '1',
      cursor: 'pointer',
      padding: '0 2px',
    });

    actions.appendChild(undoBtn);
    actions.appendChild(closeBtn);
    ticket.appendChild(copy);
    ticket.appendChild(actions);
    stack.appendChild(ticket);

    const { dismiss, resetTimer } = this.wireDismiss(ticket, reduced, this.duration);
    closeBtn.addEventListener('click', () => dismiss(false));

    undoBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      slash.style.background = '#16a34a';
      ticket.style.boxShadow = '5px 5px 0 #16a34a';
      headTitle.textContent = 'RESTORED!';
      bodyText.textContent = 'Brought back cleanly.';
      undoBtn.remove();
      if (!reduced) fx.playTick(0.95);
      resetTimer(1100);
    });

    requestAnimationFrame(() => {
      ticket.style.opacity = '1';
      ticket.style.transform = 'scale(1)';
      if (!reduced) {
        fx.playPunch();
        window.setTimeout(() => {
          const rect = ticket.getBoundingClientRect();
          const hitX = rect.left + rect.width * 0.36;
          const hitY = rect.top + rect.height / 2;

          // Compact 3D red hero fist punches right into the Delete toast!
          const fist = document.createElement('div');
          Object.assign(fist.style, {
            position: 'fixed',
            left: `${hitX.toFixed(1)}px`,
            top: `${hitY.toFixed(1)}px`,
            width: '32px',
            height: '32px',
            marginLeft: '-16px',
            marginTop: '-16px',
            pointerEvents: 'none',
            zIndex: '2147483001',
            animation: 'op-toast-fist-hit 260ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
          });
          fist.innerHTML = `<svg width="32" height="32" viewBox="0 0 56 56" style="display:block;filter:drop-shadow(1.5px 1.5px 0 #facc15)"><rect x="7" y="12" width="42" height="32" rx="12" fill="#c92a2a" stroke="#141416" stroke-width="3.2"/><path d="M18 13 L18 25 M28 12 L28 25 M38 13 L38 25" stroke="#141416" stroke-width="2.6" stroke-linecap="round"/><path d="M11 26 Q28 29 45 26" fill="none" stroke="#141416" stroke-width="2.6"/><path d="M11 29 Q17 24 27 28 Q31 30 29 36 Q21 40 12 36 Z" fill="#c92a2a" stroke="#141416" stroke-width="2.6"/><rect x="17" y="42" width="22" height="5" rx="2" fill="#facc15" stroke="#141416" stroke-width="2.2"/></svg>`;
          document.body.appendChild(fist);
          window.setTimeout(() => fist.remove(), 280);

          fx.shake(ticket, 4, 150);
          fx.add(shockwaveRing(hitX, hitY, { startRadius: 6, endRadius: 44, duration: 0.2, color: '#141416', lineWidth: 2.5 }));
          fx.addMany(crackBolts(hitX, hitY, { count: 3, length: 24, duration: 0.17, color: '#141416' }));
          fx.addMany(speedLines(hitX, hitY, { count: 5, minDist: 12, maxDist: 44, duration: 0.17 }));
        }, 55);
      }
    });
  }
}

if (!customElements.get('op-toast')) {
  customElements.define('op-toast', OpToast);
}
