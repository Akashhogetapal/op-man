import './style.css';
import './controls/1toggle';
import './controls/2button';
import './controls/3checkbox';
import './controls/4slider';
import './controls/5tabs';
import './controls/6hold';
import './controls/7input';
import './controls/8toast';
import { fx } from './core/fx';

const toggle = document.getElementById('demo-toggle');
const button = document.getElementById('demo-button');
const checkbox = document.getElementById('demo-checkbox');
const dial = document.getElementById('demo-dial');
const tabs = document.getElementById('demo-tabs');
const hold = document.getElementById('demo-hold');
const input = document.getElementById('demo-input');
const toast = document.getElementById('demo-toast');
const soundBtn = document.getElementById('sound-btn');
const readout = document.getElementById('state-readout');
const hitReadout = document.getElementById('hit-readout');
const checkReadout = document.getElementById('check-readout');
const dialReadout = document.getElementById('dial-readout');
const tabsReadout = document.getElementById('tabs-readout');
const holdReadout = document.getElementById('hold-readout');
const inputReadout = document.getElementById('input-readout');
const toastReadout = document.getElementById('toast-readout');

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

soundBtn?.addEventListener('click', () => {
  fx.muted = !fx.muted;
  soundBtn.textContent = fx.muted ? 'SFX: OFF' : 'SFX: ON';
  soundBtn.setAttribute('aria-pressed', String(fx.muted));
});
