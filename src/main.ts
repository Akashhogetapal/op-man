import './style.css';

// Opt-in Vercel Web Analytics. Enable Web Analytics in the Vercel dashboard first,
// then add <meta name="vercel-analytics" content="1" /> to index.html. Without the
// meta tag the insights script is not requested, so the page never logs a 404.
if (document.querySelector('meta[name="vercel-analytics"]')) {
  const s = document.createElement('script');
  s.defer = true;
  s.src = '/_vercel/insights/script.js';
  document.head.appendChild(s);
}
import './controls/1toggle';
import './controls/2button';
import './controls/3checkbox';
import './controls/4tabs';
import './controls/5slider';
import './controls/6hold';
import './controls/7input';
import './controls/8toast';
import './controls/9copy';
import './controls/10progress';
import './controls/11rating';
import './controls/12king';
import './controls/13select';
import './controls/14accordion';
import './controls/15stepper';
import './controls/16radio';
import './controls/17dropzone';
import './controls/18tags';
import './controls/19alert';
import './controls/20avatar';
import './controls/21payment';
import {
  atomicSlash,
  clickMangaCrack,
  fx,
  hoverTicks,
  mangaStamp,
  miniFistStrike,
  shockwaveRing,
  smokePuffs,
  speedLines,
} from './core/fx';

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
const rating = document.getElementById('demo-rating');
const king = document.getElementById('demo-king');
const select = document.getElementById('demo-select');
const accordion = document.getElementById('demo-accordion');
const stepper = document.getElementById('demo-stepper');
const radio = document.getElementById('demo-radio');
const dropzone = document.getElementById('demo-dropzone');
const tagsCtrl = document.getElementById('demo-tags');
const alertCtrl = document.getElementById('demo-alert');
const avatar = document.getElementById('demo-avatar');
const payment = document.getElementById('demo-payment');
const soundBtn = document.getElementById('sound-btn');
const kanjiBtn = document.getElementById('kanji-btn');
const kanjiPill = document.getElementById('kanji-pill');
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
const ratingReadout = document.getElementById('rating-readout');
const kingReadout = document.getElementById('king-readout');
const selectReadout = document.getElementById('select-readout');
const accordionReadout = document.getElementById('accordion-readout');
const stepperReadout = document.getElementById('stepper-readout');
const radioReadout = document.getElementById('radio-readout');
const dropzoneReadout = document.getElementById('dropzone-readout');
const tagsReadout = document.getElementById('tags-readout');
const alertReadout = document.getElementById('alert-readout');
const avatarReadout = document.getElementById('avatar-readout');
const paymentReadout = document.getElementById('payment-readout');

const replayButtonBtn = document.getElementById('replay-button');
const resetDialBtn = document.getElementById('reset-dial') as HTMLButtonElement | null;
const replayTabsBtn = document.getElementById('replay-tabs');
const resetHoldBtn = document.getElementById('reset-hold') as HTMLButtonElement | null;
const replayToastBtn = document.getElementById('replay-toast');
const replayCopyBtn = document.getElementById('replay-copy');
const replayProgressBtn = document.getElementById('replay-progress');
const replayAccordionBtn = document.getElementById('replay-accordion');
const resetStepperBtn = document.getElementById('reset-stepper') as HTMLButtonElement | null;
const replayDropzoneBtn = document.getElementById('replay-dropzone');
const replayAvatarBtn = document.getElementById('replay-avatar');
const replayPaymentBtn = document.getElementById('replay-payment');

toggle?.addEventListener('change', (e) => {
  const checked = (e as CustomEvent<{ checked: boolean }>).detail.checked;
  if (readout) {
    readout.textContent = checked ? 'SERIOUS' : 'NORMAL';
    readout.classList.toggle('is-serious', checked);
  }
});

const haptic = (ms = 12) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Ignore on unsupported browsers
  }
};

button?.addEventListener('save', (e) => {
  const saved = (e as CustomEvent<{ saved: boolean }>).detail.saved;
  if (saved) haptic(14);
  if (hitReadout) {
    hitReadout.textContent = saved ? 'SAVED!' : 'READY';
    hitReadout.classList.toggle('is-serious', saved);
  }
});

replayButtonBtn?.addEventListener('click', () => {
  (button as (HTMLElement & { replay?: () => void }) | null)?.replay?.();
});

checkbox?.addEventListener('change', (e) => {
  const checked = (e as CustomEvent<{ checked: boolean }>).detail.checked;
  if (checkReadout) {
    checkReadout.textContent = checked ? 'BROKEN!' : 'LOCKED';
    checkReadout.classList.toggle('is-serious', checked);
  }
});

dial?.addEventListener('input', (e) => {
  const val = (e as CustomEvent<{ value: number }>).detail.value;
  if (dialReadout) {
    dialReadout.textContent = val >= 100 ? 'MAX' : `${val}%`;
    dialReadout.classList.toggle('is-serious', val >= 100);
  }
  if (resetDialBtn) {
    resetDialBtn.hidden = val === 40;
  }
});

resetDialBtn?.addEventListener('click', () => {
  dial?.setAttribute('value', '40');
  if (dialReadout) {
    dialReadout.textContent = '40%';
    dialReadout.classList.remove('is-serious');
  }
  resetDialBtn.hidden = true;
  fx.playTick(0.4);
});

tabs?.addEventListener('change', (e) => {
  const { index, label } = (e as CustomEvent<{ index: number; label: string }>).detail;
  haptic(12);
  if (tabsReadout) {
    tabsReadout.textContent = label;
    tabsReadout.classList.toggle('is-serious', index === 4);
  }
});

replayTabsBtn?.addEventListener('click', () => {
  (tabs as (HTMLElement & { replayEntrance?: () => void }) | null)?.replayEntrance?.();
});

hold?.addEventListener('detonate', (e) => {
  const count = (e as CustomEvent<{ count: number }>).detail.count;
  if (holdReadout) {
    holdReadout.textContent = `DELETED ×${count}`;
    holdReadout.classList.add('is-serious');
  }
  if (resetHoldBtn) resetHoldBtn.hidden = false;
});

hold?.addEventListener('reset', () => {
  if (holdReadout) {
    holdReadout.textContent = 'READY';
    holdReadout.classList.remove('is-serious');
  }
  if (resetHoldBtn) resetHoldBtn.hidden = true;
});

resetHoldBtn?.addEventListener('click', () => {
  (hold as (HTMLElement & { reset?: () => void }) | null)?.reset?.();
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

replayToastBtn?.addEventListener('click', () => {
  (toast as (HTMLElement & { replay?: () => void }) | null)?.replay?.();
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
    }, 1800);
  }
});

replayCopyBtn?.addEventListener('click', () => {
  (copy as (HTMLElement & { replay?: () => void }) | null)?.replay?.();
});

progress?.addEventListener('start', () => {
  if (progressReadout) {
    progressReadout.textContent = 'CHARGING';
    progressReadout.classList.remove('is-serious');
  }
});

progress?.addEventListener('click', () => {
  if (progressReadout) {
    progressReadout.textContent = 'SURGING';
    progressReadout.classList.remove('is-serious');
  }
});

progress?.addEventListener('done', () => {
  haptic(18);
  if (progressReadout) {
    progressReadout.textContent = 'V-SPLIT!';
    progressReadout.classList.add('is-serious');
  }
});

replayProgressBtn?.addEventListener('click', () => {
  if (progressReadout) {
    progressReadout.textContent = 'CHARGING';
    progressReadout.classList.remove('is-serious');
  }
  (progress as (HTMLElement & { startRun?: (silent?: boolean) => void }) | null)?.startRun?.(false);
});

rating?.addEventListener('change', (e) => {
  const { value, level } = (e as CustomEvent<{ value: number; level: string }>).detail;
  if (ratingReadout) {
    ratingReadout.textContent = `★ ${value}/5 · ${level}`;
    ratingReadout.classList.toggle('is-serious', value >= 4);
  }
});

king?.addEventListener('engine', (e) => {
  const { active, overdrive, bpm } = (e as CustomEvent<{ active: boolean; overdrive: boolean; bpm: number }>).detail;
  if (kingReadout) {
    kingReadout.textContent = overdrive ? 'OVERDRIVE' : active ? `${bpm} BPM` : '72 BPM';
    kingReadout.classList.toggle('is-serious', overdrive);
  }
});

select?.addEventListener('change', (e) => {
  const { value, index } = (e as CustomEvent<{ value: string; index: number }>).detail;
  haptic(12);
  if (selectReadout) {
    selectReadout.textContent = value;
    selectReadout.classList.toggle('is-serious', index === 0);
  }
});

accordion?.addEventListener('change', (e) => {
  const { index, open } = (e as CustomEvent<{ index: number; title: string; open: boolean }>).detail;
  haptic(12);
  if (accordionReadout) {
    accordionReadout.textContent = open ? `VENT-0${index + 1}` : 'SEALED';
    accordionReadout.classList.toggle('is-serious', open);
  }
});

replayAccordionBtn?.addEventListener('click', () => {
  (accordion as (HTMLElement & { replay?: () => void }) | null)?.replay?.();
});

stepper?.addEventListener('change', (e) => {
  const { value, broken } = (e as CustomEvent<{ value: number; broken: boolean }>).detail;
  if (broken) haptic(18);
  if (stepperReadout) {
    stepperReadout.textContent = broken ? 'BROKEN!' : `${value} REPS`;
    stepperReadout.classList.toggle('is-serious', broken);
  }
  if (resetStepperBtn) {
    resetStepperBtn.hidden = value === 70;
  }
});

resetStepperBtn?.addEventListener('click', () => {
  (stepper as (HTMLElement & { reset?: () => void }) | null)?.reset?.();
  if (resetStepperBtn) resetStepperBtn.hidden = true;
});

radio?.addEventListener('change', (e) => {
  const { value } = (e as CustomEvent<{ value: string; index: number }>).detail;
  haptic(10);
  if (radioReadout) {
    radioReadout.textContent = value;
    radioReadout.classList.toggle('is-serious', value === 'CHARIOT' || value === 'GOLD');
  }
});

dropzone?.addEventListener('dropfile', (e) => {
  const { count } = (e as CustomEvent<{ name: string; sizeLabel: string; count: number }>).detail;
  haptic(16);
  if (dropzoneReadout) {
    dropzoneReadout.textContent = `CRUSHED ×${count}`;
    dropzoneReadout.classList.add('is-serious');
  }
});

replayDropzoneBtn?.addEventListener('click', () => {
  (dropzone as (HTMLElement & { replay?: () => void }) | null)?.replay?.();
});

tagsCtrl?.addEventListener('change', (e) => {
  const { tags } = (e as CustomEvent<{ tags: string[] }>).detail;
  haptic(10);
  if (tagsReadout) {
    tagsReadout.textContent = tags.length === 0 ? 'CLEARED!' : `${tags.length} ACTIVE`;
    tagsReadout.classList.toggle('is-serious', tags.length === 0);
  }
});

alertCtrl?.addEventListener('alert', (e) => {
  const { count } = (e as CustomEvent<{ level: string; count: number }>).detail;
  haptic(20);
  if (alertReadout) {
    alertReadout.textContent = `ALERT ×${count}`;
    alertReadout.classList.add('is-serious');
  }
});

avatar?.addEventListener('regenerate', (e) => {
  const { deaths, state } = (e as CustomEvent<{ deaths: number; state: 'sliced' | 'healed' }>).detail;
  if (state === 'sliced') haptic(15);
  if (avatarReadout) {
    avatarReadout.textContent = state === 'sliced' ? 'SLICED!' : `REVIVED ×${deaths}`;
    avatarReadout.classList.toggle('is-serious', state === 'sliced');
  }
});

replayAvatarBtn?.addEventListener('click', () => {
  (avatar as (HTMLElement & { replay?: () => void }) | null)?.replay?.();
});

payment?.addEventListener('verify', (e) => {
  const { verified, txId } = (e as CustomEvent<{ verified: boolean; amount: string; txId: string }>).detail;
  if (verified) haptic(18);
  if (paymentReadout) {
    paymentReadout.textContent = verified ? `✓ ${txId}` : 'AWAITING AUTH';
    paymentReadout.classList.toggle('is-serious', verified);
  }
});

replayPaymentBtn?.addEventListener('click', () => {
  (payment as (HTMLElement & { replay?: () => void }) | null)?.replay?.();
});

const sfxPill = soundBtn?.querySelector('.sfx-pill');
const bgSticker = document.getElementById('bg-sticker');
const bgStickersLeft = document.getElementById('bg-stickers-left');

// Subtle background parallax on the right OPM sticker + left mini stickers
if ((bgSticker || bgStickersLeft) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener(
    'pointermove',
    (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      bgSticker?.style.setProperty('--st-x', `${(-nx * 10).toFixed(1)}px`);
      bgSticker?.style.setProperty('--st-y', `${(-ny * 8).toFixed(1)}px`);
      bgStickersLeft?.style.setProperty('--stl-x', `${(-nx * 7).toFixed(1)}px`);
      bgStickersLeft?.style.setProperty('--stl-y', `${(-ny * 6).toFixed(1)}px`);
    },
    { passive: true },
  );
}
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

// "Consecutive Normal Punches" — constrained strictly to top, left, and right edges of OP-MAN (never overlaps subtitle!)
function spawnLogoPunch(rect: DOMRect): void {
  const edge = Math.floor(Math.random() * 3);
  let tx: number;
  let ty: number;
  let angle: number;

  if (edge === 0) {
    // Top edge punching downward
    tx = rect.left + Math.random() * rect.width;
    ty = rect.top + 4;
    angle = Math.PI / 2 + (Math.random() - 0.5) * 0.4;
  } else if (edge === 1) {
    // Left edge punching right
    tx = rect.left + 6;
    ty = rect.top + Math.random() * (rect.height * 0.72);
    angle = (Math.random() - 0.5) * 0.35;
  } else {
    // Right edge punching left
    tx = rect.right - 6;
    ty = rect.top + Math.random() * (rect.height * 0.72);
    angle = Math.PI + (Math.random() - 0.5) * 0.35;
  }

  fx.addMany(miniFistStrike(tx, ty, angle));
}

// 1. Continuous SILENT ambient loop (desktop only so mobile header stays crisp & unobstructed)
if (logo && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.setInterval(() => {
    if (document.hidden || window.innerWidth < 640) return;
    const rect = logo.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    spawnLogoPunch(rect);
  }, 380);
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

// Global 60fps Manga Lock-On Kinetic Cursor + Paper-Crack Click Effect!
if (
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches
) {
  document.documentElement.classList.add('has-op-cursor');

  // Pierce Shadow DOM of all custom elements on desktop fine-pointer, preserving I-beam in text inputs
  try {
    const hideCursorSheet = new CSSStyleSheet();
    hideCursorSheet.replaceSync(
      '*, *::before, *::after { cursor: none; } input, textarea { cursor: text; }',
    );
    document.querySelectorAll('*').forEach((el) => {
      if (el.shadowRoot) {
        el.shadowRoot.adoptedStyleSheets = [...el.shadowRoot.adoptedStyleSheets, hideCursorSheet];
      }
    });
  } catch {
    // Fallback gracefully if adoptedStyleSheets is unavailable
  }

  const coreEl = document.createElement('div');
  coreEl.className = 'op-cursor-core';
  coreEl.innerHTML = `
    <svg class="cursor-fist" viewBox="0 0 28 28" aria-hidden="true">
      <!-- Wrist cuff -->
      <rect x="2" y="10" width="5" height="9" rx="2" fill="#7f1d1d" stroke="#141416" stroke-width="2.2"/>
      <rect x="5.5" y="9.5" width="3" height="10" rx="1" fill="#facc15" stroke="#141416" stroke-width="1.8"/>
      <!-- Main crimson hero glove -->
      <path d="M8 9.2 Q8 5.2 13 5.2 L20.5 5.2 Q26 5.2 26 11.2 L26 17.8 Q26 23.8 20 23.8 L13 23.8 Q8 23.8 8 19.8 Z"
            fill="#c92a2a" stroke="#141416" stroke-width="2.3" stroke-linejoin="round"/>
      <!-- Bottom glove shading -->
      <path d="M9.5 18.5 Q15 21.5 24 18.5 L24 19.8 Q23 22.4 19.5 22.4 L13 22.4 Q9.5 22.4 9.5 19.8 Z" fill="#8c1d22"/>
      <!-- Knuckle ridges -->
      <path d="M20.5 9 L20.5 13.2 M20.5 15.8 L20.5 20" stroke="#141416" stroke-width="1.9" stroke-linecap="round"/>
      <!-- Tucked thumb -->
      <path d="M10.5 17 Q13.8 14 18 15.8 Q19.8 17 18.4 20 Q14.8 21.6 10.5 19.4 Z"
            fill="#c92a2a" stroke="#141416" stroke-width="1.9" stroke-linejoin="round"/>
      <!-- White comic highlight -->
      <path d="M11.5 8.2 Q16 7.5 19 8.6" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" opacity="0.92"/>
    </svg>
    <!-- Context cursor #09: spinning 4-blade shuriken -->
    <svg class="cursor-alt cursor-shuriken" viewBox="0 0 28 28" aria-hidden="true">
      <path d="M14 2 L17.5 10.5 L26 14 L17.5 17.5 L14 26 L10.5 17.5 L2 14 L10.5 10.5 Z" fill="#141416" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
      <circle cx="14" cy="14" r="3" fill="#facc15" stroke="#141416" stroke-width="1.4"/>
    </svg>
    <!-- Context cursor #05/#06: open grabbing hero glove -->
    <svg class="cursor-alt cursor-grab" viewBox="0 0 28 28" aria-hidden="true">
      <path d="M7 13 V7.5 C7 6.2 9.2 6.2 9.2 7.5 V12 M10.2 12 V5.8 C10.2 4.5 12.6 4.5 12.6 5.8 V12 M13.6 12 V6.2 C13.6 4.9 16 4.9 16 6.2 V12 M17 12.5 V8.2 C17 7 19.2 7 19.2 8.2 V16 C19.2 21 15.8 23.5 12 23.5 C8.2 23.5 6 20.5 6 16.5 V13.5 C6 12.4 7 12.4 7 13 Z" fill="#c92a2a" stroke="#141416" stroke-width="2" stroke-linejoin="round"/>
      <rect x="8" y="21" width="9" height="3" rx="1" fill="#facc15" stroke="#141416" stroke-width="1.5"/>
    </svg>
    <!-- Context cursor #13: Atomic Samurai katana blade -->
    <svg class="cursor-alt cursor-katana" viewBox="0 0 28 28" aria-hidden="true">
      <path d="M4 22 L20 6 L25 3 L22 8 L6 24 Z" fill="#ffffff" stroke="#141416" stroke-width="2" stroke-linejoin="round"/>
      <line x1="7" y1="16" x2="12" y2="21" stroke="#facc15" stroke-width="3" stroke-linecap="round"/>
    </svg>
    <span class="cursor-ibeam" aria-hidden="true"></span>
  `;

  const bracketsEl = document.createElement('div');
  bracketsEl.className = 'op-cursor-brackets';
  bracketsEl.innerHTML = `
    <svg viewBox="0 0 36 36" aria-hidden="true">
      <path class="bk-ink" d="M3 11 L3 3 L11 3 M25 3 L33 3 L33 11 M33 25 L33 33 L25 33 M11 33 L3 33 L3 25"/>
      <rect class="bk-accent" x="16" y="1" width="4" height="4" rx="0.5"/>
      <rect class="bk-accent" x="16" y="31" width="4" height="4" rx="0.5"/>
    </svg>
  `;

  document.body.appendChild(bracketsEl);
  document.body.appendChild(coreEl);

  let targetX = -100;
  let targetY = -100;
  let ringX = -100;
  let ringY = -100;
  let visible = false;
  let rafRunning = false;

  const INTERACTIVE_SEL =
    'button, a, [role="button"], [role="switch"], [role="tab"], [role="radio"], [role="checkbox"], .op-logo, .header-rail, op-toggle, op-button, op-checkbox, op-dial, op-tabs, op-hold, op-input, op-toast, op-copy, op-progress, op-rating, op-king, op-select, op-accordion, op-stepper, op-radio, op-dropzone, op-tags, op-alert, op-avatar, op-payment';

  const updateHoverState = (e: PointerEvent | MouseEvent) => {
    const path = e.composedPath();
    let isText = false;
    let isInteractive = false;
    let mode: '' | 'shuriken' | 'grab' | 'katana' = '';

    for (const node of path) {
      if (!(node instanceof Element)) continue;
      const tag = node.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        isText = true;
        break;
      }
      if (tag === 'OP-COPY' || tag === 'OP-TAGS') mode = 'shuriken';
      else if (tag === 'OP-DIAL' || tag === 'OP-HOLD' || tag === 'OP-DROPZONE') mode = 'grab';
      else if (tag === 'OP-SELECT' || tag === 'OP-AVATAR') mode = 'katana';
      if (node.matches(INTERACTIVE_SEL)) {
        isInteractive = true;
      }
    }

    coreEl.classList.toggle('is-text', isText);
    bracketsEl.classList.toggle('is-text', isText);
    coreEl.classList.toggle('is-hover', !isText && isInteractive);
    bracketsEl.classList.toggle('is-hover', !isText && isInteractive);
    coreEl.classList.toggle('is-shuriken', !isText && mode === 'shuriken');
    coreEl.classList.toggle('is-grab', !isText && mode === 'grab');
    coreEl.classList.toggle('is-katana', !isText && mode === 'katana');
  };

  const tickCursor = () => {
    const dx = targetX - ringX;
    const dy = targetY - ringY;
    ringX += dx * 0.24;
    ringY += dy * 0.24;

    const speed = Math.min(28, Math.hypot(dx, dy));
    const stretch = 1 + speed * 0.012;
    const squash = 1 / Math.sqrt(stretch);
    const angle = speed > 1.5 ? (Math.atan2(dy, dx) * 180) / Math.PI : 0;

    bracketsEl.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) rotate(${angle.toFixed(1)}deg) scale(${stretch.toFixed(3)}, ${squash.toFixed(3)})`;

    if (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
      requestAnimationFrame(tickCursor);
    } else {
      bracketsEl.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
      rafRunning = false;
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      coreEl.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;

      if (!visible) {
        visible = true;
        ringX = targetX;
        ringY = targetY;
        coreEl.classList.add('is-visible');
        bracketsEl.classList.add('is-visible');
      }

      updateHoverState(e);

      if (!rafRunning) {
        rafRunning = true;
        requestAnimationFrame(tickCursor);
      }
    },
    { passive: true },
  );

  document.addEventListener('pointerleave', () => {
    visible = false;
    coreEl.classList.remove('is-visible');
    bracketsEl.classList.remove('is-visible');
  });

  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return;
      coreEl.classList.add('is-down');
      bracketsEl.classList.add('is-down');
      fx.addMany(clickMangaCrack(e.clientX, e.clientY));
    },
    { passive: true },
  );

  window.addEventListener(
    'pointerup',
    () => {
      coreEl.classList.remove('is-down');
      bracketsEl.classList.remove('is-down');
    },
    { passive: true },
  );
} else if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return;
      fx.addMany(clickMangaCrack(e.clientX, e.clientY));
    },
    { passive: true },
  );
}

const SFX_STORAGE_KEY = 'op-man:sfx-muted';
const KANJI_STORAGE_KEY = 'op-man:kanji-fx';

// Default Kanji FX stamps to ON, persisted across reloads
try {
  const savedKanji = localStorage.getItem(KANJI_STORAGE_KEY);
  fx.stampsEnabled = savedKanji === null ? true : savedKanji === 'true';
} catch {
  fx.stampsEnabled = true;
}

const syncKanjiBtn = () => {
  if (kanjiPill) kanjiPill.textContent = fx.stampsEnabled ? 'ON' : 'OFF';
  kanjiBtn?.setAttribute('aria-pressed', String(fx.stampsEnabled));
};
syncKanjiBtn();

kanjiBtn?.addEventListener('click', () => {
  fx.stampsEnabled = !fx.stampsEnabled;
  try {
    localStorage.setItem(KANJI_STORAGE_KEY, String(fx.stampsEnabled));
  } catch {
    // Ignore storage errors
  }
  syncKanjiBtn();
  fx.playTick(fx.stampsEnabled ? 0.85 : 0.3);
  if (fx.stampsEnabled && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const r = kanjiBtn.getBoundingClientRect();
    fx.addMany(mangaStamp(r.left + r.width / 2, r.top - 8, 'ドォン!', 'KANJI ON', { color: '#facc15', size: 22, force: true }));
  }
});

// Default SFX to OFF on first visit (no surprise audio!), while persisting user preference once toggled
try {
  const saved = localStorage.getItem(SFX_STORAGE_KEY);
  fx.muted = saved === null ? true : saved === 'true';
} catch {
  fx.muted = true;
}

const syncSfxBtn = () => {
  const isLive = !fx.muted;
  if (sfxPill) sfxPill.textContent = isLive ? 'ON' : 'OFF';
  soundBtn?.setAttribute('aria-pressed', String(isLive));
};

syncSfxBtn();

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
  syncSfxBtn();

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  soundBtn.classList.remove('is-kicking');
  void soundBtn.offsetWidth;
  soundBtn.classList.add('is-kicking');

  const rect = soundBtn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  if (!fx.muted) {
    // Genos Core Reactor power-up burst + floating SFX ON! sticker!
    fx.playPunch();
    fx.add(shockwaveRing(cx, cy, { startRadius: 8, endRadius: 52, duration: 0.22, color: '#141416', lineWidth: 2.8 }));
    fx.add(shockwaveRing(cx, cy, { startRadius: 5, endRadius: 36, duration: 0.18, color: '#facc15', lineWidth: 2.2, delay: 0.02 }));
    fx.addMany(speedLines(cx, cy, { count: 6, minDist: 16, maxDist: 56, duration: 0.18 }));

    const burst = document.createElement('span');
    burst.className = 'sfx-burst';
    burst.textContent = 'SFX ON!';
    burst.style.left = `${cx}px`;
    burst.style.top = `${rect.top}px`;
    document.body.appendChild(burst);
    window.setTimeout(() => burst.remove(), 760);
  } else {
    // Powered-down steam/smoke puffs
    fx.addMany(smokePuffs(cx, cy, 4));
  }
});

// ================= PLAYGROUND: GLOBAL HITS/COMBO HUD, 13/13 CLEARED FINALE, CODE COPY, SCROLL SLAM & EASTER EGG =================
(() => {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.card'));
  const comboHud = document.getElementById('combo-hud');
  const hitsEl = document.getElementById('hits-count');
  const multEl = document.getElementById('combo-mult');
  const clearedEl = document.getElementById('cleared-count');
  const totalCards = cards.length;

  let hits = 0;
  let combo = 0;
  let comboTimer: number | null = null;
  let flashTimer: number | null = null;
  let finaleShown = false;
  const clearedCards = new Set<HTMLElement>();

  const showImpactModal = (opts: {
    kicker: string;
    title: string;
    sub: string;
    bodyHtml?: string;
    btnLabel: string;
    secondaryLabel?: string;
    onAction?: () => void;
    onSecondary?: (btn: HTMLButtonElement) => void;
  }) => {
    document.querySelector('.op-impact-modal')?.remove();
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const modal = document.createElement('div');
    modal.className = 'op-impact-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="op-impact-panel">
        <span class="op-impact-kicker">${opts.kicker}</span>
        <h2 class="op-impact-title">${opts.title}</h2>
        <p class="op-impact-sub">${opts.sub}</p>
        ${opts.bodyHtml || ''}
        <div class="op-impact-actions">
          ${opts.secondaryLabel ? `<button type="button" class="op-impact-btn op-impact-btn--secondary" data-secondary>${opts.secondaryLabel}</button>` : ''}
          <button type="button" class="op-impact-btn" data-primary>${opts.btnLabel}</button>
        </div>
      </div>
    `;

    const pageEl = document.querySelector<HTMLElement>('.page');
    if (pageEl) pageEl.inert = true;

    const closeModal = (runAction = false) => {
      window.removeEventListener('keydown', onModalKey);
      modal.remove();
      if (pageEl) pageEl.inert = false;
      prevFocus?.focus?.();
      if (runAction) opts.onAction?.();
    };

    const onModalKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal(false);
      }
    };

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(false);
    });
    const primaryBtn = modal.querySelector<HTMLButtonElement>('[data-primary]');
    primaryBtn?.addEventListener('click', () => closeModal(true));
    const secondaryBtn = modal.querySelector<HTMLButtonElement>('[data-secondary]');
    secondaryBtn?.addEventListener('click', () => {
      if (secondaryBtn) opts.onSecondary?.(secondaryBtn);
    });

    window.addEventListener('keydown', onModalKey);
    document.body.appendChild(modal);
    primaryBtn?.focus();

    haptic(18);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playPunch();
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      fx.add(shockwaveRing(cx, cy, { startRadius: 24, endRadius: 240, duration: 0.36, color: '#c92a2a', lineWidth: 5 }));
      fx.add(shockwaveRing(cx, cy, { startRadius: 16, endRadius: 180, duration: 0.3, color: '#facc15', lineWidth: 3.5, delay: 0.04 }));
      fx.addMany(speedLines(cx, cy, { count: 16, minDist: 50, maxDist: 260, duration: 0.32 }));
    }
  };

  const resetPlayground = () => {
    clearedCards.clear();
    finaleShown = false;
    hits = 0;
    combo = 0;
    if (hitsEl) hitsEl.textContent = '000';
    if (multEl) multEl.textContent = '×0';
    if (clearedEl) clearedEl.textContent = `0/${totalCards}`;
    comboHud?.classList.remove('is-hot');
    cards.forEach((card) => {
      const badge = card.querySelector<HTMLElement>('.badge');
      if (badge && badge.dataset.orig) {
        badge.textContent = badge.dataset.orig;
        badge.classList.remove('is-cleared');
      }
    });
  };

  const registerHit = (card: HTMLElement) => {
    hits += 1;
    combo += 1;
    if (hitsEl) hitsEl.textContent = String(hits).padStart(3, '0');
    if (multEl) multEl.textContent = `×${combo}`;
    if (comboHud) {
      comboHud.classList.add('is-flash');
      comboHud.classList.toggle('is-hot', combo >= 3);
      if (flashTimer !== null) window.clearTimeout(flashTimer);
      flashTimer = window.setTimeout(() => comboHud.classList.remove('is-flash'), 170);
    }
    if (comboTimer !== null) window.clearTimeout(comboTimer);
    comboTimer = window.setTimeout(() => {
      combo = 0;
      if (multEl) multEl.textContent = '×0';
      comboHud?.classList.remove('is-hot');
    }, 2600);

    if (!clearedCards.has(card)) {
      clearedCards.add(card);
      const badge = card.querySelector<HTMLElement>('.badge');
      if (badge) {
        if (!badge.dataset.orig) badge.dataset.orig = badge.textContent || '';
        badge.textContent = `✓ ${badge.dataset.orig}`;
        badge.classList.add('is-cleared');
      }
      if (clearedEl) clearedEl.textContent = `${clearedCards.size}/${totalCards}`;

      if (clearedCards.size === totalCards && !finaleShown) {
        finaleShown = true;
        const today = new Date().toISOString().slice(0, 10);
        const shareText = `I cleared OP-MAN ${totalCards}/${totalCards} in ${hits} hits — S-CLASS HERO https://onepman.vercel.app/`;
        window.setTimeout(() => {
          showImpactModal({
            kicker: `S-CLASS · ${totalCards}/${totalCards} CLEARED`,
            title: 'ONE PUNCH!',
            sub: `You triggered all ${totalCards} manga VFX controls in ${hits} hits.`,
            bodyHtml: `
              <div class="op-share-card" aria-label="Shareable S-Class Hero clear stamp">
                <div class="op-share-top">
                  <span class="op-share-rank">S-CLASS HERO</span>
                  <span class="op-share-date">${today}</span>
                </div>
                <div class="op-share-stats">
                  <span>${totalCards} / ${totalCards} CLEARED</span>
                  <span>${hits} HITS</span>
                </div>
                <div class="op-share-url">onepman.vercel.app · screenshot to share</div>
              </div>
            `,
            secondaryLabel: 'COPY RESULT',
            onSecondary: (btn) => {
              navigator.clipboard?.writeText(shareText).catch(() => {});
              btn.textContent = 'COPIED ✓';
              fx.playTick(0.9);
              window.setTimeout(() => {
                btn.textContent = 'COPY RESULT';
              }, 1600);
            },
            btnLabel: '↻ RESET RUN',
            onAction: resetPlayground,
          });
        }, 320);
      }
    }
  };

  // Live Manga Katakana SFX stamp dictionary for original controls #01-#13
  const CARD_KANJI: Array<{ k: string; r: string; c: string }> = [
    { k: 'ドォン!', r: 'PUNCH', c: '#facc15' },
    { k: 'ズバァ!', r: 'SLASH', c: '#c92a2a' },
    { k: 'バキッ!', r: 'STAMP', c: '#facc15' },
    { k: 'シュン!', r: 'DASH', c: '#facc15' },
    { k: 'ビィン!', r: 'SNAP', c: '#facc15' },
    { k: 'ピシッ!', r: 'FLICK', c: '#c92a2a' },
    { k: 'ゴォッ!', r: 'SEND', c: '#facc15' },
    { k: 'バンッ!', r: 'TOAST', c: '#facc15' },
    { k: 'シャキ!', r: 'COPIED', c: '#10b981' },
    { k: 'ゴゴゴ!', r: 'BURST', c: '#c92a2a' },
    { k: 'ギュウ!', r: 'SINGULARITY', c: '#facc15' },
    { k: 'ドクン!', r: 'BA-DUMP', c: '#c92a2a' },
    { k: 'ザシュ!', r: 'UNSHEATHE', c: '#facc15' },
  ];

  // Chapter Category Filter Tabs + Instant Search Bar
  const filterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.chapter-tab'));
  const searchInput = document.getElementById('control-search') as HTMLInputElement | null;
  const searchEmpty = document.getElementById('search-empty');
  const resetSearchBtn = document.getElementById('reset-search-btn');
  let currentCat = 'all';

  const applyFilters = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;
    cards.forEach((card, i) => {
      const catMatch = currentCat === 'all' || card.dataset.cat === currentCat;
      const useMeta = CARD_USE_CASES[i];
      const hay = `${card.textContent || ''} ${useMeta ? `${useMeta.role} ${useMeta.where}` : ''}`.toLowerCase();
      const textMatch = !q || hay.includes(q);
      const show = catMatch && textMatch;
      card.hidden = !show;
      if (show) {
        visibleCount += 1;
        card.classList.remove('scroll-wait');
        card.classList.add('scroll-in');
      }
    });
    if (searchEmpty) searchEmpty.hidden = visibleCount > 0;
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentCat = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      applyFilters();
      fx.playTick(0.65);
    });
  });

  searchInput?.addEventListener('input', applyFilters);

  resetSearchBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    currentCat = 'all';
    filterBtns.forEach((b) => {
      const active = b.dataset.filter === 'all';
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    applyFilters();
    fx.playTick(0.5);
  });

  // Real-world everyday website use cases for each control's top-right "?" helper tooltip
  const CARD_USE_CASES: Array<{ role: string; where: string }> = [
    { role: 'Toggle Switch', where: 'Use in settings panels for Dark/Light mode, notification opt-ins, or Pro feature flags.' },
    { role: 'Primary Submit CTA', where: 'Use for Save, Publish, Checkout, or Confirm actions where instant visual completion feels great.' },
    { role: 'Checkbox Control', where: 'Use in signup forms, task checklists, filter sidebars, or Terms & Conditions agreement boxes.' },
    { role: 'Navigation Tab Bar', where: 'Use for switching views on dashboards, pricing tiers, product specs, or account settings sections.' },
    { role: 'Range Slider', where: 'Use for volume controls, price range filters, zoom levels, or audio/video scrubbing.' },
    { role: 'Destructive Confirm', where: 'Use for irreversible actions like Delete Account, Wipe Data, or Cancel Subscription to prevent misclicks.' },
    { role: 'Command / Chat Input', where: 'Use for chat boxes, newsletter signups, quick-comment bars, or AI prompt inputs.' },
    { role: 'Toast Notifications', where: 'Use for non-blocking feedback after saving, syncing background jobs, or deleting items with quick Undo.' },
    { role: 'Copy to Clipboard', where: 'Use for CLI install commands, API keys, invite links, promo codes, or code snippets.' },
    { role: 'Progress / Loader', where: 'Use for file uploads, multi-step onboarding progress, AI generation status, or build pipelines.' },
    { role: '1–5 Star Rating', where: 'Use for product reviews, course feedback, support satisfaction surveys, or user testimonials.' },
    { role: 'Live Status Badge', where: 'Use for server uptime indicators, live stream status, urgent alerts, or real-time activity pills.' },
    { role: 'Dropdown Select', where: 'Use for choosing user roles, plan tiers, sort orders, or category filters in compact spaces.' },
    { role: 'Accordion / FAQ', where: 'Use for FAQ sections, collapsible product specifications, documentation drawers, or mobile menus.' },
    { role: 'Quantity Stepper', where: 'Use for shopping cart item counts, guest selectors, seat limits, or numeric goal counters.' },
    { role: 'Radio Card Picker', where: 'Use for choosing shipping methods, billing plans, theme presets, or single-choice survey options.' },
    { role: 'File Dropzone', where: 'Use for uploading avatars, resumes, CSV imports, invoices, or media attachments.' },
    { role: 'Dismissible Tag Chips', where: 'Use for active search filters, blog post tags, selected recipients, or skill badges.' },
    { role: 'Urgent Alert Banner', where: 'Use for breaking system notices, flash sale announcements, maintenance warnings, or security alerts.' },
    { role: 'User Profile Card', where: 'Use for team member cards, author bios, leaderboard rows, or gamer/community profiles.' },
    { role: 'Payment & Checkout Verify', where: 'Use for SaaS subscription checkouts, Stripe/Apple Pay confirmation steps, order settlements, or KYC identity verification.' },
  ];

  // Close any tap-opened "?" tooltip when clicking outside or pressing Escape
  const closeAllTips = () => {
    document.querySelectorAll<HTMLElement>('.use-tip.is-open').forEach((tip) => {
      tip.classList.remove('is-open');
      tip.querySelector<HTMLButtonElement>('.use-tip-btn')?.setAttribute('aria-expanded', 'false');
    });
  };
  document.addEventListener('pointerdown', (e) => {
    const target = e.target as Element | null;
    if (!target?.closest('.use-tip')) closeAllTips();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllTips();
  });

  // Attach interaction tracker + "?" real-world use tooltip + Copy TS + Copy AI Agent Prompt chips to every card
  let activeCard: HTMLElement | null = null;
  cards.forEach((card, idx) => {
    const stage = card.querySelector<HTMLElement>('.card-stage');
    const customEl = stage?.firstElementChild;
    const tagName = customEl?.tagName.toLowerCase() || 'op-control';
    const cardTitle = card.querySelector<HTMLElement>('.card-title')?.textContent?.trim() || tagName;

    // Inject top-right "?" info icon & hover/tap tooltip explaining where to use this control on normal websites
    const headTop = card.querySelector<HTMLElement>('.head-top');
    const useInfo = CARD_USE_CASES[idx];
    if (headTop && useInfo) {
      const tipId = `use-tip-pop-${idx + 1}`;
      const tipWrap = document.createElement('div');
      tipWrap.className = 'use-tip';
      tipWrap.innerHTML = `
        <button
          type="button"
          class="use-tip-btn"
          aria-label="Where to use ${cardTitle}"
          aria-describedby="${tipId}"
          aria-expanded="false"
        ><span aria-hidden="true">?</span></button>
        <div class="use-tip-pop" id="${tipId}" role="tooltip">
          <span class="use-tip-kicker">USE AS · ${useInfo.role}</span>
          <p class="use-tip-text">${useInfo.where}</p>
        </div>
      `;
      const tipBtn = tipWrap.querySelector<HTMLButtonElement>('.use-tip-btn')!;
      tipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !tipWrap.classList.contains('is-open');
        closeAllTips();
        if (willOpen) {
          tipWrap.classList.add('is-open');
          tipBtn.setAttribute('aria-expanded', 'true');
          fx.playTick(0.75);
        }
      });
      headTop.appendChild(tipWrap);
    }

    card.addEventListener('mouseenter', () => {
      activeCard = card;
    });
    card.addEventListener('focusin', () => {
      activeCard = card;
    });

    if (stage) {
      stage.addEventListener('pointerdown', () => registerHit(card));
      ['change', 'save', 'detonate', 'op-submit', 'spawn', 'copy', 'dropfile', 'alert', 'regenerate', 'verify'].forEach((ev) => {
        stage.addEventListener(ev, () => {
          registerHit(card);
          if (idx < CARD_KANJI.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const stamp = CARD_KANJI[idx];
            const r = stage.getBoundingClientRect();
            fx.addMany(
              mangaStamp(
                r.left + r.width * (0.35 + Math.random() * 0.3),
                r.top + 18,
                stamp.k,
                stamp.r,
                { color: stamp.c, size: 21 },
              ),
            );
          }
        });
      });
    }

    // Inject "Copy" TS snippet + "AI" agent prompt chips next to the filename in card footer
    const fileEl = card.querySelector<HTMLElement>('.card-file');
    if (fileEl && fileEl.parentElement) {
      const fileName = fileEl.textContent?.trim() || `${idx + 1}.ts`;
      const modName = fileName.replace(/\.ts$/, '');
      const group = document.createElement('span');
      group.className = 'file-group';
      fileEl.parentElement.insertBefore(group, fileEl);
      group.appendChild(fileEl);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'code-copy-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.title = `Copy <${tagName}> usage snippet`;
      copyBtn.addEventListener('click', () => {
        const snippet = `import '@akashhogetapal/op-man/controls/${modName}';\n<${tagName}></${tagName}>`;
        navigator.clipboard?.writeText(snippet).catch(() => {});
        copyBtn.textContent = 'COPIED ✓';
        copyBtn.classList.add('is-copied');
        fx.playTick(0.8);
        window.setTimeout(() => {
          copyBtn.textContent = 'Copy';
          copyBtn.classList.remove('is-copied');
        }, 1400);
      });
      group.appendChild(copyBtn);

      const aiBtn = document.createElement('button');
      aiBtn.type = 'button';
      aiBtn.className = 'code-copy-btn ai-prompt-btn';
      aiBtn.textContent = 'AI';
      aiBtn.title = `Copy AI coding agent prompt for ${cardTitle}`;
      aiBtn.addEventListener('click', () => {
        const prompt = `Install @akashhogetapal/op-man (\`npm i @akashhogetapal/op-man\`), import '@akashhogetapal/op-man/controls/${modName}' client-side, and integrate <${tagName}></${tagName}> (${cardTitle} — zero-dependency manga impact VFX web component) into my UI.`;
        navigator.clipboard?.writeText(prompt).catch(() => {});
        aiBtn.textContent = 'PROMPT ✓';
        aiBtn.classList.add('is-copied');
        fx.playTick(0.92);
        window.setTimeout(() => {
          aiBtn.textContent = 'AI';
          aiBtn.classList.remove('is-copied');
        }, 1500);
      });
      group.appendChild(aiBtn);
    }
  });

  // Scroll-in slam stagger for cards below the fold
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.classList.remove('scroll-wait');
          el.classList.add('scroll-in');
          io.unobserve(el);
        });
      },
      { threshold: 0.12 },
    );

    cards.forEach((card, idx) => {
      const rect = card.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.92) {
        card.classList.add('scroll-wait');
        if (idx % 2 === 1) card.classList.add('from-right');
        io.observe(card);
      }
    });
  }

  // Rotating tagline under logo (free discoverability for eggs & shortcuts)
  const taglineEl = document.getElementById('rotating-tagline');
  if (taglineEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const taglines = [
      '<strong>21 real manga impact interactions</strong> — click, drag, slash, verify, or hold anything.',
      '<strong>Secret:</strong> Tap OP-MAN 3× for "OK." · or hold 1.5s for ONE PUNCH.',
      '<strong>Try typing</strong> ONE or SERIOUS anywhere · press / to search or ? for shortcuts.',
    ];
    let tagIdx = 0;
    window.setInterval(() => {
      if (document.hidden) return;
      tagIdx = (tagIdx + 1) % taglines.length;
      taglineEl.classList.add('is-swapping');
      window.setTimeout(() => {
        taglineEl.innerHTML = taglines[tagIdx];
        taglineEl.classList.remove('is-swapping');
      }, 220);
    }, 4600);
  }

  // Whole-page SERIOUS MODE (type SERIOUS anywhere -> 4s red/black palette flip + shockwave)
  let seriousTimer: number | null = null;
  const triggerSeriousMode = () => {
    document.documentElement.classList.add('is-serious-mode');
    document.querySelector('.serious-banner')?.remove();
    const banner = document.createElement('div');
    banner.className = 'serious-banner';
    banner.textContent = 'SERIOUS SERIES: SERIOUS MODE (4s)';
    document.body.appendChild(banner);
    haptic(20);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fx.playPunch();
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      fx.add(shockwaveRing(cx, cy, { startRadius: 30, endRadius: 320, duration: 0.42, color: '#c92a2a', lineWidth: 6 }));
      fx.add(shockwaveRing(cx, cy, { startRadius: 20, endRadius: 240, duration: 0.34, color: '#facc15', lineWidth: 4, delay: 0.05 }));
      fx.addMany(speedLines(cx, cy, { count: 20, minDist: 60, maxDist: 320, duration: 0.36 }));
    }
    if (seriousTimer !== null) window.clearTimeout(seriousTimer);
    seriousTimer = window.setTimeout(() => {
      document.documentElement.classList.remove('is-serious-mode');
      banner.remove();
    }, 4000);
  };

  // ? Shortcut Cheat Sheet Modal
  const openCheatSheet = () => {
    showImpactModal({
      kicker: `CHEAT SHEET · ${clearedCards.size}/${totalCards} CLEARED`,
      title: 'SHORTCUTS',
      sub: `${hits} hits logged this run. Press Esc anytime to close.`,
      bodyHtml: `
        <ul class="op-cheatsheet-list">
          <li><span>Search controls by name or use case</span><kbd>/</kbd></li>
          <li><span>Jump to card #01–#09</span><kbd>1 – 9</kbd></li>
          <li><span>Replay hovered / focused card</span><kbd>R</kbd></li>
          <li><span>Deadpan "OK." impact frame</span><kbd>TAP 3× / ONE</kbd></li>
          <li><span>Full-screen ONE PUNCH impact</span><kbd>HOLD LOGO 1.5s</kbd></li>
          <li><span>4-second red/black Serious Mode</span><kbd>SERIOUS</kbd></li>
          <li><span>Open this shortcut panel</span><kbd>?</kbd></li>
        </ul>
      `,
      btnLabel: 'GOT IT',
    });
  };

  // Header 🎲 RANDOM tour button: dims other cards, locks bright hero-yellow spotlight + shockwave onto a random control & auto-plays it
  const randomBtn = document.getElementById('random-btn');
  const gridEl = document.querySelector<HTMLElement>('.grid');
  let lastRandomIdx = -1;
  let randomClearTimer: number | null = null;
  randomBtn?.addEventListener('click', () => {
    const visibleCards = cards.filter((c) => !c.hidden);
    if (visibleCards.length === 0) return;
    let pick = visibleCards[Math.floor(Math.random() * visibleCards.length)];
    if (visibleCards.length > 1 && cards.indexOf(pick) === lastRandomIdx) {
      pick = visibleCards[(visibleCards.indexOf(pick) + 1) % visibleCards.length];
    }
    lastRandomIdx = cards.indexOf(pick);
    const card = pick;
    if (!card) return;
    activeCard = card;

    // Clear any previous spotlight cleanly
    cards.forEach((c) => {
      c.classList.remove('is-random-spot');
      c.querySelector('.random-spot-tag')?.remove();
    });
    if (randomClearTimer !== null) window.clearTimeout(randomClearTimer);

    gridEl?.classList.add('has-random-spot');
    card.classList.add('is-random-spot');
    const tag = document.createElement('span');
    tag.className = 'random-spot-tag';
    tag.textContent = '🎲 RANDOM PICK!';
    card.appendChild(tag);

    card.scrollIntoView({ behavior: 'smooth', block: 'center' });

    window.setTimeout(() => {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const r = card.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        fx.add(shockwaveRing(cx, cy, { startRadius: 24, endRadius: 140, duration: 0.32, color: '#facc15', lineWidth: 5 }));
        fx.add(shockwaveRing(cx, cy, { startRadius: 16, endRadius: 110, duration: 0.28, color: '#c92a2a', lineWidth: 3.5, delay: 0.04 }));
        fx.addMany(speedLines(cx, cy, { count: 12, minDist: 40, maxDist: 160, duration: 0.26 }));
      }
      const replay = card.querySelector<HTMLButtonElement>('.replay-btn:not([hidden])');
      if (replay) {
        replay.click();
        registerHit(card);
        return;
      }
      const ctrl = card.querySelector<HTMLElement>('.card-stage > *');
      if (!ctrl) return;
      const shadowBtn = ctrl.shadowRoot?.querySelector<HTMLElement>('button, [role="switch"], [role="checkbox"], [role="combobox"], .orb');
      if (shadowBtn) {
        shadowBtn.click();
      } else {
        ctrl.click();
      }
      registerHit(card);
    }, 360);

    randomClearTimer = window.setTimeout(() => {
      card.classList.remove('is-random-spot');
      tag.remove();
      gridEl?.classList.remove('has-random-spot');
    }, 2000);
  });

  // 15-second idle Saitama glove tap on the nearest visible card
  let idleTimer: number | null = null;
  const resetIdleTimer = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (idleTimer !== null) window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      if (document.hidden || document.querySelector('.op-impact-modal')) return;
      const midY = window.innerHeight * 0.48;
      let nearest: HTMLElement | null = null;
      let bestDist = Infinity;
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) continue;
        const dist = Math.abs((r.top + r.bottom) / 2 - midY);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = c;
        }
      }
      if (!nearest) return;
      const r = nearest.getBoundingClientRect();
      const glove = document.createElement('div');
      glove.className = 'idle-glove';
      glove.style.left = `${r.right - 26}px`;
      glove.style.top = `${r.top + r.height * 0.52}px`;
      glove.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="2" y="10" width="5" height="9" rx="2" fill="#7f1d1d" stroke="#141416" stroke-width="2.2"/><rect x="5.5" y="9.5" width="3" height="10" rx="1" fill="#facc15" stroke="#141416" stroke-width="1.8"/><path d="M8 9.2 Q8 5.2 13 5.2 L20.5 5.2 Q26 5.2 26 11.2 L26 17.8 Q26 23.8 20 23.8 L13 23.8 Q8 23.8 8 19.8 Z" fill="#c92a2a" stroke="#141416" stroke-width="2.3" stroke-linejoin="round"/></svg>`;
      document.body.appendChild(glove);
      nearest.classList.add('is-nudged');
      fx.add(shockwaveRing(r.right - 34, r.top + r.height * 0.52, { startRadius: 6, endRadius: 34, duration: 0.24, color: '#facc15', lineWidth: 2.4 }));
      window.setTimeout(() => {
        glove.remove();
        nearest?.classList.remove('is-nudged');
      }, 950);
      resetIdleTimer();
    }, 15000);
  };
  ['pointerdown', 'pointermove', 'keydown', 'scroll'].forEach((ev) => {
    window.addEventListener(ev, resetIdleTimer, { passive: true });
  });
  resetIdleTimer();

  // Easter Egg #1 (3-tap OK.) & #2 (Hold OP-MAN logo 1.5s -> ONE PUNCH impact frame!)
  let logoClicks = 0;
  let logoTimer: number | null = null;
  let holdLogoTimer: number | null = null;
  let heldTriggered = false;
  const secretPill = document.getElementById('secret-pill');

  const startLogoHold = () => {
    heldTriggered = false;
    logo?.classList.add('is-charging');
    if (holdLogoTimer !== null) window.clearTimeout(holdLogoTimer);
    holdLogoTimer = window.setTimeout(() => {
      heldTriggered = true;
      logoClicks = 0;
      logo?.classList.remove('is-charging');
      showImpactModal({
        kicker: 'SERIOUS SERIES · HOLD 1.5s',
        title: 'ONE PUNCH!',
        sub: 'You charged the OP-MAN logo to full limiter break.',
        btnLabel: 'DISMISS',
      });
    }, 1500);
  };

  const cancelLogoHold = () => {
    logo?.classList.remove('is-charging');
    if (holdLogoTimer !== null) {
      window.clearTimeout(holdLogoTimer);
      holdLogoTimer = null;
    }
  };

  logo?.addEventListener('pointerdown', startLogoHold);
  logo?.addEventListener('pointerup', cancelLogoHold);
  logo?.addEventListener('pointerleave', cancelLogoHold);
  logo?.addEventListener('pointercancel', cancelLogoHold);

  const triggerLogoTap = () => {
    if (heldTriggered) {
      heldTriggered = false;
      return;
    }
    logoClicks += 1;
    if (logoTimer !== null) window.clearTimeout(logoTimer);
    logoTimer = window.setTimeout(() => {
      logoClicks = 0;
    }, 1600);

    const anchor = logo || secretPill;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const lx = rect.left + rect.width / 2;
    const ly = rect.top;

    if (logoClicks < 3) {
      fx.playTick(0.45 + logoClicks * 0.25);
      fx.shake(anchor, logoClicks === 2 ? 4 : 2.5, 130);
      const pop = document.createElement('span');
      pop.className = 'sfx-burst';
      pop.textContent = logoClicks === 1 ? '1/3...' : '2/3 · ONE MORE!';
      pop.style.left = `${lx}px`;
      pop.style.top = `${ly}px`;
      document.body.appendChild(pop);
      window.setTimeout(() => pop.remove(), 760);
      return;
    }

    logoClicks = 0;
    showImpactModal({
      kicker: 'SECRET UNLOCKED',
      title: 'OK.',
      sub: 'You tapped OP-MAN 3×. Serious Series approved.',
      btnLabel: 'DISMISS',
    });
  };

  logo?.addEventListener('click', triggerLogoTap);
  secretPill?.addEventListener('click', triggerLogoTap);

  // Keyboard shortcuts: 1-9 jump, R replay, ? cheat sheet, type ONE or SERIOUS (idle-reset + exact word, ignores e.repeat!)
  let secretBuf = '';
  let secretResetTimer: number | null = null;
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === '/') {
      e.preventDefault();
      searchInput?.focus();
      return;
    }

    if (e.key === '?') {
      e.preventDefault();
      openCheatSheet();
      return;
    }

    const key = e.key.toLowerCase();
    if (/^[a-z]$/.test(key)) {
      if (secretResetTimer !== null) window.clearTimeout(secretResetTimer);
      secretBuf += key;
      secretResetTimer = window.setTimeout(() => {
        secretBuf = '';
      }, 800);

      // Keep buffer clean on mismatch: if typing "phone" then "serious" (<800ms), recover 'serious' prefix
      // without letting suffixes like "done"/"phone" falsely trigger "one".
      if (!'one'.startsWith(secretBuf) && !'serious'.startsWith(secretBuf)) {
        if (key === 's') {
          secretBuf = 's';
        } else if (secretBuf.length > 10) {
          secretBuf = secretBuf.slice(-6);
        }
      }

      if (secretBuf === 'one') {
        secretBuf = '';
        showImpactModal({
          kicker: 'SECRET CODE · ONE',
          title: 'OK.',
          sub: 'Serious Series: One Punch Easter Egg triggered.',
          btnLabel: 'DISMISS',
        });
        return;
      }
      if (secretBuf === 'serious') {
        secretBuf = '';
        triggerSeriousMode();
        return;
      }
    } else {
      secretBuf = '';
    }

    if (key === 'r' && activeCard && !document.querySelector('.op-impact-modal')) {
      const replayBtn = activeCard.querySelector<HTMLButtonElement>('.replay-btn:not([hidden])');
      if (replayBtn) {
        e.preventDefault();
        replayBtn.click();
      }
      return;
    }

    if (/^[1-9]$/.test(key) && !document.querySelector('.op-impact-modal')) {
      const targetCard = cards[Number(key) - 1];
      if (targetCard) {
        activeCard = targetCard;
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });
})();
