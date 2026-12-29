/**
 * op-man shared Canvas 2D VFX overlay + procedural Web Audio synth.
 * Zero dependencies. One transparent fixed <canvas> sits over the viewport
 * so any control's shockwave, debris, speed lines, and smoke escape its bounds.
 */

export interface Particle {
  draw(ctx: CanvasRenderingContext2D, dt: number): boolean;
}

class FXEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: Particle[] = [];
  private rafId: number | null = null;
  private lastTime = 0;
  private dpr = 1;
  private width = 0;
  private height = 0;
  private audioCtx: AudioContext | null = null;
  public muted = false;
  public stampsEnabled = true;

  private ensureCanvas(): void {
    if (this.canvas) return;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('data-op-man-fx', '');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100vw',
      height: '100vh',
      pointerEvents: 'none',
      zIndex: '2147483000',
    });
    document.body.appendChild(canvas);
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });
  }

  private resize(): void {
    if (!this.canvas || !this.ctx) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public add(particle: Particle): void {
    this.ensureCanvas();
    this.particles.push(particle);
    if (this.rafId === null) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  public addMany(list: Particle[]): void {
    for (const p of list) this.add(p);
  }

  private loop = (now: number): void => {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (!this.ctx) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const alive: Particle[] = [];
    for (const p of this.particles) {
      ctx.save();
      const keep = p.draw(ctx, dt);
      ctx.restore();
      if (keep) alive.push(p);
    }
    this.particles = alive;

    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(this.loop);
    } else {
      this.rafId = null;
    }
  };

  /** Procedural manga punch thud — zero external audio files. */
  public playPunch(): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;

    // 1. Sub-bass body thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    // 2. Crisp air crack (filtered noise burst)
    const bufferSize = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.Q.setValueAtTime(0.9, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.32, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  /** Soft cartoon puff deflate when turning OFF. */
  public playPuff(): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.11);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(240, now + 0.11);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  /** Crisp subtle mechanical notch tick with rising pitch for segmented gauges. */
  public playTick(ratio = 0.5): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 280 + ratio * 420;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.032);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.038);
  }

  /** Deep procedural King Engine double-thump sub-bass heartbeat (BA-DUMP!). */
  public playKingBeat(intensity = 0.65): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const thump = (offset: number, startHz: number, endHz: number, vol: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, now + offset);
      osc.frequency.exponentialRampToValueAtTime(endHz, now + offset + 0.12);

      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(vol * (0.65 + intensity * 0.45), now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.17);
    };

    // Classic lub-dub (BA-DUMP!) chest-rattling sub-bass pulse
    thump(0, 88, 36, 0.34);
    thump(0.135, 72, 30, 0.26);
  }

  /** Crisp metallic shield plate interlock clank + Apple-Pay crystalline harmonic chord. */
  public playVerifiedChime(): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const notes = [
      { freq: 587.33, delay: 0, dur: 0.16, vol: 0.16 },     // D5
      { freq: 880.0, delay: 0.085, dur: 0.34, vol: 0.22 },  // A5 (clean fifth!)
      { freq: 1174.66, delay: 0.09, dur: 0.3, vol: 0.11 },  // D6 shimmer overtone
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.delay);
      gain.gain.setValueAtTime(0.001, now + n.delay);
      gain.gain.linearRampToValueAtTime(n.vol, now + n.delay + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.delay + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.delay);
      osc.stop(now + n.delay + n.dur + 0.02);
    }
  }

  /** Heavy titanium Aegis shield plate interlock clank. */
  public playShieldLock(): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(165, now + 0.09);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Genos Incineration Cannon thermal plasma whoosh + sub-core hum. */
  public playIncinerate(): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const dur = 0.26;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.11);
    filter.frequency.exponentialRampToValueAtTime(640, now + dur);
    filter.Q.setValueAtTime(1.4, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.22);
    oGain.gain.setValueAtTime(0.16, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  /** Tatsumaki esper telekinetic crystalline shimmer + gravity drop. */
  public playPsychic(): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    [520, 784].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.26);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    });
  }

  /** Drive Knight / Hero HQ tactical servo lock-on clank + radar chirp. */
  public playMechaLock(pitch = 1): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(640 * pitch, now);
    osc.frequency.setValueAtTime(960 * pitch, now + 0.045);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Razor metallic katana / shuriken slice ring. */
  public playSlash(): void {
    if (this.muted) return;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!this.audioCtx) this.audioCtx = new AC();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1950, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.11);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /** Brief screen kick on the nearest stage or body. */
  public shake(el: HTMLElement | null, intensity = 5, duration = 180): void {
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    const orig = el.style.transform;
    const step = (now: number) => {
      const t = (now - start) / duration;
      if (t >= 1) {
        el.style.transform = orig;
        return;
      }
      const mag = intensity * (1 - t);
      const dx = (Math.random() * 2 - 1) * mag;
      const dy = (Math.random() * 2 - 1) * mag;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

export const fx = new FXEngine();

/* ---------- Reusable Manga FX Primitives ---------- */

export function shockwaveRing(
  x: number,
  y: number,
  opts: {
    startRadius?: number;
    endRadius?: number;
    duration?: number;
    color?: string;
    lineWidth?: number;
    delay?: number;
  } = {},
): Particle {
  const {
    startRadius = 8,
    endRadius = 115,
    duration = 0.34,
    color = '#0d0d10',
    lineWidth = 5,
    delay = 0,
  } = opts;
  let elapsed = -delay;

  return {
    draw(ctx, dt) {
      elapsed += dt;
      if (elapsed < 0) return true;
      const t = elapsed / duration;
      if (t >= 1) return false;
      const ease = 1 - Math.pow(1 - t, 3);
      const r = startRadius + (endRadius - startRadius) * ease;
      ctx.globalAlpha = 1 - Math.pow(t, 1.4);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1, lineWidth * (1 - t * 0.85));
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    },
  };
}

export function impactStar(
  x: number,
  y: number,
  opts: { radius?: number; spikes?: number; duration?: number; color?: string } = {},
): Particle {
  const { radius = 78, spikes = 12, duration = 0.14, color = '#0d0d10' } = opts;
  let elapsed = 0;
  const angles: number[] = [];
  const innerFactors: number[] = [];
  for (let i = 0; i < spikes; i++) {
    angles.push((i / spikes) * Math.PI * 2 + (Math.random() - 0.5) * 0.18);
    innerFactors.push(0.32 + Math.random() * 0.18);
  }

  return {
    draw(ctx, dt) {
      elapsed += dt;
      const t = elapsed / duration;
      if (t >= 1) return false;
      const scale = 0.72 + t * 0.52;
      ctx.globalAlpha = t < 0.45 ? 1 : 1 - (t - 0.45) / 0.55;
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = angles[i];
        const nextA = i === spikes - 1 ? angles[0] + Math.PI * 2 : angles[i + 1];
        const midA = (a + nextA) / 2;
        const outerR = radius * (i % 2 === 0 ? 1.05 : 0.82);
        const innerR = radius * innerFactors[i];
        const ox = Math.cos(a) * outerR;
        const oy = Math.sin(a) * outerR;
        const ix = Math.cos(midA) * innerR;
        const iy = Math.sin(midA) * innerR;
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
        ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      return true;
    },
  };
}

export function speedLines(
  x: number,
  y: number,
  opts: { count?: number; minDist?: number; maxDist?: number; duration?: number } = {},
): Particle[] {
  const { count = 16, minDist = 30, maxDist = 140, duration = 0.28 } = opts;
  const out: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
    const len = 26 + Math.random() * 44;
    const width = 1.8 + Math.random() * 2.6;
    const startR = minDist + Math.random() * 14;
    const travel = maxDist - startR + Math.random() * 35;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / duration;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const r0 = startR + travel * ease;
        const r1 = r0 + len * (1 - t * 0.65);

        ctx.globalAlpha = 1 - t;
        ctx.fillStyle = i % 5 === 0 ? '#e6192e' : '#0d0d10';
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(r0, -width * 0.5);
        ctx.lineTo(r1, 0);
        ctx.lineTo(r0, width * 0.5);
        ctx.closePath();
        ctx.fill();
        return true;
      },
    });
  }
  return out;
}

export function debrisShards(
  x: number,
  y: number,
  opts: { count?: number; colors?: string[] } = {},
): Particle[] {
  const { count = 11, colors = ['#0d0d10', '#ffd60a', '#e6192e', '#ffffff'] } = opts;
  const out: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 170 + Math.random() * 290;
    let px = x + Math.cos(angle) * 6;
    let py = y + Math.sin(angle) * 6;
    let vx = Math.cos(angle) * speed;
    let vy = Math.sin(angle) * speed - 90;
    let rot = Math.random() * Math.PI * 2;
    const vRot = (Math.random() - 0.5) * 18;
    const size = 5 + Math.random() * 8;
    const color = colors[i % colors.length];
    const duration = 0.42 + Math.random() * 0.25;
    let elapsed = 0;

    // Random jagged quad/triangle polygon
    const pts = [
      { x: -size * 0.7, y: -size * 0.4 },
      { x: size * 0.85, y: -size * 0.25 },
      { x: size * 0.55, y: size * 0.75 },
      { x: -size * 0.6, y: size * 0.5 },
    ];

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / duration;
        if (t >= 1) return false;
        vy += 760 * dt;
        vx *= 0.965;
        px += vx * dt;
        py += vy * dt;
        rot += vRot * dt;

        ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#0d0d10';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        return true;
      },
    });
  }
  return out;
}

export function mangaSfxText(
  x: number,
  y: number,
  text: string,
  opts: { duration?: number; color?: string } = {},
): Particle {
  const { duration = 0.55, color = '#ffd60a' } = opts;
  let elapsed = 0;
  const tilt = -0.18 + (Math.random() - 0.5) * 0.14;

  return {
    draw(ctx, dt) {
      elapsed += dt;
      const t = elapsed / duration;
      if (t >= 1) return false;

      // Punchy overshoot scale in, hold, snap out
      let scale = 1;
      if (t < 0.16) {
        const k = t / 0.16;
        scale = 0.3 + Math.sin(k * Math.PI * 0.65) * 0.98;
      } else if (t < 0.65) {
        scale = 1.12 - (t - 0.16) * 0.18;
      } else {
        scale = 1.03 - (t - 0.65) * 0.5;
      }

      const rise = t * 24;
      ctx.globalAlpha = t < 0.68 ? 1 : 1 - (t - 0.68) / 0.32;
      ctx.translate(x, y - rise);
      ctx.rotate(tilt);
      ctx.scale(scale, scale);

      ctx.font = '900 30px "Archivo Black", "Impact", "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';

      // Hard offset shadow
      ctx.fillStyle = '#0d0d10';
      ctx.fillText(text, 3.5, 3.5);

      // Thick ink stroke
      ctx.strokeStyle = '#0d0d10';
      ctx.lineWidth = 7;
      ctx.strokeText(text, 0, 0);

      // Bold fill
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
      return true;
    },
  };
}

export function smokePuffs(x: number, y: number, count = 8): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const speed = 36 + Math.random() * 68;
    let px = x + Math.cos(angle) * 6;
    let py = y + Math.sin(angle) * 4;
    let vx = Math.cos(angle) * speed;
    let vy = Math.sin(angle) * speed - 22;
    const startR = 9 + Math.random() * 9;
    const duration = 0.38 + Math.random() * 0.2;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / duration;
        if (t >= 1) return false;
        vx *= 0.92;
        vy *= 0.92;
        px += vx * dt;
        py += vy * dt;
        const r = startR * (1 + t * 0.55) * (t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1);
        if (r <= 0.5) return false;

        ctx.globalAlpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#0d0d10';
        ctx.lineWidth = 2.4;
        ctx.stroke();
        return true;
      },
    });
  }
  return out;
}

/** Sharp branching manga ground/air crack lines radiating from impact point. */
export function crackBolts(
  x: number,
  y: number,
  opts: { count?: number; length?: number; duration?: number; color?: string } = {},
): Particle[] {
  const { count = 7, length = 72, duration = 0.28, color = '#0d0d10' } = opts;
  const out: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
    const segs = 4;
    const pts: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }];
    let dist = 0;
    for (let s = 1; s <= segs; s++) {
      dist += (length / segs) * (0.75 + Math.random() * 0.5);
      const jitter = (Math.random() - 0.5) * 0.42;
      pts.push({
        x: Math.cos(baseAngle + jitter) * dist,
        y: Math.sin(baseAngle + jitter) * dist,
      });
    }
    let elapsed = 0;
    const strokeW = 2.4 + Math.random() * 1.8;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / duration;
        if (t >= 1) return false;
        ctx.globalAlpha = t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5;
        ctx.translate(x, y);
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(0.8, strokeW * (1 - t * 0.65));
        ctx.lineJoin = 'miter';
        ctx.lineCap = 'butt';
        ctx.beginPath();
        pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
        return true;
      },
    });
  }
  return out;
}

/** High-energy yellow/red electric manga sparks bursting outward. */
export function impactSparks(
  x: number,
  y: number,
  opts: { count?: number; duration?: number } = {},
): Particle[] {
  const { count = 10, duration = 0.24 } = opts;
  const out: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const speed = 220 + Math.random() * 240;
    let px = x;
    let py = y;
    const color = i % 2 === 0 ? '#ffd60a' : '#e6192e';
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / duration;
        if (t >= 1) return false;
        const dx = Math.cos(angle) * speed * dt;
        const dy = Math.sin(angle) * speed * dt;
        px += dx;
        py += dy;
        const tail = 14 + (1 - t) * 18;

        ctx.globalAlpha = 1 - Math.pow(t, 1.5);
        ctx.strokeStyle = '#0d0d10';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(angle) * tail, py - Math.sin(angle) * tail);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.strokeStyle = color;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(px - Math.cos(angle) * tail, py - Math.sin(angle) * tail);
        ctx.lineTo(px, py);
        ctx.stroke();
        return true;
      },
    });
  }
  return out;
}

/** Razor-sharp diagonal anime slash blade cutting across an element. */
export function diagonalSlash(
  x: number,
  y: number,
  opts: {
    length?: number;
    angle?: number;
    duration?: number;
    color?: string;
    coreColor?: string;
  } = {},
): Particle {
  const {
    length = 220,
    angle = -0.38,
    duration = 0.24,
    color = '#c92a2a',
    coreColor = '#facc15',
  } = opts;
  let elapsed = 0;

  return {
    draw(ctx, dt) {
      elapsed += dt;
      const t = elapsed / duration;
      if (t >= 1) return false;

      const grow = Math.min(1, t / 0.22);
      const halfLen = (length * 0.5) * (0.35 + grow * 0.75);
      const thickness = (1 - Math.pow(t, 1.3)) * 18;

      ctx.globalAlpha = t < 0.35 ? 1 : 1 - (t - 0.35) / 0.65;
      ctx.translate(x, y);
      ctx.rotate(angle);

      // Outer crimson tapered blade
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-halfLen, 0);
      ctx.quadraticCurveTo(0, -thickness, halfLen, 0);
      ctx.quadraticCurveTo(0, thickness, -halfLen, 0);
      ctx.closePath();
      ctx.fill();

      // Inner blazing yellow/white core
      const coreT = thickness * 0.48;
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.moveTo(-halfLen * 0.85, 0);
      ctx.quadraticCurveTo(0, -coreT, halfLen * 0.85, 0);
      ctx.quadraticCurveTo(0, coreT, -halfLen * 0.85, 0);
      ctx.closePath();
      ctx.fill();

      return true;
    },
  };
}

/** Crisp, ultra-light manga hover tension ticks (2-4 razor sparks around an edge). */
export function hoverTicks(
  x: number,
  y: number,
  opts: { count?: number; radius?: number; color?: string } = {},
): Particle[] {
  const { count = 4, radius = 32, color = '#141416' } = opts;
  const out: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
    const startR = radius + Math.random() * 8;
    const len = 8 + Math.random() * 10;
    const duration = 0.16 + Math.random() * 0.06;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / duration;
        if (t >= 1) return false;
        const r0 = startR + t * 14;
        const r1 = r0 + len * (1 - t * 0.6);

        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = i % 2 === 0 ? color : '#facc15';
        ctx.lineWidth = 2.2 * (1 - t * 0.5);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(angle) * r0, y + Math.sin(angle) * r0);
        ctx.lineTo(x + Math.cos(angle) * r1, y + Math.sin(angle) * r1);
        ctx.stroke();
        return true;
      },
    });
  }
  return out;
}

/**
 * Sonic afterimage ghost chain + crackling dash arc between two rects.
 * Draws staggered slanted manga afterimage silhouettes + a jagged yellow/ink
 * lightning ribbon connecting the origin tab to the destination tab.
 */
export function afterimageDash(
  from: { x: number; y: number; w: number; h: number },
  to: { x: number; y: number; w: number; h: number },
  opts: { ghosts?: number; duration?: number } = {},
): Particle[] {
  const { ghosts = 4, duration = 0.24 } = opts;
  const out: Particle[] = [];

  // 1. Staggered slanted ghost silhouettes along the dash trajectory
  for (let i = 0; i < ghosts; i++) {
    const frac = (i + 1) / (ghosts + 1);
    const gx = from.x + (to.x - from.x) * frac;
    const gy = from.y + (to.y - from.y) * frac;
    const gw = from.w + (to.w - from.w) * frac;
    const gh = from.h;
    const delay = i * 0.018;
    const isYellow = i % 2 === 0;
    let elapsed = -delay;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        if (elapsed < 0) return true;
        const t = elapsed / duration;
        if (t >= 1) return false;

        const alpha = (1 - t) * (0.42 + frac * 0.28);
        const stretchX = 1.18 - t * 0.18;
        const squashY = 0.88 + t * 0.12;

        ctx.globalAlpha = alpha;
        ctx.translate(gx, gy);
        ctx.transform(stretchX, 0, -0.21, squashY, 0, 0); // matches skewX(-12deg)

        ctx.fillStyle = isYellow ? '#facc15' : '#c92a2a';
        ctx.strokeStyle = '#141416';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-gw / 2, -gh / 2, gw, gh, 5);
        ctx.fill();
        ctx.stroke();
        return true;
      },
    });
  }

  // 2. Jagged procedural lightning/wind-shear arc snapping from origin -> target
  const segs = 7;
  const pts: Array<{ x: number; y: number }> = [];
  for (let s = 0; s <= segs; s++) {
    const f = s / segs;
    const jitterY = s === 0 || s === segs ? 0 : (Math.random() - 0.5) * 18;
    pts.push({
      x: from.x + (to.x - from.x) * f,
      y: from.y + (to.y - from.y) * f + jitterY,
    });
  }

  let arcElapsed = 0;
  const arcDur = 0.2;
  out.push({
    draw(ctx, dt) {
      arcElapsed += dt;
      const t = arcElapsed / arcDur;
      if (t >= 1) return false;

      ctx.globalAlpha = 1 - Math.pow(t, 1.3);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'miter';

      // Thick ink outer stroke
      ctx.strokeStyle = '#141416';
      ctx.lineWidth = Math.max(1.5, 5.5 * (1 - t * 0.7));
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      // Blazing hero-yellow inner bolt
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = Math.max(1, 2.8 * (1 - t * 0.7));
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      return true;
    },
  });

  return out;
}

/**
 * Perspective uppercut impact burst right where the fist strikes upward:
 * a flattened 3D air-pressure shockwave oval + upward fan of crisp manga
 * punch-wind streaks blasting from the knuckles into the target.
 */
export function uppercutBurst(x: number, y: number): Particle[] {
  const out: Particle[] = [];

  // 1. Flattened perspective shockwave oval (classic anime uppercut air-ring)
  let ringT = 0;
  const ringDur = 0.22;
  out.push({
    draw(ctx, dt) {
      ringT += dt;
      const t = ringT / ringDur;
      if (t >= 1) return false;
      const ease = 1 - Math.pow(1 - t, 3);
      const rx = 10 + ease * 36;
      const ry = 4 + ease * 11;

      ctx.globalAlpha = 1 - Math.pow(t, 1.3);
      ctx.strokeStyle = '#141416';
      ctx.lineWidth = Math.max(1.2, 3.2 * (1 - t * 0.75));
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Inner hero-yellow energy ring
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = Math.max(0.8, 1.8 * (1 - t * 0.75));
      ctx.beginPath();
      ctx.ellipse(x, y, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
      return true;
    },
  });

  // 2. Upward-fanning punch wind streaks shooting from the knuckles into the tab
  const streakCount = 7;
  for (let i = 0; i < streakCount; i++) {
    const spread = ((i / (streakCount - 1)) - 0.5) * 1.15; // fan around straight up (-PI/2)
    const angle = -Math.PI / 2 + spread;
    const startR = 4 + Math.random() * 6;
    const travel = 26 + Math.random() * 20;
    const len = 12 + Math.random() * 12;
    const dur = 0.18 + Math.random() * 0.05;
    const color = i % 3 === 0 ? '#c92a2a' : i % 3 === 1 ? '#facc15' : '#141416';
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const r0 = startR + travel * ease;
        const r1 = r0 + len * (1 - t * 0.65);

        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, 2.6 * (1 - t * 0.6));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(angle) * r0, y + Math.sin(angle) * r0);
        ctx.lineTo(x + Math.cos(angle) * r1, y + Math.sin(angle) * r1);
        ctx.stroke();
        return true;
      },
    });
  }

  return out;
}


/**
 * Single inward-sucking manga energy streak converging toward (x, y) while charging.
 * Spawned periodically during hold-to-charge for an anime vacuum-pull aura.
 */
export function chargePullSpark(
  x: number,
  y: number,
  intensity = 0.5,
): Particle {
  const angle = Math.random() * Math.PI * 2;
  const startR = 64 + Math.random() * 26;
  const endR = 34;
  const len = 10 + intensity * 12;
  const dur = 0.24 - intensity * 0.08;
  const color = Math.random() < 0.45 ? '#facc15' : Math.random() < 0.5 ? '#c92a2a' : '#141416';
  let elapsed = 0;

  return {
    draw(ctx, dt) {
      elapsed += dt;
      const t = elapsed / dur;
      if (t >= 1) return false;
      const ease = t * t; // accelerates inward!
      const rHead = startR - (startR - endR) * ease;
      const rTail = rHead + len * (1 - t * 0.45);

      ctx.globalAlpha = Math.sin(t * Math.PI);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8 + intensity * 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * rTail, y + Math.sin(angle) * rTail);
      ctx.lineTo(x + Math.cos(angle) * rHead, y + Math.sin(angle) * rHead);
      ctx.stroke();
      return true;
    },
  };
}

/**
 * Saitama finger-flick launch trail: staggered cartoon dust puffs + crisp
 * manga wind-whoosh streaks trailing off to the upper-right as the card spins away.
 */
export function flickTrail(x: number, y: number): Particle[] {
  const out: Particle[] = [];

  // 1. Staggered white ink-outlined dust clouds along the launch arc
  const puffs = 7;
  for (let i = 0; i < puffs; i++) {
    const f = i / (puffs - 1);
    const px = x + f * 170 + (Math.random() - 0.5) * 14;
    const py = y - f * 62 + (Math.random() - 0.5) * 12;
    const r0 = 10 - f * 4 + Math.random() * 4;
    const delay = i * 0.022;
    const dur = 0.34 + Math.random() * 0.14;
    let elapsed = -delay;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        if (elapsed < 0) return true;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const r = r0 * (1 + t * 0.5) * (t > 0.65 ? 1 - (t - 0.65) / 0.35 : 1);
        if (r <= 0.5) return false;

        ctx.globalAlpha = t < 0.55 ? 0.95 : (1 - (t - 0.55) / 0.45) * 0.95;
        ctx.beginPath();
        ctx.arc(px, py - t * 12, r, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#141416';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        return true;
      },
    });
  }

  // 2. Crisp directional manga flick-whoosh streaks
  const streaks = 5;
  for (let i = 0; i < streaks; i++) {
    const angle = -0.34 + (Math.random() - 0.5) * 0.28;
    const startR = 10 + i * 16;
    const travel = 110 + Math.random() * 65;
    const len = 26 + Math.random() * 24;
    const delay = i * 0.015;
    const dur = 0.24;
    const color = i % 2 === 0 ? '#141416' : '#facc15';
    let elapsed = -delay;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        if (elapsed < 0) return true;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const r0 = startR + travel * ease;
        const r1 = r0 + len * (1 - t * 0.65);

        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, 2.8 * (1 - t * 0.65));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(angle) * r0, y + Math.sin(angle) * r0);
        ctx.lineTo(x + Math.cos(angle) * r1, y + Math.sin(angle) * r1);
        ctx.stroke();
        return true;
      },
    });
  }

  return out;
}


/**
 * Atomic Samurai "Atomic Slash": 3 rapid, staggered, crisscrossing razor-thin
 * katana blade slashes cutting cleanly across (x, y).
 */
export function atomicSlash(x: number, y: number, span = 120): Particle[] {
  const angles = [-0.42, 0.36, -0.08];
  const out: Particle[] = [];

  angles.forEach((ang, idx) => {
    const delay = idx * 0.032;
    const dur = 0.16;
    const ox = (idx - 1) * 18;
    const oy = (idx % 2 === 0 ? -1 : 1) * 5;
    let elapsed = -delay;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        if (elapsed < 0) return true;
        const t = elapsed / dur;
        if (t >= 1) return false;

        const half = (span * 0.5) * (0.4 + Math.min(1, t / 0.25) * 0.65);
        const thick = (1 - t) * 7;

        ctx.globalAlpha = t < 0.35 ? 1 : 1 - (t - 0.35) / 0.65;
        ctx.translate(x + ox, y + oy);
        ctx.rotate(ang);

        // Ink outer slash
        ctx.fillStyle = '#141416';
        ctx.beginPath();
        ctx.moveTo(-half, 0);
        ctx.quadraticCurveTo(0, -thick, half, 0);
        ctx.quadraticCurveTo(0, thick, -half, 0);
        ctx.closePath();
        ctx.fill();

        // Blazing yellow/white inner blade core
        ctx.fillStyle = idx === 1 ? '#ffffff' : '#facc15';
        ctx.beginPath();
        ctx.moveTo(-half * 0.85, 0);
        ctx.quadraticCurveTo(0, -thick * 0.45, half * 0.85, 0);
        ctx.quadraticCurveTo(0, thick * 0.45, -half * 0.85, 0);
        ctx.closePath();
        ctx.fill();

        return true;
      },
    });
  });

  return out;
}

/**
 * Tiny rapid-fire red hero fist darting inward from the perimeter toward (tx, ty)
 * ("Consecutive Normal Punches" logo easter egg!).
 */
export function miniFistStrike(tx: number, ty: number, angle: number): Particle[] {
  const out: Particle[] = [];
  const startDist = 28 + Math.random() * 12;
  const dur = 0.22;
  let elapsed = 0;

  // 1. Tiny red boxing glove darting inward -> hitting -> snapping back
  out.push({
    draw(ctx, dt) {
      elapsed += dt;
      const t = elapsed / dur;
      if (t >= 1) return false;

      // Fast lunge in (0..0.42), brief hit, quick retract (0.42..1)
      let dist: number;
      let scale = 1;
      if (t < 0.42) {
        const k = t / 0.42;
        dist = startDist * (1 - k * k);
        scale = 0.8 + k * 0.28;
      } else {
        const k = (t - 0.42) / 0.58;
        dist = startDist * 0.45 * k;
        scale = 1.08 - k * 0.35;
      }

      const px = tx - Math.cos(angle) * dist;
      const py = ty - Math.sin(angle) * dist;

      ctx.globalAlpha = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.scale(scale, scale);

      // Tiny crisp wrist + yellow band + red fist (total ~18px)
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#141416';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-10, -4, 4, 8, 1);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#c92a2a';
      ctx.beginPath();
      ctx.roundRect(-6, -6, 13, 12, 4);
      ctx.fill();
      ctx.stroke();

      // Tiny white knuckle gleam
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, -3);
      ctx.lineTo(3, -3);
      ctx.stroke();

      return true;
    },
  });

  // 2. Micro impact ring right at (tx, ty) synced to impact moment (~85ms)
  out.push(
    shockwaveRing(tx, ty, {
      startRadius: 3,
      endRadius: 17,
      duration: 0.16,
      color: '#141416',
      lineWidth: 2,
      delay: 0.085,
    }),
  );

  return out;
}

/**
 * Bold directional manga wind-streaks + comic spark + mini afterimage ghost
 * trailing behind a dragged slider thumb.
 * dir = 1 when dragging right (trail streams left), -1 when dragging left.
 */
export function dragWindStreak(x: number, y: number, dir: 1 | -1, power = 0.5): Particle[] {
  const out: Particle[] = [];

  // 1. Crisp bold ink + hero-yellow + crimson speed streaks streaming behind the thumb
  const count = power > 0.4 ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const spreadY = (Math.random() - 0.5) * 26;
    let px = x - dir * (16 + Math.random() * 8);
    let py = y + spreadY;
    const speed = 150 + power * 210;
    const len = 22 + power * 28;
    const dur = 0.22 + Math.random() * 0.08;
    const color = i === 0 ? '#141416' : i === 1 ? '#facc15' : '#c92a2a';
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        px -= dir * speed * dt * (1 - t * 0.45);

        ctx.globalAlpha = 1 - Math.pow(t, 1.3);
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.4, (3.6 + power * 1.6) * (1 - t * 0.6));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - dir * len * (1 - t * 0.4), py);
        ctx.stroke();
        return true;
      },
    });
  }

  // 2. Trailing translucent afterimage capsule ghost!
  let gElapsed = 0;
  const gDur = 0.19;
  const gx = x - dir * 8;
  const gy = y;
  out.push({
    draw(ctx, dt) {
      gElapsed += dt;
      const t = gElapsed / gDur;
      if (t >= 1) return false;

      ctx.globalAlpha = (1 - t) * 0.48;
      ctx.translate(gx - dir * t * 14, gy);
      ctx.fillStyle = power > 0.7 ? '#facc15' : '#c92a2a';
      ctx.strokeStyle = '#141416';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-22, -14, 44, 28, 14);
      ctx.fill();
      ctx.stroke();
      return true;
    },
  });

  return out;
}

/**
 * Tatsumaki (Tornado of Terror) Psychic Esper Vortex:
 * Swirling emerald & ink spiral telekinesis arcs + levitating manga rock chunks
 * orbiting outward on 100% esper release.
 */
export function psychicVortex(x: number, y: number): Particle[] {
  const out: Particle[] = [];

  // 1. 3 swirling spiral psychic energy arcs expanding & rotating
  for (let i = 0; i < 3; i++) {
    const baseAngle = (i / 3) * Math.PI * 2;
    const dur = 0.42;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const r = 16 + ease * 58;
        const rot = baseAngle + t * 3.8;

        ctx.globalAlpha = 1 - Math.pow(t, 1.4);
        ctx.strokeStyle = i === 1 ? '#141416' : '#10b981';
        ctx.lineWidth = Math.max(1.2, 3.6 * (1 - t * 0.7));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(x, y, r, rot, rot + 1.35);
        ctx.stroke();
        return true;
      },
    });
  }

  // 2. 6 levitating ink-outlined manga rock chunks swirling upward in telekinesis
  for (let i = 0; i < 6; i++) {
    let angle = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
    let radius = 14 + Math.random() * 14;
    let liftY = 0;
    const size = 4 + Math.random() * 4.5;
    const dur = 0.48 + Math.random() * 0.14;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        angle += (4.8 - t * 1.5) * dt;
        radius += (110 * (1 - t)) * dt;
        liftY -= 42 * dt;

        const px = x + Math.cos(angle) * radius;
        const py = y + Math.sin(angle) * (radius * 0.55) + liftY;

        ctx.globalAlpha = t < 0.65 ? 1 : 1 - (t - 0.65) / 0.35;
        ctx.translate(px, py);
        ctx.rotate(angle * 1.6);

        // Emerald psychic aura glow behind each floating rock
        ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, size * 1.35, 0, Math.PI * 2);
        ctx.fill();

        // Crisp angular manga rock polygon
        ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#d4d4d8';
        ctx.strokeStyle = '#141416';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-size, -size * 0.4);
        ctx.lineTo(size * 0.3, -size * 0.9);
        ctx.lineTo(size, size * 0.2);
        ctx.lineTo(-size * 0.2, size * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        return true;
      },
    });
  }

  return out;
}

/**
 * Single swirling emerald esper wisp orbiting inward while psychic power charges.
 */
export function psychicWisp(x: number, y: number, progress: number): Particle {
  let angle = Math.random() * Math.PI * 2;
  let radius = 48 + Math.random() * 24;
  const dur = 0.32;
  let elapsed = 0;

  return {
    draw(ctx, dt) {
      elapsed += dt;
      const t = elapsed / dur;
      if (t >= 1) return false;
      angle += (5.5 + progress * 4) * dt;
      radius *= 1 - dt * 2.4;

      const px = x + Math.cos(angle) * radius;
      const py = y + Math.sin(angle) * (radius * 0.48);
      const px2 = x + Math.cos(angle - 0.28) * (radius + 4);
      const py2 = y + Math.sin(angle - 0.28) * ((radius + 4) * 0.48);

      ctx.globalAlpha = Math.sin(t * Math.PI) * 0.9;
      ctx.strokeStyle = Math.random() < 0.75 ? '#10b981' : '#facc15';
      ctx.lineWidth = 2.4 * (1 - t * 0.4);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px2, py2);
      ctx.lineTo(px, py);
      ctx.stroke();
      return true;
    },
  };
}

/**
 * Crisp mini anime X-slash cut on any global page click (zero generic circle ripple!).
 */
export function clickCrossSlash(x: number, y: number): Particle[] {
  const angles = [-0.68, 0.68];
  const out: Particle[] = [];

  angles.forEach((ang, i) => {
    const dur = 0.16;
    const delay = i * 0.025;
    let elapsed = -delay;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        if (elapsed < 0) return true;
        const t = elapsed / dur;
        if (t >= 1) return false;

        const half = 15 * (0.4 + Math.min(1, t / 0.3) * 0.7);
        const thick = (1 - t) * 3.8;

        ctx.globalAlpha = 1 - Math.pow(t, 1.4);
        ctx.translate(x, y);
        ctx.rotate(ang);

        ctx.fillStyle = '#141416';
        ctx.beginPath();
        ctx.moveTo(-half, 0);
        ctx.quadraticCurveTo(0, -thick, half, 0);
        ctx.quadraticCurveTo(0, thick, -half, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = i === 0 ? '#c92a2a' : '#facc15';
        ctx.beginPath();
        ctx.moveTo(-half * 0.72, 0);
        ctx.quadraticCurveTo(0, -thick * 0.45, half * 0.72, 0);
        ctx.quadraticCurveTo(0, thick * 0.45, -half * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        return true;
      },
    });
  });

  return out;
}

/**
 * Manga Paper-Crack click effect: fractures 5 sharp matte-ink crack lines
 * outward from the exact click pixel with a 2-frame hero-yellow/crimson flash
 * and 3 crisp ink chips. Compact (~34px), ultra-sharp, vanishes in 260ms.
 */
export function clickMangaCrack(x: number, y: number): Particle[] {
  const out: Particle[] = [];

  // 1. Snappy 2-frame crimson + yellow epicenter impact diamond flash
  let flashT = 0;
  const flashDur = 0.14;
  out.push({
    draw(ctx, dt) {
      flashT += dt;
      const t = flashT / flashDur;
      if (t >= 1) return false;
      const r = 6 + (1 - Math.pow(1 - t, 3)) * 11;
      ctx.globalAlpha = 1 - t;
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = t < 0.45 ? '#facc15' : '#c92a2a';
      ctx.fillRect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9);
      ctx.strokeStyle = '#141416';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-r * 0.45, -r * 0.45, r * 0.9, r * 0.9);
      return true;
    },
  });

  // 2. Five jagged manga paper-fracture cracks radiating from click point
  const branches = 5;
  const baseRot = Math.random() * Math.PI * 2;
  for (let i = 0; i < branches; i++) {
    const angle = baseRot + (i / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.42;
    const len = 18 + Math.random() * 18;
    const midBend = (Math.random() - 0.5) * 8;
    const px = -Math.sin(angle);
    const py = Math.cos(angle);
    const hasFork = i % 2 === 0;
    const forkAngle = angle + (Math.random() < 0.5 ? 0.55 : -0.55);
    const forkLen = 7 + Math.random() * 7;
    const accent = i === 0 ? '#c92a2a' : '#141416';
    const dur = 0.24 + Math.random() * 0.05;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;

        // Cracks shoot out super fast in first 30%, then hold & fade sharply
        const grow = Math.min(1, t / 0.28);
        const easeGrow = 1 - Math.pow(1 - grow, 3);
        const alpha = t < 0.5 ? 1 : 1 - (t - 0.5) / 0.5;

        const d1 = len * 0.52 * easeGrow;
        const d2 = len * easeGrow;
        const mx = x + Math.cos(angle) * d1 + px * midBend * easeGrow;
        const my = y + Math.sin(angle) * d1 + py * midBend * easeGrow;
        const ex = x + Math.cos(angle) * d2;
        const ey = y + Math.sin(angle) * d2;

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(1, 2.3 * (1 - t * 0.55));
        ctx.lineCap = 'round';
        ctx.lineJoin = 'miter';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(mx, my);
        ctx.lineTo(ex, ey);
        ctx.stroke();

        if (hasFork && grow > 0.55) {
          const ft = (grow - 0.55) / 0.45;
          ctx.lineWidth = Math.max(0.8, 1.5 * (1 - t * 0.55));
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(
            mx + Math.cos(forkAngle) * forkLen * ft,
            my + Math.sin(forkAngle) * forkLen * ft,
          );
          ctx.stroke();
        }
        return true;
      },
    });
  }

  // 3. Three tiny angular manga ink splinters popping off the crack
  for (let i = 0; i < 3; i++) {
    const angle = baseRot + i * 2.1 + (Math.random() - 0.5) * 0.6;
    const dist = 16 + Math.random() * 14;
    const size = 2.6 + Math.random() * 1.8;
    const color = i === 0 ? '#facc15' : i === 1 ? '#c92a2a' : '#141416';
    const dur = 0.22;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const cx = x + Math.cos(angle) * dist * ease;
        const cy = y + Math.sin(angle) * dist * ease;

        ctx.globalAlpha = 1 - t;
        ctx.translate(cx, cy);
        ctx.rotate(angle + t * 3.5);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(size, 0);
        ctx.lineTo(-size * 0.7, -size * 0.65);
        ctx.lineTo(-size * 0.5, size * 0.7);
        ctx.closePath();
        ctx.fill();
        return true;
      },
    });
  }

  return out;
}

/**
 * King Engine seismic heartbeat pressure waves: double concentric manga shock
 * rings (matte ink + crimson) with short radial intimidation tremor ticks.
 */
export function kingPulseRing(x: number, y: number, intensity = 0.65): Particle[] {
  const out: Particle[] = [];
  const maxR = 54 + intensity * 34;

  // Primary "BA-" matte-ink seismic wave
  out.push(
    shockwaveRing(x, y, {
      startRadius: 16,
      endRadius: maxR,
      duration: 0.34,
      color: '#141416',
      lineWidth: 2.6 + intensity * 1.1,
    }),
  );

  // Secondary "-DUMP!" crimson echo wave 110ms later
  out.push(
    shockwaveRing(x, y, {
      startRadius: 14,
      endRadius: maxR * 0.84,
      duration: 0.3,
      color: '#c92a2a',
      lineWidth: 2.2,
      delay: 0.11,
    }),
  );

  // Subtle hero-yellow intimidation pressure ticks around the perimeter
  const tickCount = intensity > 0.8 ? 8 : 5;
  for (let i = 0; i < tickCount; i++) {
    const angle = (i / tickCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    const rStart = 24 + Math.random() * 8;
    const travel = 24 + intensity * 24;
    const len = 7 + intensity * 6;
    const dur = 0.26;
    const color = i % 2 === 0 ? '#141416' : '#c92a2a';
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const r0 = rStart + travel * ease;
        const r1 = r0 + len * (1 - t * 0.5);

        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(angle) * r0, y + Math.sin(angle) * r0);
        ctx.lineTo(x + Math.cos(angle) * r1, y + Math.sin(angle) * r1);
        ctx.stroke();
        return true;
      },
    });
  }

  return out;
}

/**
 * Saitama vs. Boros Climax ("Serious Punch V-Wedge Cloud Parting"):
 * Fires a wide leftward V-shaped atmospheric shockwave wedge from Saitama's
 * fist at (x, y) that splits the air/beam into upper & lower streaks + shattering
 * Boros armor shards!
 */
export function seriousVParting(x: number, y: number): Particle[] {
  const out: Particle[] = [];

  // 1. Expanding leftward V-wedge shockwave parting the sky
  let wedgeT = 0;
  const wedgeDur = 0.42;
  out.push({
    draw(ctx, dt) {
      wedgeT += dt;
      const t = wedgeT / wedgeDur;
      if (t >= 1) return false;
      const ease = 1 - Math.pow(1 - t, 3);
      const reach = 40 + ease * 270;
      const spread = 14 + ease * 72;

      ctx.globalAlpha = 1 - Math.pow(t, 1.4);

      // White parted sky corridor
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - reach, y - spread);
      ctx.lineTo(x - reach, y + spread);
      ctx.closePath();
      ctx.fill();

      // Upper & lower V-shockwave arms (ink + crimson/yellow core)
      for (const sign of [-1, 1]) {
        ctx.strokeStyle = '#141416';
        ctx.lineWidth = Math.max(1.5, 4.8 * (1 - t * 0.7));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - reach, y + sign * spread);
        ctx.stroke();

        ctx.strokeStyle = sign === -1 ? '#c92a2a' : '#facc15';
        ctx.lineWidth = Math.max(1, 2.2 * (1 - t * 0.7));
        ctx.beginPath();
        ctx.moveTo(x - 6, y + sign * 2);
        ctx.lineTo(x - reach * 0.92, y + sign * spread * 0.92);
        ctx.stroke();
      }
      return true;
    },
  });

  // 2. Twin parted atmospheric wind streaks shooting off along the V-arms
  for (let i = 0; i < 10; i++) {
    const sign = i % 2 === 0 ? -1 : 1;
    const baseAngle = Math.PI + sign * (0.24 + (i % 5) * 0.08);
    const startR = 12 + Math.random() * 18;
    const travel = 95 + Math.random() * 115;
    const len = 24 + Math.random() * 26;
    const dur = 0.28 + Math.random() * 0.1;
    const color = i % 3 === 0 ? '#c92a2a' : i % 3 === 1 ? '#facc15' : '#141416';
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const r0 = startR + travel * ease;
        const r1 = r0 + len * (1 - t * 0.55);

        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.2, 2.8 * (1 - t * 0.6));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(baseAngle) * r0, y + Math.sin(baseAngle) * r0);
        ctx.lineTo(x + Math.cos(baseAngle) * r1, y + Math.sin(baseAngle) * r1);
        ctx.stroke();
        return true;
      },
    });
  }

  // 3. Shattered golden/emerald Boros energy shards flying outward
  for (let i = 0; i < 7; i++) {
    const angle = Math.PI + (Math.random() - 0.5) * 1.4;
    const dist = 45 + Math.random() * 90;
    const sz = 3.5 + Math.random() * 3.5;
    const fill = i % 2 === 0 ? '#facc15' : '#10b981';
    const dur = 0.34 + Math.random() * 0.08;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const cx = x + Math.cos(angle) * dist * ease;
        const cy = y + Math.sin(angle) * dist * ease;

        ctx.globalAlpha = 1 - t;
        ctx.translate(cx, cy);
        ctx.rotate(angle + t * 5);
        ctx.fillStyle = fill;
        ctx.strokeStyle = '#141416';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sz, 0);
        ctx.lineTo(-sz * 0.6, -sz * 0.8);
        ctx.lineTo(-sz * 0.9, sz * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        return true;
      },
    });
  }

  return out;
}

/**
 * Cosmic Fear Garou — Gravity Singularity Implosion + Gamma-Ray Burst:
 * Pulls matte-ink/gold cosmic streaks inward, then erupts twin tilted orbital
 * galaxy rings + 4-point star flares around (x, y).
 */
export function cosmicSingularity(x: number, y: number): Particle[] {
  const out: Particle[] = [];

  // 1. Twin tilted elliptic galaxy shock rings expanding rapidly
  [-0.42, 0.42].forEach((rot, idx) => {
    let elapsed = -idx * 0.03;
    const dur = 0.34;
    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        if (elapsed < 0) return true;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const rx = 14 + ease * 58;
        const ry = 6 + ease * 20;

        ctx.globalAlpha = 1 - Math.pow(t, 1.3);
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.strokeStyle = idx === 0 ? '#141416' : '#c92a2a';
        ctx.lineWidth = Math.max(1.2, 3.2 * (1 - t * 0.7));
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        return true;
      },
    });
  });

  // 2. 8 Cosmic 4-point star sparkles scattering outward from the void core
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
    const dist = 28 + Math.random() * 44;
    const sz = 3.5 + Math.random() * 3.5;
    const color = i % 3 === 0 ? '#facc15' : i % 3 === 1 ? '#c92a2a' : '#141416';
    const dur = 0.3 + Math.random() * 0.08;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const sx = x + Math.cos(angle) * dist * ease;
        const sy = y + Math.sin(angle) * dist * ease;
        const s = sz * (1 - t * 0.45);

        ctx.globalAlpha = 1 - t;
        ctx.translate(sx, sy);
        ctx.rotate(t * 2.5);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.32, -s * 0.32);
        ctx.lineTo(s, 0);
        ctx.lineTo(s * 0.32, s * 0.32);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.32, s * 0.32);
        ctx.lineTo(-s, 0);
        ctx.lineTo(-s * 0.32, -s * 0.32);
        ctx.closePath();
        ctx.fill();
        return true;
      },
    });
  }

  return out;
}

/**
 * Die-cut Yusuke Murata Manga Katakana + Romaji Onomatopoeia Impact Stamp.
 * Respects `fx.stampsEnabled` so users can toggle floating manga lettering at any time.
 */
export function mangaStamp(
  x: number,
  y: number,
  katakana: string,
  romaji = '',
  opts: {
    color?: string;
    duration?: number;
    size?: number;
    tilt?: number;
    force?: boolean;
  } = {},
): Particle[] {
  if (!opts.force && !fx.stampsEnabled) return [];
  const {
    color = '#facc15',
    duration = 0.62,
    size = 24,
    tilt = (Math.random() < 0.5 ? -1 : 1) * (0.14 + Math.random() * 0.12),
  } = opts;
  let elapsed = 0;

  return [
    {
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / duration;
        if (t >= 1) return false;

        let scale = 1;
        if (t < 0.14) {
          const k = t / 0.14;
          scale = 0.35 + Math.sin(k * Math.PI * 0.65) * 0.95;
        } else if (t < 0.7) {
          scale = 1.14 - (t - 0.14) * 0.18;
        } else {
          scale = 1.04 - (t - 0.7) * 0.55;
        }

        const rise = t * 26;
        ctx.globalAlpha = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
        ctx.translate(x, y - rise);
        ctx.rotate(tilt);
        ctx.scale(scale, scale);

        ctx.font = `900 ${size}px "Archivo Black", "Hiragino Kaku Gothic Std", "Arial Black", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';

        // Outer white die-cut sticker halo
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 11;
        ctx.strokeText(katakana, 0, 0);

        // Hard offset comic drop-shadow
        ctx.fillStyle = '#141416';
        ctx.fillText(katakana, 3.5, 3.5);

        // Crisp matte-ink outline
        ctx.strokeStyle = '#141416';
        ctx.lineWidth = 6;
        ctx.strokeText(katakana, 0, 0);

        // Vivid inner fill
        ctx.fillStyle = color;
        ctx.fillText(katakana, 0, 0);

        if (romaji) {
          const ry = size * 0.72;
          ctx.font = '800 9.5px "Archivo Black", "Impact", sans-serif';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 5;
          ctx.strokeText(romaji, 0, ry);
          ctx.fillStyle = '#141416';
          ctx.fillText(romaji, 0, ry);
        }
        return true;
      },
    },
  ];
}

/**
 * Genos "Incineration Cannon" thermal plasma vent jet:
 * Blasts horizontal + upward amber-crimson plasma tongues and rising glowing embers.
 */
export function incinerationJet(x: number, y: number, width = 180): Particle[] {
  const out: Particle[] = [];

  // 1. Horizontal thermal core flash bar expanding from seam center
  let seamT = 0;
  const seamDur = 0.26;
  out.push({
    draw(ctx, dt) {
      seamT += dt;
      const t = seamT / seamDur;
      if (t >= 1) return false;
      const span = width * (0.35 + (1 - Math.pow(1 - t, 3)) * 0.75);
      const h = (1 - t) * 14;
      ctx.globalAlpha = 1 - Math.pow(t, 1.4);
      ctx.translate(x, y);

      ctx.fillStyle = '#c92a2a';
      ctx.beginPath();
      ctx.ellipse(0, 0, span * 0.52, h, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(0, 0, span * 0.38, h * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      return true;
    },
  });

  // 2. 14 rising cyborg ember sparks + steam puffs along the vent seam
  for (let i = 0; i < 14; i++) {
    let px = x + (Math.random() - 0.5) * width * 0.9;
    let py = y + (Math.random() - 0.5) * 8;
    const vx = (Math.random() - 0.5) * 95;
    let vy = -65 - Math.random() * 135;
    const sz = 2.5 + Math.random() * 3.8;
    const color = i % 3 === 0 ? '#facc15' : i % 3 === 1 ? '#f97316' : '#c92a2a';
    const dur = 0.32 + Math.random() * 0.18;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        px += vx * dt;
        py += vy * dt;
        vy *= 0.96;

        ctx.globalAlpha = 1 - t;
        ctx.translate(px, py);
        ctx.rotate(t * 6);
        ctx.fillStyle = color;
        ctx.strokeStyle = '#141416';
        ctx.lineWidth = 1.3;
        ctx.fillRect(-sz * 0.5, -sz * 0.5, sz, sz);
        ctx.strokeRect(-sz * 0.5, -sz * 0.5, sz, sz);
        return true;
      },
    });
  }

  out.push(...mangaStamp(x + width * 0.28, y - 18, 'メラァ!', 'INCINERATE', { color: '#f97316', size: 22 }));
  return out;
}

/**
 * Drive Knight "Tactical Transformation" geometric laser reticle & origami fold lock.
 */
export function tacticalLaserLock(x: number, y: number, accent = '#c92a2a'): Particle[] {
  const out: Particle[] = [];
  let elapsed = 0;
  const dur = 0.3;

  out.push({
    draw(ctx, dt) {
      elapsed += dt;
      const t = elapsed / dur;
      if (t >= 1) return false;
      const ease = 1 - Math.pow(1 - t, 3);
      const r = 46 - ease * 18;

      ctx.globalAlpha = 1 - Math.pow(t, 1.4);
      ctx.translate(x, y);
      ctx.rotate((1 - ease) * 0.78);

      // Diamond cyber lock frame
      ctx.strokeStyle = '#141416';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-r - 10, 0);
      ctx.lineTo(-r + 6, 0);
      ctx.moveTo(r - 6, 0);
      ctx.lineTo(r + 10, 0);
      ctx.moveTo(0, -r - 10);
      ctx.lineTo(0, -r + 6);
      ctx.moveTo(0, r - 6);
      ctx.lineTo(0, r + 10);
      ctx.stroke();
      return true;
    },
  });

  out.push(...mangaStamp(x + 42, y - 24, 'ギィン!', 'TACTICAL', { color: '#facc15', size: 20 }));
  return out;
}

/**
 * Tatsumaki Telekinetic Gravity Crush: pulls 8 emerald-outlined manga boulders
 * spiraling inward into (x, y), then pops an esper shockwave ring.
 */
export function telekineticCrush(x: number, y: number): Particle[] {
  const out: Particle[] = [];

  for (let i = 0; i < 8; i++) {
    let angle = (i / 8) * Math.PI * 2;
    const startR = 68 + Math.random() * 26;
    const sz = 4.5 + Math.random() * 4;
    const dur = 0.34;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        angle += 7.5 * dt;
        const r = startR * (1 - t * t);
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * (r * 0.62);

        ctx.globalAlpha = t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15;
        ctx.translate(px, py);
        ctx.rotate(angle * 1.8);

        ctx.fillStyle = 'rgba(16, 185, 129, 0.38)';
        ctx.beginPath();
        ctx.arc(0, 0, sz * 1.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = i % 2 === 0 ? '#141416' : '#ffffff';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-sz, -sz * 0.4);
        ctx.lineTo(sz * 0.4, -sz);
        ctx.lineTo(sz, sz * 0.35);
        ctx.lineTo(-sz * 0.3, sz * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        return true;
      },
    });
  }

  out.push(
    shockwaveRing(x, y, {
      startRadius: 8,
      endRadius: 72,
      duration: 0.26,
      color: '#10b981',
      lineWidth: 4,
      delay: 0.24,
    }),
  );
  out.push(...mangaStamp(x, y - 28, 'ゴゴゴ!', 'CRUSHED', { color: '#10b981', size: 22 }));
  return out;
}

/**
 * Speed-o'-Sound Sonic "Exploding Shuriken" tag detonation:
 * Rapid spinning 4-point shuriken flash + comic smoke puffs + paper scraps.
 */
export function shurikenDetonate(x: number, y: number): Particle[] {
  const out: Particle[] = [];
  let spinT = 0;
  const spinDur = 0.22;

  out.push({
    draw(ctx, dt) {
      spinT += dt;
      const t = spinT / spinDur;
      if (t >= 1) return false;
      const s = 1 + t * 0.55;
      ctx.globalAlpha = 1 - t;
      ctx.translate(x, y);
      ctx.rotate(t * Math.PI * 3.5);
      ctx.scale(s, s);

      ctx.fillStyle = '#141416';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const na = a + Math.PI / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
        else ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
        ctx.lineTo(Math.cos(na) * 5, Math.sin(na) * 5);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      return true;
    },
  });

  out.push(...smokePuffs(x, y, 6));
  out.push(...debrisShards(x, y, { count: 7, colors: ['#141416', '#facc15', '#c92a2a'] }));
  out.push(...mangaStamp(x, y - 22, 'シュッ!', 'DETONATE', { color: '#facc15', size: 20 }));
  return out;
}

/**
 * Zombieman Regeneration Cross-Stitch VFX:
 * Crimson diagonal wound flash followed by silver surgical cross-stitch sparks pulling inward.
 */
export function regenStitches(x: number, y: number, span = 84): Particle[] {
  const out: Particle[] = [];
  const stitches = 5;

  for (let i = 0; i < stitches; i++) {
    const frac = (i / (stitches - 1)) - 0.5;
    const sx = x + frac * span * 0.72;
    const sy = y - frac * span * 0.42;
    const delay = 0.08 + i * 0.045;
    const dur = 0.28;
    let elapsed = -delay;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        if (elapsed < 0) return true;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const pinch = 10 * (1 - Math.min(1, t / 0.45));
        ctx.globalAlpha = 1 - Math.pow(t, 1.5);
        ctx.translate(sx, sy);
        ctx.rotate(-0.52);

        ctx.strokeStyle = '#141416';
        ctx.lineWidth = 3.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-7, -5 - pinch * 0.3);
        ctx.lineTo(7, 5 + pinch * 0.3);
        ctx.moveTo(7, -5 - pinch * 0.3);
        ctx.lineTo(-7, 5 + pinch * 0.3);
        ctx.stroke();

        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-7, -5 - pinch * 0.3);
        ctx.lineTo(7, 5 + pinch * 0.3);
        ctx.moveTo(7, -5 - pinch * 0.3);
        ctx.lineTo(-7, 5 + pinch * 0.3);
        ctx.stroke();
        return true;
      },
    });
  }

  out.push(...mangaStamp(x + 34, y - 28, 'スゥ…', 'REGENERATE', { color: '#10b981', size: 20 }));
  return out;
}

/**
 * S-Rank #01 Blast / Hero HQ Hexagonal Aegis Shield Barrier Burst:
 * Expands a crisp 6-sided geometric hard-light hexagonal barrier wave + 6 orbiting
 * emerald/gold Aegis energy facets + concentric precision ring + katakana stamp.
 */
export function paymentVerifiedBurst(x: number, y: number): Particle[] {
  const out: Particle[] = [];

  // 1. Expanding 6-sided hexagonal hard-light Aegis barrier shockwave
  [
    { r0: 36, r1: 126, dur: 0.46, color: '#10b981', lw: 4, delay: 0, rot0: 0 },
    { r0: 28, r1: 96, dur: 0.38, color: '#facc15', lw: 2.6, delay: 0.05, rot0: Math.PI / 6 },
  ].forEach((cfg) => {
    let elapsed = -cfg.delay;
    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        if (elapsed < 0) return true;
        const t = elapsed / cfg.dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const r = cfg.r0 + (cfg.r1 - cfg.r0) * ease;

        ctx.globalAlpha = 1 - Math.pow(t, 1.35);
        ctx.translate(x, y);
        ctx.rotate(cfg.rot0 + t * 0.22);
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = Math.max(1, cfg.lw * (1 - t * 0.65));
        ctx.lineJoin = 'round';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        return true;
      },
    });
  });

  // 2. 6 hexagonal mini Aegis barrier facets projecting radially from the shield vertices
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
    const startR = 42;
    const travel = 56 + (i % 2) * 18;
    const sz = 6.5;
    const fill = i % 2 === 0 ? '#10b981' : '#facc15';
    const dur = 0.44;
    let elapsed = 0;

    out.push({
      draw(ctx, dt) {
        elapsed += dt;
        const t = elapsed / dur;
        if (t >= 1) return false;
        const ease = 1 - Math.pow(1 - t, 3);
        const px = x + Math.cos(angle) * (startR + travel * ease);
        const py = y + Math.sin(angle) * (startR + travel * ease);
        const s = sz * (1 - t * 0.45);

        ctx.globalAlpha = 1 - Math.pow(t, 1.4);
        ctx.translate(px, py);
        ctx.rotate(angle + Math.PI / 2);
        ctx.fillStyle = fill;
        ctx.strokeStyle = '#141416';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.85, -s * 0.3);
        ctx.lineTo(s * 0.6, s * 0.9);
        ctx.lineTo(-s * 0.6, s * 0.9);
        ctx.lineTo(-s * 0.85, -s * 0.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        return true;
      },
    });
  }

  out.push(...mangaStamp(x + 92, y - 42, '防御完了!', 'AEGIS SEALED', { color: '#10b981', size: 20 }));
  return out;
}
