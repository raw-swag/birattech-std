# Development Roadmap

Status: Phase 0 complete. Phase 1.0 is next. Authoritative status lives in `PHASE_REGISTRY.md`; this file explains the sequencing and risks.

## Sequencing logic

1. **Foundation first (Phase 1):** secure Electron shell, design system, logging, SQLite, project persistence — everything else depends on these.
2. **Data the AI needs (Phase 2):** brand and assets before any AI generation, so AI output is grounded and media pipelines (job runner, FFprobe, protocol) exist for the editor.
3. **AI planning (Phase 3):** strategist -> scripts -> storyboard -> `ProjectSeed`, built against a provider abstraction and a fake provider so it is testable without models.
4. **Editor (Phase 4):** pure timeline engine first, then preview, then UI interactions. The renderer is NOT built until the editor model is stable, but Phase 4.5/4.6 already verify transition and text-layout feasibility with FFmpeg spikes to avoid designing features the renderer cannot reproduce.
5. **Creative tools (Phase 5)** and **Rendering (Phase 6)**: capabilities from the 6.0 spikes can prune what Phase 5 exposed; the capability registry keeps the UI honest.
6. **Instagram (Phase 7)** begins with a verification phase (7.0). Phase 8 (approval/scheduling) builds on the publisher.
7. **Analytics and growth (Phase 9)** needs published data; built against mocks and synthetic fixtures with clear labelling.
8. **Guarded automation (Phase 10)** reuses existing services behind approval gates. **Autopilot is opt-in and off by default.**
9. **Production readiness (Phase 11).**

Changes from the master prompt's initial breakdown (all deliberate):
- Added a dedicated Phase 0.0 file and a `docs/phases/` file for every unit (81 total).
- Minimal `assets` table is introduced in 2.1 (logo/fonts) and extended in 2.2–2.4 (recorded decision).
- Phase 3.5 produces a `ProjectSeed` bridge so scripts become editable projects in 4.2.
- Phase 6.0 is explicitly a spike phase (text/animation/transition feasibility) because preview/render parity is the largest technical risk.
- Phase 7.0 is verification/documentation only; 7.3 is reshaped depending on what Meta currently requires.
- Phase 11 ordering: 11.1 performance -> 11.2 large files / 11.3 memory; 11.4/11.5 can run after 11.0.

## Phase list (dependencies in PHASE_REGISTRY.md)

### Phase 0 — Reconnaissance and architecture

- **0.0** — Repository reconnaissance and complete architecture (docs only). *Goal:* Inspect the workspace, finalize architecture, database design, roadmap, and write every phase prompt. No application code.

### Phase 1 — Application foundation

- **1.0** — Project initialization and architecture setup. *Goal:* Create the repository skeleton: Electron + Vite + React + TypeScript (strict) + Tailwind toolchain that builds, lints, typechecks and tests, with enforced folder/import boundaries.
- **1.1** — Electron main, preload and renderer architecture (secure IPC). *Goal:* Implement the hardened Electron process model and a typed, Zod-validated IPC layer that every later feature uses.
- **1.2** — Application navigation and design system. *Goal:* Build the app shell and the reusable design-system primitives implementing the navy/white/icy-blue/cyan light theme.
- **1.3** — Global state, configuration and logging. *Goal:* Add the structured logger, resolved paths/config service, Zustand store conventions, and global error handling.
- **1.4** — SQLite setup and migrations. *Goal:* Introduce SQLite with Drizzle, migration runner with automatic backups, repository pattern, and the first tables (settings, secrets, activity log, jobs skeleton).
- **1.5** — Local project persistence and recovery. *Goal:* Implement project records, versioned project.json files, atomic saves, rolling snapshots, crash-safe recovery and project list UI (no editor yet).
- **1.6** — Application settings and initial onboarding. *Goal:* Provide the persistent settings system and first-run onboarding (workspace folder, timezone, tool detection) and the dashboard shell showing only real data.

### Phase 2 — Brand and asset management

- **2.0** — Biratech workspace and Brand Studio. *Goal:* Implement Brand Studio (Module 2): the Biratech brand profile, services, audience, personas, pillars, CTA preferences, approved facts and prohibitions.
- **2.1** — Brand configuration and design tokens. *Goal:* Add logo, colors and typography to the brand and expose them as brand design tokens usable by templates, subtitles and the editor.
- **2.2** — Local media storage. *Goal:* Implement the workspace media store: import pipeline, hashing, FFprobe metadata extraction, thumbnails, proxies, safe media protocol and trash.
- **2.3** — Asset Library. *Goal:* Deliver the Asset Library UI (Module 6): browse, import, preview and manage assets with folders.
- **2.4** — Metadata, tagging, search and previews. *Goal:* Add tags, notes, metadata editing, FTS5 search, advanced filters, duplicate review and usage tracking reports; close Phase 2.

### Phase 3 — AI content intelligence

- **3.0** — AI provider abstraction. *Goal:* Define provider interfaces (LLM, STT, TTS, image), provider registry, health checks, model/licence records and the generation-history store.
- **3.1** — Local LLM integration (Ollama / llama.cpp). *Goal:* Implement real local LLM adapters and model management UX.
- **3.2** — Brand-aware content strategist. *Goal:* Build the strategist engine core: prompt templates, brand context injection, fact-grounding guards, versioned prompt store.
- **3.3** — Idea generation and scoring. *Goal:* Deliver the AI Content Strategist UI (Module 3) with accept/edit/reject/regenerate and transparent ranking.
- **3.4** — Script generation (Script Studio). *Goal:* Implement Module 4: structured scene-by-scene scripts with hooks, voiceover, on-screen text, timing, visual directions, sound suggestions, partial regeneration and versioning.
- **3.5** — Storyboard generation. *Goal:* Turn scripts into storyboards: shot list with asset requirements, visual references and a "script to project" bridge that prepares a project timeline skeleton (data only; editor consumes in Phase 4).
- **3.6** — Captions and hashtag generation. *Goal:* Generate Instagram captions, CTA variants and hashtags with brand voice and compliance checks.
- **3.7** — Prompt management and generation history. *Goal:* Give the user visibility and control over prompts and past generations; close Phase 3.

### Phase 4 — Video editor core

- **4.0** — Timeline architecture (pure engine). *Goal:* Implement the framework-independent timeline engine: model, time math, operations with inverses, validation, serialization and migrations.
- **4.1** — Video preview engine. *Goal:* Build the preview compositor and playback clock that renders a project at the current time using proxies.
- **4.2** — Media track and clip model in the UI. *Goal:* Render the timeline UI (tracks, clips, ruler, playhead) bound to the engine; create projects from ProjectSeed or blank; add clips from the library.
- **4.3** — Drag-and-drop editing. *Goal:* Implement direct manipulation: drag clips (move/reorder), drag from library, snapping, and canvas manipulation (move/scale/rotate handles).
- **4.4** — Trim and split. *Goal:* Implement trimming (edge drag, numeric), splitting at playhead, ripple delete, speed change with duration recompute.
- **4.5** — Multi-track editing. *Goal:* Support all required track kinds with correct semantics: main video, additional video, images, text, subtitles, voiceover, music, SFX.
- **4.6** — Text and overlays, properties panel. *Goal:* Implement text overlays, image/graphic overlays, full properties panel (position, scale, rotation, crop, opacity, speed, volume, text formatting) and basic keyframes.
- **4.7** — Audio editing. *Goal:* Implement audio clips (voiceover, music, SFX), waveforms, volume, fades, ducking, mixing and loudness metering.
- **4.8** — Undo, redo and autosave. *Goal:* Wire history, autosave and unsaved-state handling into the editor with robust persistence.
- **4.9** — Project recovery and editor hardening. *Goal:* Complete recovery scenarios and harden the editor; close Phase 4 with a real usability pass.

### Phase 5 — Creative and AI video tools

- **5.0** — Template system. *Goal:* Implement Module 8: editable, brand-aware templates with slots, covering the ten required categories.
- **5.1** — Text animation system. *Goal:* Add reusable text/graphic animation presets expressible in both preview and the render plan.
- **5.2** — Subtitle engine. *Goal:* Implement subtitle model, styles, positioning, word highlighting and manual editing.
- **5.3** — Local speech transcription (whisper.cpp). *Goal:* Integrate whisper.cpp (or compatible) for transcription with word timestamps and automatic subtitle generation.
- **5.4** — Voiceover and TTS integration. *Goal:* Integrate local TTS (Piper or compatible), generate voiceover from scripts, align to timeline and replace voiceovers.
- **5.5** — Optional ComfyUI image-generation integration. *Goal:* Integrate ComfyUI as an optional image/background generator with workflow templates, tracking and attribution.
- **5.6** — Reusable motion graphics; close Phase 5. *Goal:* Provide reusable motion-graphic elements (lower thirds, callouts, progress bars, animated shapes, logo stings) as templates of timeline clips; close Phase 5.

### Phase 6 — Rendering and export

- **6.0** — FFmpeg architecture and feasibility spikes. *Goal:* Establish the FFmpeg foundation: binary management, capability detection, safe process runner, RenderPlan IR, and spikes that settle text/animation/transition strategy.
- **6.1** — Timeline-to-render conversion. *Goal:* Compile validated project JSON into a RenderPlan and then FFmpeg arguments producing correct video+audio for all supported features.
- **6.2** — Rendering worker and queue. *Goal:* Run renders as persistent background jobs with a queue, crash safety and temp management.
- **6.3** — Export profiles. *Goal:* Provide configurable export presets with sensible quality choices and defaults per Module 9.
- **6.4** — Progress and cancellation. *Goal:* Make progress accurate and cancellation instantaneous and clean.
- **6.5** — Technical quality validation. *Goal:* Validate every render with FFprobe and decode checks; implement all Module 9 checks; gate "complete" status.
- **6.6** — Render history, output interface and recovery; close Phase 6. *Goal:* Deliver the render outputs interface: playable, downloadable/exportable results with history, logs and recovery; close Phase 6.

### Phase 7 — Instagram integration

- **7.0** — Meta developer configuration and API verification. *Goal:* Research and record the CURRENT official Instagram publishing/insights requirements and produce setup documentation; implement nothing against unverified assumptions.
- **7.1** — OAuth and account connection. *Goal:* Implement the verified OAuth flow, account connection, disconnect and reconnect.
- **7.2** — Secure token handling and refresh. *Goal:* Manage token lifecycle: expiry tracking, refresh, revocation detection and reconnect prompts.
- **7.3** — Media hosting / upload strategy. *Goal:* Implement whichever upload path 7.0 verified (resumable upload and/or user-configured remote hosting) with explicit configuration, no silent paid services.
- **7.4** — Reel publishing. *Goal:* Publish reels through the verified official flow with idempotency and duplicate protection.
- **7.5** — Publication tracking and error handling. *Goal:* Full publication history, error taxonomy mapping, diagnostics and recovery actions.
- **7.6** — Manual publishing fallback; close Phase 7. *Goal:* Provide complete manual export-and-post workflow for when API/hosting is unavailable; close Phase 7.

### Phase 8 — Scheduling and approval

- **8.0** — Content approval workflow. *Goal:* Implement approval states and review UI for posts (draft -> pending approval -> approved/rejected).
- **8.1** — Version locking. *Goal:* Guarantee that what is approved is exactly what is published via content hashing and locking.
- **8.2** — Calendar interface. *Goal:* Implement the Publishing Calendar UI (Module 12): month/week/day views, drafts, scheduled, failed, published.
- **8.3** — Local scheduler. *Goal:* Implement the in-process scheduler that triggers due posts reliably and recovers after restart.
- **8.4** — Persistent publishing queue. *Goal:* Unify render, upload and publish steps into a persistent pipeline so a scheduled post can prepare ahead (stage upload) and publish at time.
- **8.5** — Retry and failure recovery. *Goal:* Implement retry policy, backoff, manual retry/reschedule and failed-post workflows.
- **8.6** — Notification system; close Phase 8. *Goal:* In-app and OS notifications for key events; close Phase 8.

### Phase 9 — Analytics and growth intelligence

- **9.0** — Instagram Insights integration. *Goal:* Fetch real media and insights data through the verified official API.
- **9.1** — Metric normalization and historical storage. *Goal:* Store time-series snapshots and compute clearly-labelled derived indicators.
- **9.2** — Analytics dashboard. *Goal:* Build analytics UI with reel-level and account-level views.
- **9.3** — Reel comparison. *Goal:* Enable historical comparisons and side-by-side reel comparisons with fair normalization.
- **9.4** — Hook, pillar and publishing-window analysis. *Goal:* Analyze performance by content pillar, hook type, format/template, duration and publishing window using real history.
- **9.5** — Growth recommendations (Growth Advisor). *Goal:* Implement Module 14: evidence-backed recommendations with explicit reasoning.
- **9.6** — Boost Advisor; close Phase 9. *Goal:* Implement Module 15: recommend promotion candidates with experiment design and risk warnings, never spending money.

### Phase 10 — Guarded automation

- **10.0** — Automation rules engine. *Goal:* Implement a small, safe, declarative rules engine for local automations with approval gates by default.
- **10.1** — AI-assisted content calendar. *Goal:* Generate weekly/monthly content plans that respect pillars, cadence and history, landing as drafts for approval.
- **10.2** — Automated draft production. *Goal:* Automatically produce draft projects (script -> storyboard -> template apply -> TTS/subtitles where available) up to an editable project and optional draft render.
- **10.3** — Automated technical validation. *Goal:* Run render+validation automatically on drafts and attach reports; surface only passing items for review.
- **10.4** — Approval-gated publishing. *Goal:* Allow automations to schedule posts only after explicit user approval of the exact content version.
- **10.5** — Optional controlled Autopilot; close Phase 10. *Goal:* Provide opt-in, tightly limited Autopilot for users who deliberately enable it, with strong safeguards and kill switch.

### Phase 11 — Quality, performance and production readiness

- **11.0** — Full regression testing. *Goal:* Establish and run the complete regression suite across all modules and fix defects.
- **11.1** — Editor performance optimization. *Goal:* Profile and optimize the editor with realistic heavy projects.
- **11.2** — Large-file handling. *Goal:* Ensure large media (multi-GB, 4K, long) import, preview and render robustly.
- **11.3** — Memory management. *Goal:* Find and fix leaks; bound memory in long sessions.
- **11.4** — Recovery and backup testing. *Goal:* Prove recovery: crash during edit/render/publish/migration, DB corruption, restore from backup.
- **11.5** — Security review. *Goal:* Systematic review against ARCHITECTURE §12 and OWASP-style checks for Electron.
- **11.6** — Windows packaging. *Goal:* Produce a reliable Windows build with correct native modules, FFmpeg handling and resources.
- **11.7** — Installer and application distribution. *Goal:* Finalize install/upgrade/uninstall behavior and personal distribution process.
- **11.8** — Final documentation and project closeout. *Goal:* Complete user and developer documentation and verify docs against the real product.

## Risk register

| # | Risk | Impact | Likelihood | Mitigation / where addressed |
|---|---|---|---|---|
| R1 | Preview vs FFmpeg render mismatch (text wrap, fonts, easing, transitions) | High | High | Shared text-layout function, parity spikes (4.6, 6.0), capability registry hides unsupported features, parity harness (6.1), documented fidelity gaps |
| R2 | FFmpeg complex animated text/graphics limits | High | Medium | ASS-first strategy, PNG-overlay fallback, spikes in 5.1/5.6/6.0 before exposing presets |
| R3 | Meta publishing constraints: public `video_url`, app review/access levels, token rules, redirect rules, rate limits | High | High | Phase 7.0 verification-first; MediaHostProvider; manual fallback (7.6) guarantees usability without Meta |
| R4 | Meta API drift after this plan was written | Medium | Medium | Notes with dates/sources; re-verify at start of 7.x and 9.0; error mapper table-driven |
| R5 | Native module (better-sqlite3) rebuild/packaging on Windows | Medium | Medium | Spike in 1.4, packaging check in 11.6, fallback to node:sqlite |
| R6 | Local LLM output unreliable / not valid JSON; hallucinated brand facts | High | High | Zod-validated structured output + repair loop, grounding guard, approved-facts-only context, human accept/reject |
| R7 | Model/voice/font licensing for commercial use | Medium | Medium | Licence fields per model/voice/font; warnings; no weights bundled |
| R8 | Editor performance with 4K/long media/many clips | High | Medium | Proxies, virtualization, benchmarks 11.1, soak tests 11.3 |
| R9 | Scheduled publishing only works while PC/app runs | Medium | Certain | Clear UI banner, missed-post policy (never silent late publish), sleep/resume handling, optional launch-at-login |
| R10 | Duplicate or wrong-content publication | High | Low | Idempotency keys, remote verification before retry, version hash lock, state machine fault-injection tests |
| R11 | Secret leakage (tokens in logs/renderer) | High | Low | safeStorage, main-only tokens, redaction, mandatory leak tests (7.2, 11.5) |
| R12 | Windows-specific path/escape/process-tree bugs while developed in a non-Windows environment | Medium | High | Pure-function escape tests with Windows paths, cross-platform kill logic, final verification on real Windows in 11.6; unverified items flagged honestly |
| R13 | Scope growth from 15 modules | Medium | High | One phase at a time; completion reports; no placeholders passing as features |
| R14 | Dependency/licence problems (e.g. GPL FFmpeg builds when bundling) | Medium | Medium | Rule 5 checks, user-supplied FFmpeg default, decision before bundling (11.6) |
| R15 | Free-tier environment limits (no GPU / no Ollama here) | Medium | Medium | Mock providers for tests; live tests reported only when actually run |

## Environment facts observed in Phase 0 (this build environment)

- Workspace was empty: **new project**, no reusable code, no existing Electron setup.
- Node v22.23.5, npm 10.9.9, `ffmpeg` and `ffprobe` present (versions/capabilities to be probed in Phase 6.0).
- Platform is Linux; the product target is Windows 10/11. Windows-only behaviour cannot be verified here and must be flagged as such.
