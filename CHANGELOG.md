# Changelog

All notable changes to **OP-MAN** are documented here.

## [0.2.0] - 2026-12-27

### Added
- **13 Manga Impact VFX Web Components** (`<op-toggle>` through `<op-select>`), including the full-width 5-header `#04 Sonic Dash Tabs` with punch-in entrance & Sky-Drop Meteor Slam finale, `#10 Boros Meteoric Burst` V-Split clash, `#11 Cosmic Singularity Rating`, `#12 King Engine Badge`, and `#13 Katana Fan Select`.
- **Interactive Playground Systems**:
  - Global `HITS` / `COMBO` HUD + `0/13` progress tracker.
  - Per-card `✓ #NN` cleared badges and a `13/13` **ONE PUNCH!** finale modal with collectible **S-CLASS HERO** share card & one-click `COPY RESULT`.
  - Header `🎲 RANDOM` quick-tour button with bright spotlight & auto-play.
  - Context-aware 60 FPS kinetic cursor (hero fist, spinning shuriken, grabbing glove, katana, and native I-beam).
  - Secret Easter Eggs: tap `OP-MAN` 3× or type `ONE` (`"OK."` modal), hold `OP-MAN` 1.5s (`"ONE PUNCH!"` impact frame), type `SERIOUS` (4s red/black Serious Mode), press `?` (Shortcuts Cheat Sheet), plus 15s idle Saitama glove nudge.
- **Publishable npm Library Build**: tree-shakeable ESM output (`dist-lib/`), TypeScript declarations, and per-control subpath exports (`op-man/controls/*`).
- **Automated Quality Gate**: Playwright + Axe-core E2E suite (`npm run test:e2e`) and GitHub Actions CI workflow.
- **Accessibility & Mobile Polish**: 0 axe-core violations, `inert` modal focus trapping + `Escape` focus restore, `44px+` touch targets, `prefers-reduced-motion` CSS + JS support, 0px horizontal overflow down to `320px`, and `1200×630` OpenGraph/Twitter social card.
