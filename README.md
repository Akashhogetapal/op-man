# OP-MAN

**Zero-dependency manga impact VFX web components** — built with TypeScript, Shadow DOM Custom Elements, HTML5 Canvas 2D, and procedural Web Audio API.

[![npm](https://img.shields.io/npm/v/@akashhogetapal/op-man?style=flat-square&color=c92a2a)](https://www.npmjs.com/package/@akashhogetapal/op-man)
[![CI](https://github.com/Akashhogetapal/op-man/actions/workflows/ci.yml/badge.svg)](https://github.com/Akashhogetapal/op-man/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-141416?style=flat-square)](./package.json)
[![Bundle Size](https://img.shields.io/badge/gzipped-~55%20kB-c92a2a?style=flat-square)](https://www.npmjs.com/package/@akashhogetapal/op-man)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-facc15?style=flat-square&logoColor=141416)](./tsconfig.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-16a34a?style=flat-square)](./LICENSE)

### [🔴 Live Demo → onepman.vercel.app](https://onepman.vercel.app/)

| Showcase Gallery | Serious Mode (`SERIOUS`) | 13/13 S-Class Finale |
| :---: | :---: | :---: |
| ![OP-MAN Hero Showcase](./docs/hero.png) | ![OP-MAN Serious Mode](./docs/serious-mode.png) | ![OP-MAN 13/13 S-Class Finale](./docs/finale.png) |

---

## Why OP-MAN?

Most UI component libraries look and feel identical. **OP-MAN** brings tactile, anime key-animation (*sakuga*) craft to everyday web controls — without bloating your bundle or locking you into a framework.

- **Zero runtime dependencies** — pure TypeScript compiled to standard Web Components.
- **Works everywhere** — drop straight into plain HTML, React, Next.js, Vue, Svelte, or Astro.
- **One shared foreground `<canvas>`** — shockwaves, cracks, afterimages, smoke puffs, and psychic vortices escape component boundaries smoothly at 60 FPS.
- **Procedural Web Audio SFX** — synthesized punch thuds, mechanical ticks, and cartoon smoke puffs with zero external audio files (toggleable & persisted via `localStorage`).
- **Accessible by default** — keyboard navigation, ARIA roles, `inert` modal focus trapping, 44px+ mobile touch targets, and full `prefers-reduced-motion` support.

---

## Install

```bash
npm i @akashhogetapal/op-man
```

```ts
import '@akashhogetapal/op-man';                   // registers all 13 controls
import '@akashhogetapal/op-man/controls/1toggle';  // or import a single control
```

> **SSR note (Next.js / Nuxt / Astro):** Controls self-register via `customElements.define` at import time. In SSR frameworks, import them client-side only (inside a `'use client'` component, `useEffect`, or `onMounted`).

---

## Components (13 Controls)

Every component lives as a single self-contained file inside `src/controls/`:

| # | Control | Tag | File | Signature Interaction & VFX |
|---|---------|-----|------|-----------------------------|
| 01 | **Fist Punch Toggle** | `<op-toggle>` | [`1toggle.ts`](./src/controls/1toggle.ts) | Red hero glove winds up on hover, punches across, etches right-wall comic cracks & shockwave; smoke puffs on OFF. |
| 02 | **Slash-Save Button** | `<op-button>` | [`2button.ts`](./src/controls/2button.ts) | `SAVE` button micro-shears on hover; clicking rips it open diagonally with an ink/yellow blade slash to reveal `✓ SAVED` inside. |
| 03 | **Impact Checkbox** | `<op-checkbox>` | [`3checkbox.ts`](./src/controls/3checkbox.ts) | Coils on hover; checking slams into lacquer crimson while an oversized brush checkmark breaks past the top-right border. |
| 04 | **Sonic Dash Tabs** | `<op-tabs>` | [`4tabs.ts`](./src/controls/4tabs.ts) | Full-width 5-header flagship tabs with high-arc punch-in entrance + Sky-Drop Meteor Slam finale, supersonic afterimage dash, and domino knockback. |
| 05 | **Elastic Power Slider** | `<op-dial>` | [`5slider.ts`](./src/controls/5slider.ts) | Real bowstring bend & damped spring twang, guitar-string hover pluck, floating cloud readout bubble, trailing afterimage ghosts & speed streaks. |
| 06 | **Saitama Flick Delete** | `<op-hold>` | [`6hold.ts`](./src/controls/6hold.ts) | Red-gloved finger coils back while holding; at `100%` automatically flicks the card spinning off-screen leaving a dust trail & `✓ DELETED`. |
| 07 | **Impact Input** | `<op-input>` | [`7input.ts`](./src/controls/7input.ts) | Low-impact focus ring, keystroke kick with rising ticks & sparks; Send launches a red hero fist pushing `✓ SENT` across, then reverses back left. |
| 08 | **Manga Toasts (×3)** | `<op-toast>` | [`8toast.ts`](./src/controls/8toast.ts) | 3 slanted animated tiles (`SUCCESS` Sonic Dash `OK.` card, `PROCESS` slanted 5-block HUD scanner, `DELETE` 3D fist-punched banner + live `UNDO`), all swipe-to-flick dismissable. |
| 09 | **Slash Copy** | `<op-copy>` | [`9copy.ts`](./src/controls/9copy.ts) | Copy sheets peel apart on hover; clicking copies to clipboard with an Atomic Slash, katana-cut emerald `OK. COPIED!` wipe, and a 720° rolling black shuriken. |
| 10 | **Boros Meteoric Burst** | `<op-progress>` | [`10progress.ts`](./src/controls/10progress.ts) | Shatters Boros's limiter armor into a Meteoric Burst plasma beam, culminating in Saitama's Serious Punch V-split across the Collapsing Star Roaring Cannon. |
| 11 | **Cosmic Singularity Rating** | `<op-rating>` | [`11rating.ts`](./src/controls/11rating.ts) | Cosmic Fear Garou singularity orb with 5 orbiting star nodes (`WOLF` → `GOD`), gravity-well pull, and live threat-level readout. |
| 12 | **King Engine Badge** | `<op-king>` | [`12king.ts`](./src/controls/12king.ts) | Hover to rev King's heartbeat (`72` → `180+ BPM`) with procedural bass thumps & ECG monitor; click to lock `210 BPM` Overdrive. |
| 13 | **Katana Fan Select** | `<op-select>` | [`13select.ts`](./src/controls/13select.ts) | Atomic Samurai katana-sheath selector that unsheathes 4 fanned hero-rank blades (`S/A/B/C-CLASS`) in a radial arc and slices back shut on pick. |

## Interactive Playground Features

- **Global HITS / COMBO HUD & 13/13 Finale** — tracks live combo streaks, stamps cleared cards (`✓ #01`), and unlocks an **S-CLASS HERO** shareable stamp card + `COPY RESULT` button at `13/13`.
- **Context-Aware Kinetic Cursor** — switches between hero fist, spinning shuriken (`#09`), grabbing glove (`#05`/`#06`), katana (`#13`), and native I-beam (`#07`) on fine-pointer desktops.
- **Shortcuts & Secret Easter Eggs** — press `?` for the shortcut cheat sheet, `1–9` to jump, `R` to replay, `🎲 RANDOM` for an instant spotlight tour, tap `OP-MAN` 3× (or type `ONE`) for `"OK."`, hold `OP-MAN` 1.5s for `"ONE PUNCH!"`, or type `SERIOUS` for 4-second red/black Serious Mode.

---

## Quick Start (Local Development)

```bash
git clone https://github.com/Akashhogetapal/op-man.git
cd op-man
npm install
npm run dev
```

Build, library bundle, and end-to-end tests:

```bash
npm run build       # Production showcase app -> dist/
npm run build:lib   # Tree-shakeable ESM library + .d.ts -> dist-lib/
npm run test:e2e    # Playwright + Axe-core accessibility & smoke suite
```

---

## Usage

```html
<op-toggle></op-toggle>
<op-button saved-label="SAVED">SAVE</op-button>
<op-checkbox>LIMITER OFF</op-checkbox>
<op-tabs tabs="NORMAL,SERIOUS,SONIC,BURST,MAX"></op-tabs>
<op-dial value="40"></op-dial>
<op-hold label="HOLD TO DELETE" broken-label="DELETED"></op-hold>
<op-input placeholder="Type & hit Enter..."></op-input>
<op-toast></op-toast>
<op-copy value="npm i @akashhogetapal/op-man"></op-copy>
<op-progress></op-progress>
<op-rating value="3"></op-rating>
<op-king></op-king>
<op-select options="S-CLASS,A-CLASS,B-CLASS,C-CLASS"></op-select>
```

### Listening to Events

```ts
document.querySelector('op-toggle')?.addEventListener('change', (e) => {
  console.log((e as CustomEvent<{ checked: boolean }>).detail.checked);
});

document.querySelector('op-input')?.addEventListener('op-submit', (e) => {
  console.log((e as CustomEvent<{ value: string }>).detail.value);
});
```

### Controlling Global SFX

```ts
import { fx } from '@akashhogetapal/op-man';

fx.muted = true; // Silence all procedural Web Audio effects
```

---

## Project Structure

```text
op-man/
├── index.html               # Interactive 13-control manga playground
├── docs/                    # README screenshots (hero, serious-mode, finale)
├── public/
│   └── og-image.png         # 1200×630 OpenGraph / Twitter social preview card
├── tests/
│   └── smoke.spec.ts        # Playwright + Axe-core E2E test suite
├── src/
│   ├── index.ts             # Tree-shakeable library barrel export
│   ├── main.ts              # Gallery wiring, combo HUD, easter eggs, shortcuts & SFX persistence
│   ├── style.css            # Pure-white manga theme, Serious Mode & responsive grid
│   ├── core/
│   │   └── fx.ts            # Shared foreground Canvas 2D engine, VFX primitives & Web Audio synth
│   └── controls/
│       ├── 1toggle.ts       # <op-toggle>
│       ├── 2button.ts       # <op-button>
│       ├── 3checkbox.ts     # <op-checkbox>
│       ├── 4tabs.ts         # <op-tabs>
│       ├── 5slider.ts       # <op-dial>
│       ├── 6hold.ts         # <op-hold>
│       ├── 7input.ts        # <op-input>
│       ├── 8toast.ts        # <op-toast>
│       ├── 9copy.ts         # <op-copy>
│       ├── 10progress.ts    # <op-progress>
│       ├── 11rating.ts      # <op-rating>
│       ├── 12king.ts        # <op-king>
│       └── 13select.ts      # <op-select>
├── vite.lib.config.ts
├── tsconfig.build.json
├── playwright.config.ts
├── CHANGELOG.md
└── LICENSE
```

---

## Deploy to Vercel

OP-MAN is a pure static Vite frontend (zero backend, zero environment variables):

1. Push this repository to GitHub.
2. Import **`Akashhogetapal/op-man`** on [vercel.com](https://vercel.com).
3. Vercel auto-detects **Vite** (`npm run build` → `dist/`) — click **Deploy**.

### Optional: Vercel Web Analytics

1. In the Vercel dashboard, open the project → **Analytics** → **Enable**.
2. Add this tag inside `<head>` in `index.html`:

```html
<meta name="vercel-analytics" content="1" />
```

The loader in `src/main.ts` only requests `/_vercel/insights/script.js` when this tag is present, so the page never logs a 404 when analytics is off.

## License

MIT © 2026 [H Akash](https://github.com/Akashhogetapal)
