import './style.css';
import './controls/1toggle';
import './controls/2button';
import './controls/3checkbox';
import './controls/4slider';
import './controls/5tabs';
import './controls/6hold';
import './controls/7input';
import './controls/8toast';
import './controls/9copy';
import './controls/10progress';
import { atomicSlash, fx, hoverTicks, miniFistStrike, shockwaveRing, smokePuffs, speedLines } from './core/fx';

const toggle = document.getElementById('demo-toggle');
const button = document.getElementById('demo-button');
const checkbox = document.getElementById('demo-checkbox');
const dial = document.getElementById('demo-dial');
const tabs = document.getElementById('demo-tabs');
const hold = document.getElementById('demo-hold');
const input = document.getElementById('demo-input');
const toast = document.getElementById('demo-toast');
const copy = document.getElementById('demo-copy');
const progress = document.getElementById('demo-progress');
const soundBtn = document.getElementById('sound-btn');
const readout = document.getElementById('state-readout');
const hitReadout = document.getElementById('hit-readout');
const checkReadout = document.getElementById('check-readout');
const dialReadout = document.getElementById('dial-readout');
const tabsReadout = document.getElementById('tabs-readout');
const holdReadout = document.getElementById('hold-readout');
const inputReadout = document.getElementById('input-readout');
const toastReadout = document.getElementById('toast-readout');
const copyReadout = document.getElementById('copy-readout');
const progressReadout = document.getElementById('progress-readout');

toggle?.addEventListener('change', (e) => {
  const checked = (e as CustomEvent<{ checked: boolean }>).detail.checked;
  if (readout) {
    readout.textContent = checked ? 'SERIOUS' : 'NORMAL';
    readout.classList.toggle('is-serious', checked);
  }
});

button?.addEventListener('save', (e) => {
  const saved = (e as CustomEvent<{ saved: boolean }>).detail.saved;
  if (hitReadout) {
    hitReadout.textContent = saved ? 'SAVED!' : 'READY';
    hitReadout.classList.toggle('is-serious', saved);
  }
});

checkbox?.addEventListener('change', (e) => {
  const checked = (e as CustomEvent<{ checked: boolean }>).detail.checked;
  if (checkReadout) {
    checkReadout.textContent = checked ? 'CHECKED' : 'UNCHECKED';
    checkReadout.classList.toggle('is-serious', checked);
  }
});

dial?.addEventListener('input', (e) => {
  const val = (e as CustomEvent<{ value: number }>).detail.value;
  if (dialReadout) {
    dialReadout.textContent = val >= 100 ? 'MAX' : `${val}%`;
    dialReadout.classList.toggle('is-serious', val >= 100);
  }
});

tabs?.addEventListener('change', (e) => {
  const { index, label } = (e as CustomEvent<{ index: number; label: string }>).detail;
  if (tabsReadout) {
    tabsReadout.textContent = label;
    tabsReadout.classList.toggle('is-serious', index === 2);
  }
});

hold?.addEventListener('detonate', (e) => {
  const count = (e as CustomEvent<{ count: number }>).detail.count;
  if (holdReadout) {
    holdReadout.textContent = `DELETED ×${count}`;
    holdReadout.classList.add('is-serious');
  }
});

input?.addEventListener('op-submit', (e) => {
  const value = (e as CustomEvent<{ value: string }>).detail.value;
  if (inputReadout) {
    inputReadout.textContent = value.length > 12 ? `${value.slice(0, 12)}…` : value.toUpperCase();
    inputReadout.classList.add('is-serious');
  }
});

toast?.addEventListener('toast', (e) => {
  const { kind } = (e as CustomEvent<{ count: number; kind: string }>).detail;
  if (toastReadout) {
    toastReadout.textContent = kind.toUpperCase();
    toastReadout.classList.toggle('is-serious', kind === 'delete');
  }
});

let copyResetTimer: number | null = null;
copy?.addEventListener('copy', () => {
  if (copyReadout) {
    copyReadout.textContent = 'COPIED!';
    copyReadout.classList.add('is-serious');
    if (copyResetTimer !== null) window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(() => {
      copyReadout.textContent = 'READY';
      copyReadout.classList.remove('is-serious');
    }, 1350);
  }
});

progress?.addEventListener('click', () => {
  if (progressReadout) {
    progressReadout.textContent = 'SURGING...';
    progressReadout.classList.remove('is-serious');
  }
});

progress?.addEventListener('done', () => {
  if (progressReadout) {
    progressReadout.textContent = 'DONE · CLICK TO REPLAY';
    progressReadout.classList.add('is-serious');
  }
});

const sfxLabel = soundBtn?.querySelector('.sfx-label');
const logo = document.querySelector<HTMLElement>('.op-logo');
const headerRail = document.getElementById('header-rail');
const railInk = document.getElementById('rail-ink');
const railShadow = document.getElementById('rail-shadow');
const railGlint = document.getElementById('rail-glint');
const railAccent = document.getElementById('rail-accent');

// Elastic guitar-string header divider: sweeping your mouse across it physically plucks & twangs the line!
if (headerRail && railInk && railShadow && railGlint && railAccent && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let bendY = 0;
  let bendVel = 0;
  let bendTarget = 0;
  let ctrlX = 500;
  let hoveringRail = false;
  let railRaf: number | null = null;
  let lastT = 0;

  const drawRail = () => {
    const cy = 16 + bendY;
    const d = `M 0 16 Q ${ctrlX.toFixed(1)} ${cy.toFixed(1)} 1000 16`;
    railInk.setAttribute('d', d);
    railShadow.setAttribute('d', d);
    railGlint.setAttribute('d', d);

    // Crimson energy accent spans right around the pluck point!
    const aStart = Math.max(0, ctrlX - 95);
    const aEnd = Math.min(1000, ctrlX + 95);
    const t0 = aStart / 1000;
    const t1 = aEnd / 1000;
    const yAt = (t: number) => (1 - t) * (1 - t) * 16 + 2 * (1 - t) * t * cy + t * t * 16;
    const midT = (t0 + t1) / 2;
    const ad = `M ${aStart.toFixed(1)} ${yAt(t0).toFixed(1)} Q ${ctrlX.toFixed(1)} ${(yAt(midT) + bendY * 0.35).toFixed(1)} ${aEnd.toFixed(1)} ${yAt(t1).toFixed(1)}`;
    railAccent.setAttribute('d', ad);
  };

  const stepRail = (now: number) => {
    const dt = Math.min((now - lastT) / 1000, 0.04);
    lastT = now;

    const stiffness = 340;
    const damping = 11;
    bendVel = (bendVel + (bendTarget - bendY) * stiffness * dt) * Math.exp(-damping * dt);
    bendY += bendVel * dt;
    drawRail();

    const active = hoveringRail || Math.abs(bendY) > 0.2 || Math.abs(bendVel) > 0.5;
    headerRail.classList.toggle('is-vibrating', Math.abs(bendY) > 0.8);
    if (active) {
      railRaf = requestAnimationFrame(stepRail);
    } else {
      bendY = 0;
      bendVel = 0;
      drawRail();
      headerRail.classList.remove('is-vibrating');
      railRaf = null;
    }
  };

  const startRailLoop = () => {
    if (railRaf === null) {
      lastT = performance.now();
      railRaf = requestAnimationFrame(stepRail);
    }
  };

  headerRail.addEventListener('mousemove', (e) => {
    hoveringRail = true;
    const rect = headerRail.getBoundingClientRect();
    ctrlX = Math.max(80, Math.min(920, ((e.clientX - rect.left) / rect.width) * 1000));
    const dy = e.clientY - (rect.top + rect.height / 2);
    bendTarget = Math.max(-18, Math.min(18, dy * 1.15));
    startRailLoop();
  });

  headerRail.addEventListener('mouseleave', (e) => {
    hoveringRail = false;
    bendTarget = 0;
    // Extra pluck kick in the exit direction so it twangs cleanly!
    const rect = headerRail.getBoundingClientRect();
    const dy = e.clientY - (rect.top + rect.height / 2);
    bendVel += Math.sign(dy || 1) * 140;
    fx.addMany(hoverTicks(e.clientX, rect.top + rect.height / 2, { count: 3, radius: 10, color: '#c92a2a' }));
    startRailLoop();
  });
}

// "Consecutive Normal Punches" — tiny fists surround & punch OP-MAN on hover or click!
function spawnLogoPunch(rect: DOMRect): void {
  // Pick a random point along the perimeter of the logo, fist punches inward!
  const edge = Math.floor(Math.random() * 4);
  let tx: number;
  let ty: number;
  let angle: number;

  if (edge === 0) {
    // Top edge punching downward
    tx = rect.left + Math.random() * rect.width;
    ty = rect.top + 6;
    angle = Math.PI / 2 + (Math.random() - 0.5) * 0.5;
  } else if (edge === 1) {
    // Bottom edge punching upward
    tx = rect.left + Math.random() * rect.width;
    ty = rect.bottom - 6;
    angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5;
  } else if (edge === 2) {
    // Left edge punching right
    tx = rect.left + 8;
    ty = rect.top + Math.random() * rect.height;
    angle = (Math.random() - 0.5) * 0.5;
  } else {
    // Right edge punching left
    tx = rect.right - 8;
    ty = rect.top + Math.random() * rect.height;
    angle = Math.PI + (Math.random() - 0.5) * 0.5;
  }

  fx.addMany(miniFistStrike(tx, ty, angle));
}

// 1. Continuous SILENT ambient loop: tiny fists surround & punch OP-MAN automatically!
if (logo && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.setInterval(() => {
    if (document.hidden) return;
    const rect = logo.getBoundingClientRect();
    // Only punch while logo is visible on screen
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    spawnLogoPunch(rect);
  }, 340);
}

// 2. Hovering OP-MAN triggers a DIFFERENT visual effect: silent Atomic Samurai slash across the logo!
logo?.addEventListener('mouseenter', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = logo.getBoundingClientRect();
  fx.addMany(atomicSlash(rect.left + rect.width / 2, rect.top + rect.height / 2, rect.width * 0.9));
});

// 3. Clicking OP-MAN unleashes a 6-fist Serious burst!
logo?.addEventListener('click', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = logo.getBoundingClientRect();
  fx.playPunch();
  fx.shake(logo, 3.5, 160);
  for (let i = 0; i < 6; i++) {
    window.setTimeout(() => spawnLogoPunch(rect), i * 38);
  }
});

// Global Red Magnetic Cursor Catcher + Elastic Tether across all 10 component stages!
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ns = 'http://www.w3.org/2000/svg';
  const magSvg = document.createElementNS(ns, 'svg');
  Object.assign(magSvg.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '2147482999',
    opacity: '0',
    transition: 'opacity 140ms ease',
  });

  // 3-layer anime lightning arc (Ink outline -> Lacquer Crimson -> Hero Yellow electric core!)
  const tetherInk = document.createElementNS(ns, 'path');
  tetherInk.setAttribute('fill', 'none');
  tetherInk.setAttribute('stroke', '#141416');
  tetherInk.setAttribute('stroke-width', '7.5');
  tetherInk.setAttribute('stroke-linecap', 'round');
  tetherInk.setAttribute('stroke-linejoin', 'miter');

  const tether = document.createElementNS(ns, 'path');
  tether.setAttribute('fill', 'none');
  tether.setAttribute('stroke', '#c92a2a');
  tether.setAttribute('stroke-width', '4.4');
  tether.setAttribute('stroke-linecap', 'round');
  tether.setAttribute('stroke-linejoin', 'miter');

  const tetherCore = document.createElementNS(ns, 'path');
  tetherCore.setAttribute('fill', 'none');
  tetherCore.setAttribute('stroke', '#facc15');
  tetherCore.setAttribute('stroke-width', '1.8');
  tetherCore.setAttribute('stroke-linecap', 'round');
  tetherCore.setAttribute('stroke-linejoin', 'miter');

  magSvg.appendChild(tetherInk);
  magSvg.appendChild(tether);
  magSvg.appendChild(tetherCore);
  document.body.appendChild(magSvg);

  let pointerDown = false;
  let lastBoltJitter = 0;
  let jitterSeed = [0.6, -0.7, 0.5];

  window.addEventListener('pointerup', () => {
    pointerDown = false;
  });

  document.querySelectorAll<HTMLElement>('.card:not(.card--empty) .card-stage').forEach((stage) => {
    const child = stage.firstElementChild as HTMLElement | null;
    if (!child) return;

    stage.addEventListener('pointerdown', () => {
      pointerDown = true;
      child.style.setProperty('--pull-x', '0px');
      child.style.setProperty('--pull-y', '0px');
      magSvg.style.opacity = '0';
    });

    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;

      stage.style.setProperty('--mag-cx', `${relX.toFixed(1)}px`);
      stage.style.setProperty('--mag-cy', `${relY.toFixed(1)}px`);
      stage.classList.add('is-magnet');

      if (pointerDown) {
        magSvg.style.opacity = '0';
        return;
      }

      // Subtle component attraction toward cursor
      const nx = (relX / rect.width - 0.5) * 2;
      const ny = (relY / rect.height - 0.5) * 2;
      child.style.setProperty('--pull-x', `${(nx * 7).toFixed(1)}px`);
      child.style.setProperty('--pull-y', `${(ny * 5.5).toFixed(1)}px`);

      // Clamp cursor to the NEAREST OUTER EDGE of the component
      const cRect = child.getBoundingClientRect();
      const mx = e.clientX;
      const my = e.clientY;
      const ex = Math.max(cRect.left, Math.min(cRect.right, mx));
      const ey = Math.max(cRect.top, Math.min(cRect.bottom, my));
      const dx = mx - ex;
      const dy = my - ey;
      const dist = Math.hypot(dx, dy);

      if (dist > 6) {
        // Refresh subtle lightning crackle every ~75ms so the bolt dances alive
        const now = performance.now();
        if (now - lastBoltJitter > 75) {
          lastBoltJitter = now;
          jitterSeed = [
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2,
          ];
        }

        const px = -dy / dist;
        const py = dx / dist;
        const amp = Math.min(11, Math.max(4, dist * 0.16));

        const p1x = ex + dx * 0.28 + px * jitterSeed[0] * amp;
        const p1y = ey + dy * 0.28 + py * jitterSeed[0] * amp;
        const p2x = ex + dx * 0.56 + px * jitterSeed[1] * amp;
        const p2y = ey + dy * 0.56 + py * jitterSeed[1] * amp;
        const p3x = ex + dx * 0.80 + px * jitterSeed[2] * amp * 0.7;
        const p3y = ey + dy * 0.80 + py * jitterSeed[2] * amp * 0.7;

        const d = `M ${ex.toFixed(1)} ${ey.toFixed(1)} L ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)} L ${p3x.toFixed(1)} ${p3y.toFixed(1)} L ${mx.toFixed(1)} ${my.toFixed(1)}`;
        tetherInk.setAttribute('d', d);
        tether.setAttribute('d', d);
        tetherCore.setAttribute('d', d);
        tetherInk.style.opacity = '1';
        tether.style.opacity = '1';
        tetherCore.style.opacity = '1';
      } else {
        tetherInk.style.opacity = '0';
        tether.style.opacity = '0';
        tetherCore.style.opacity = '0';
      }

      magSvg.style.opacity = '1';
    });

    stage.addEventListener('mouseleave', (e) => {
      stage.classList.remove('is-magnet');
      child.style.setProperty('--pull-x', '0px');
      child.style.setProperty('--pull-y', '0px');
      magSvg.style.opacity = '0';
      // Tiny crimson snap-off sparks as your cursor breaks free of the magnetic tether!
      fx.addMany(hoverTicks(e.clientX, e.clientY, { count: 2, radius: 9, color: '#c92a2a' }));
    });
  });
}

// Global site-wide manga click effect — clicking anywhere on the page snaps a tight ink/crimson/yellow burst!
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return;
      const x = e.clientX;
      const y = e.clientY;
      fx.add(shockwaveRing(x, y, { startRadius: 3, endRadius: 26, duration: 0.19, color: '#141416', lineWidth: 2.2 }));
      fx.add(shockwaveRing(x, y, { startRadius: 2, endRadius: 16, duration: 0.15, color: '#c92a2a', lineWidth: 1.8, delay: 0.02 }));
      fx.addMany(hoverTicks(x, y, { count: 4, radius: 7, color: '#141416' }));
    },
    { passive: true },
  );
}

const SFX_STORAGE_KEY = 'op-man:sfx-muted';

// Restore persisted SFX mute preference across page reloads
try {
  fx.muted = localStorage.getItem(SFX_STORAGE_KEY) === 'true';
} catch {
  fx.muted = false;
}

if (sfxLabel) sfxLabel.textContent = fx.muted ? 'SFX: OFF' : 'SFX: ON';
soundBtn?.setAttribute('aria-pressed', String(fx.muted));

soundBtn?.addEventListener('mouseenter', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = soundBtn.getBoundingClientRect();
  fx.addMany(hoverTicks(rect.right - 8, rect.top + 4, { count: 3, radius: 11, color: '#141416' }));
});

soundBtn?.addEventListener('click', () => {
  fx.muted = !fx.muted;
  try {
    localStorage.setItem(SFX_STORAGE_KEY, String(fx.muted));
  } catch {
    // Ignore storage errors in private browsing
  }
  if (sfxLabel) sfxLabel.textContent = fx.muted ? 'SFX: OFF' : 'SFX: ON';
  soundBtn.setAttribute('aria-pressed', String(fx.muted));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  soundBtn.classList.remove('is-kicking');
  void soundBtn.offsetWidth;
  soundBtn.classList.add('is-kicking');

  const rect = soundBtn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  if (!fx.muted) {
    // Genos Core Reactor power-up burst!
    fx.playPunch();
    fx.add(shockwaveRing(cx, cy, { startRadius: 8, endRadius: 52, duration: 0.22, color: '#141416', lineWidth: 2.8 }));
    fx.add(shockwaveRing(cx, cy, { startRadius: 5, endRadius: 36, duration: 0.18, color: '#facc15', lineWidth: 2.2, delay: 0.02 }));
    fx.addMany(speedLines(cx, cy, { count: 6, minDist: 16, maxDist: 56, duration: 0.18 }));
  } else {
    // Powered-down steam/smoke puffs
    fx.addMany(smokePuffs(cx, cy, 4));
  }
});
