# Changelog

All notable changes to **OP-MAN** are documented here.

## [0.3.0] - 2026-12-28

### Added
- **8 Brand-New Deep-Cut One Punch Man Web Components (`#14`–`#21` — bringing the lineup to 21 S-Class Controls)**:
  - `#14` `<op-accordion>` (`14accordion.ts`) — **Genos Incineration Accordion**: titanium cyborg vents unlatch with amber-crimson thermal plasma seam blasts (`メラァ! INCINERATE`).
  - `#15` `<op-stepper>` (`15stepper.ts`) — **Limiter Break Stepper**: Saitama's 100-rep training gauge that fractures progressively and shatters the frame at `100` (`バキッ! LIMITER OFF`).
  - `#16` `<op-radio>` (`16radio.ts`) — **Drive Knight Matrix**: Black Box Shogi tactical transformation selector (`SILVER`, `GOLD`, `CHARIOT`, `BISHOP`) with live SVG mech core folding & laser lock-on (`ギィン! TACTICAL`).
  - `#17` `<op-dropzone>` (`17dropzone.ts`) — **Tornado Esper Dropzone**: Tatsumaki telekinetic file containment zone with levitating manga boulders, drag-and-drop, and 1-click `✦ CRUSH METEOR` gravity implosion (`ゴゴゴ! CRUSHED`).
  - `#18` `<op-tags>` (`18tags.ts`) — **Exploding Shuriken Tags**: Speed-o'-Sound Sonic ninja bounty chips that detonate in comic smoke & paper scraps (`シュッ! DETONATE`) + `+ Throw` spawner.
  - `#19` `<op-alert>` (`19alert.ts`) — **Disaster Level GOD Alert**: Hero HQ emergency siren button launching a diagonal viewport anime eye-catch cut-in banner (`ドォン! EMERGENCY`).
  - `#20` `<op-avatar>` (`20avatar.ts`) — **Zombieman Immortal Avatar**: S-Class Rank #08 hero portrait that bisects diagonally (`ズバァ! FATAL`, `HP 0%`) and cross-stitches back together (`スゥ… REGENERATE`, `HP 100%`).
  - `#21` `<op-payment>` (`21payment.ts`) — **Biometric Verify Capsule**: Apple-caliber Dynamic Capsule & `96×96` optical biometric ring that morphs into an obsidian scan chamber, rotates a 3D wireframe sphere with 36 precision radial ticks, and blooms a self-drawing emerald medallion + oversized `VERIFIED` display lockup.
- **Real-World Website `?` Use-Case Tooltips & Instant `/` Search**:
  - Top-right `?` badge on every card revealing plain-English everyday website use cases on hover, tap, or keyboard focus.
  - Instant `/` search bar filtering across control titles, `<op-*>` tags, and real-world use cases alongside flush category tabs (`ALL 21`, `INPUTS 6`, `ACTIONS 6`, `FEEDBACK 4`, `PANELS 5`).
- **Procedural Japanese Manga Katakana SFX Engine (`mangaStamp` + `KANJI FX` Toggle)**:
  - Die-cut comic lettering (`ドォン!`, `ズバァ!`, `メラァ!`, `ゴゴゴ!`, `バキッ!`, `シュッ!`, `ギィン!`, `スゥ…`) rendered at 60 FPS on the shared Canvas 2D across all 20 controls, toggleable & persisted via `localStorage`.
  - 4 new procedural Web Audio synthesizers (`playIncinerate`, `playPsychic`, `playMechaLock`, `playSlash`).
- **Manga Chapter Category Filter Bar & One-Click AI Agent Prompts**:
  - Instant category filter tabs (`ALL 20`, `INPUTS 6`, `ACTIONS 5`, `FEEDBACK 4`, `PANELS 5`) engineered with dense 3-column grid math so every view stays 100% flush with zero orphan gaps.
  - Dual `Copy` (TS snippet) + `AI` (ready-to-paste Cursor / Claude / Antigravity prompt) micro-actions in every card footer.
  - Upgraded `20/20` **S-CLASS HERO** finale run & context-morphing cursor mappings for `<op-tags>`, `<op-dropzone>`, and `<op-avatar>`.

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
