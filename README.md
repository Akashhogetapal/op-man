# OP-MAN

**Zero-dependency manga impact VFX web components** — 21 interactive custom elements built with TypeScript, Shadow DOM, HTML5 Canvas 2D, and procedural Web Audio API.

[![npm](https://img.shields.io/npm/v/@akashhogetapal/op-man?style=flat-square&color=c92a2a)](https://www.npmjs.com/package/@akashhogetapal/op-man)
[![CI](https://github.com/Akashhogetapal/op-man/actions/workflows/ci.yml/badge.svg)](https://github.com/Akashhogetapal/op-man/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-141416?style=flat-square)](./package.json)
[![Controls](https://img.shields.io/badge/controls-21%20S--Class-facc15?style=flat-square&logoColor=141416)](https://onepman.vercel.app/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-facc15?style=flat-square&logoColor=141416)](./tsconfig.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-16a34a?style=flat-square)](./LICENSE)

### [🔴 Live Demo → onepman.vercel.app](https://onepman.vercel.app/)

| Showcase Gallery | Serious Mode (`SERIOUS`) | S-Class Finale |
| :---: | :---: | :---: |
| ![OP-MAN Hero Showcase](./docs/hero.png) | ![OP-MAN Serious Mode](./docs/serious-mode.png) | ![OP-MAN S-Class Finale](./docs/finale.png) |

---

## Why OP-MAN?

Most UI component libraries look and feel identical. **OP-MAN** brings tactile, anime key-animation (*sakuga*) craft and authentic Yusuke Murata manga physics to 21 everyday web controls — without bloating your bundle or locking you into a framework.

- **Zero runtime dependencies** — pure TypeScript compiled to standard Web Components.
- **Works everywhere** — drop straight into plain HTML, React, Next.js, Vue, Svelte, or Astro.
- **One shared foreground `<canvas>` + Katakana Stamps** — shockwaves, plasma jets, psychic vortices, surgical stitches, and die-cut Japanese manga onomatopoeia (`ドォン!`, `ズバァ!`, `メラァ!`, `ゴゴゴ!`) escape component boundaries smoothly at 60 FPS.
- **Procedural Web Audio SFX** — synthesized punch thuds, incineration jets, esper shimmers, mecha lock-ons, and katana slices with zero external audio files (toggleable & persisted via `localStorage`).
- **AI-Agent Ready** — every playground card includes one-click **`Copy`** (TS snippet) and **`AI`** (ready-to-paste Cursor / Claude Code / Antigravity prompt) buttons plus `/llms.txt`.
- **Accessible by default** — keyboard navigation, ARIA roles, `inert` modal focus trapping, 44px+ mobile touch targets, 0 axe-core violations, and full `prefers-reduced-motion` support.

---

## Install

```bash
npm i @akashhogetapal/op-man
```

```ts
import '@akashhogetapal/op-man';                   // registers all 21 controls
import '@akashhogetapal/op-man/controls/1toggle';  // or import a single control
```

> **SSR note (Next.js / Nuxt / Astro):** Controls self-register via `customElements.define` at import time. In SSR frameworks, import them client-side only (inside a `'use client'` component, `useEffect`, or `onMounted`).

---

## Components (21 S-Class Controls)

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
| 14 | **Genos Incineration Accordion** | `<op-accordion>` | [`14accordion.ts`](./src/controls/14accordion.ts) | 3 armored cyborg vents that unlatch with amber-crimson thermal plasma seam blasts (`メラァ!`) and hydraulic spec expansion. |
| 15 | **Limiter Break Stepper** | `<op-stepper>` | [`15stepper.ts`](./src/controls/15stepper.ts) | Saitama `100 REPS` training stepper that fractures the panel progressively and shatters the human limiter at `100` (`バキッ!`). |
| 16 | **Drive Knight Matrix** | `<op-radio>` | [`16radio.ts`](./src/controls/16radio.ts) | Black Box Shogi tactical transformation radio matrix (`SILVER`, `GOLD`, `CHARIOT`, `BISHOP`) with folding SVG mech core & laser reticle lock. |
| 17 | **Tornado Esper Dropzone** | `<op-dropzone>` | [`17dropzone.ts`](./src/controls/17dropzone.ts) | Tatsumaki telekinetic file dropzone with levitating boulders, drag-and-drop, and 1-click `✦ CRUSH METEOR` emerald gravity implosion. |
| 18 | **Exploding Shuriken Tags** | `<op-tags>` | [`18tags.ts`](./src/controls/18tags.ts) | Speed-o'-Sound Sonic bounty chips that detonate via spinning ninja shuriken into smoke puffs & paper scraps (`+ Throw` spawner). |
| 19 | **Disaster Level GOD Alert** | `<op-alert>` | [`19alert.ts`](./src/controls/19alert.ts) | Hero HQ emergency siren switch that slices a diagonal anime eye-catch broadcast banner across the viewport (`ドォン!`). |
| 20 | **Zombieman Immortal Avatar** | `<op-avatar>` | [`20avatar.ts`](./src/controls/20avatar.ts) | S-Class Rank #08 hero portrait card that bisects diagonally (`HP 0%`) and visibly cross-stitches back together (`HP 100% IMMORTAL`). |
| 21 | **Bofoi Biometric Vault Box** | `<op-payment>` | [`21payment.ts`](./src/controls/21payment.ts) | Square hardware vault box with a `118px` obsidian Touch-ID medallion that lights concentric ridges wave-by-wave, clacks 4 deadbolts, and 3D coin-flips into a minted emerald `VERIFIED` seal. |

## Interactive Playground Features

- **Manga Chapter Filter Bar, Instant `/` Search & Real-World `?` Tooltips** — filter across `ALL (21)`, `INPUTS (6)`, `ACTIONS (6)`, `FEEDBACK (4)`, and `PANELS (5)` with zero grid gaps, search by component or real-world use case (`/`), hover `?` on any card to see where to use it on normal websites, or toggle live Japanese katakana stamps (`KANJI FX: ON/OFF`).
- **One-Click TS & AI Agent Prompts** — grab either clean ESM usage code (`Copy`) or a tailored AI coding assistant prompt (`AI`) from any card footer.
- **Global HITS / COMBO HUD & 21/21 Finale** — tracks live combo streaks, stamps cleared cards (`✓ #01`), and unlocks an **S-CLASS HERO** shareable stamp card + `COPY RESULT` button at `21/21`.
- **Context-Aware Kinetic Cursor** — switches between hero fist, spinning shuriken (`#09`/`#18`), grabbing glove (`#05`/`#06`/`#17`), katana (`#13`/`#20`), and native I-beam (`#07`) on fine-pointer desktops.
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
<op-accordion open-index="0"></op-accordion>
<op-stepper value="70" step="10" max="100"></op-stepper>
<op-radio value="GOLD"></op-radio>
<op-dropzone></op-dropzone>
<op-tags tags="S-BOUNTY,SHADOW,KUNAI"></op-tags>
<op-alert></op-alert>
<op-avatar></op-avatar>
<op-payment></op-payment>
```

### Controlling Global SFX & Katakana Stamps

```ts
import { fx } from '@akashhogetapal/op-man';

fx.muted = true;          // Silence all procedural Web Audio effects
fx.stampsEnabled = false; // Hide floating Japanese katakana impact stamps
```

---

## License

MIT © 2026 [H Akash](https://github.com/Akashhogetapal)
