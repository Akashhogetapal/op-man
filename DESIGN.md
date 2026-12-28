# OP-MAN — Design System & Visual Contract (`v0.3.0`)

## 1. Visual Mood & Anchor
- **Anchor:** A physical **Yusuke Murata (*One Punch Man*) shonen manga manuscript sheet** — crisp white bristol paper, razor-sharp matte black ink borders, halftone corner screentones, die-cut vinyl hero stickers, and 60 FPS key-animation (*sakuga*) impact physics breaking past component frames.
- **Anti-Slop Discipline:** Zero generic SaaS gradients, zero purple-blue glow cards, zero cookie-cutter 3-icon marketing grids. Every control embodies a distinct *One Punch Man* character or battle mechanic with clear idle cues, tactile hover previews, and unmistakable active states.

## 2. Color System (`oklch()` + Print-Ink 60 / 30 / 10)
- **60% Ground (Manga Paper):**
  - `--bg`: `#ffffff` (`oklch(1 0 0)`) — pure bristol manuscript white
  - `--surface-subtle`: `#fafafa` (`oklch(0.985 0 0)`) — recessed pill & chip wells
- **30% Structure & Ink:**
  - `--ink`: `#141416` (`oklch(0.19 0.01 285)`) — 2.5px–3px panel borders, hard offset comic shadows, primary typography (17.9:1 contrast on white)
  - `--muted-ink`: `#52525b` (`oklch(0.44 0.015 285)`) — secondary technical labels & metadata (>= 7.1:1 WCAG AAA contrast on `#f4f4f5` and `#ffffff`)
- **10% High-Impact Accents:**
  - `--hero-crimson`: `#c92a2a` (`oklch(0.54 0.2 27)`) — Saitama glove & Serious state badge
  - `--hero-yellow`: `#facc15` (`oklch(0.86 0.17 92)`) — hero suit highlight, verb tags, electric flash cores
  - `--esper-emerald`: `#10b981` (`oklch(0.7 0.15 162)`) — Tatsumaki psychic telekinesis & copy confirmation
  - `--cyborg-amber`: `#f97316` (`oklch(0.7 0.19 48)`) — Genos incineration thermal vents

## 3. Typography & Weight Scale
- **Display / Manga Onomatopoeia & Badges:** `Archivo Black` (`400` heavy black), tight tracking (`-0.02em` headings, `+0.06em` uppercase stamps), skewed `-8deg` to `-10deg` for kinetic momentum.
- **UI Body & Action Cues:** `Plus Jakarta Sans` (`500`, `600`, `700`), `13px–15px`, clean high-legibility sans for instant instruction scanning.
- **Technical Readouts & Code Chips:** `IBM Plex Mono` (`400`, `600`) with `font-variant-numeric: tabular-nums` so live counters (`HITS`, `BPM`, `%`, `REPS`) never jitter horizontally.

## 4. Flush Manga Grid Architecture
- **Desktop (`> 960px`):** 3-column grid (`repeat(3, minmax(0, 1fr))`, `grid-auto-flow: dense`) where every chapter view (`ALL 20`, `INPUTS 6`, `ACTIONS 5`, `FEEDBACK 4`, `PANELS 5`) sums to an exact multiple of 3 column-units — zero orphan gaps.
- **Tablet (`641px – 960px`):** 2-column fluid grid (`repeat(2, minmax(0, 1fr))`).
- **Mobile (`<= 640px`):** 1-column zero-overflow stack (`minmax(0, 1fr)`), `44px+` touch targets on every interactive control, generous upward stage room for radial fans and tooltips.

## 5. Signature Interactions
1. **Shared Viewport Canvas 2D (`src/core/fx.ts`):** Shockwaves, debris, thermal jets, psychic boulders, and die-cut Japanese katakana impact stamps (`ドォン!`, `ズバァ!`, `メラァ!`, `ゴゴゴ`, `バキッ!`) escape Shadow DOM bounds cleanly.
2. **Magnetic Lightning Tether + Context-Morphing Kinetic Cursor:** Desktop cursor morphs per character weapon (hero fist, spinning shuriken, grabbing glove, katana, tactical crosshair) while snapping crimson-yellow lightning arcs to nearby controls.
