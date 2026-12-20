# Biratech Reel Studio — Architecture

Status: **Phase 0 design (nothing implemented yet).** Version of this document: 1.0 (2026-12-20).
Anything marked **VERIFY** must be checked against current official documentation/package registries in the phase that first uses it. Nothing here is a verified API claim.

## 1. Principles

1. Local-first, single-user, Windows 10/11. No servers, no SaaS concepts.
2. Three pure, UI-independent cores: **timeline engine**, **render engine**, **AI provider layer**; plus an independent **Instagram client**. They must not import React, Electron or each other (they communicate through `src/shared` types and services in `src/main`).
3. The renderer (React) never touches Node, the filesystem, secrets or the network directly. Everything goes through a typed, Zod-validated IPC contract.
4. Saved project JSON is the single source of truth. The preview and the FFmpeg renderer are two independent interpreters of that JSON.
5. Optional integrations (LLM, Whisper, TTS, ComfyUI, Instagram, remote hosting) degrade gracefully: the app must run fully without any of them.
6. No fake data presented as real; every control works or is visibly marked "not yet implemented".

## 2. Technology stack (default, confirmed/updated in Phase 1.0)

| Area | Choice | Notes |
|---|---|---|
| Shell | Electron (current stable, VERIFY) | contextIsolation on, nodeIntegration off, sandbox on |
| Build tooling | electron-vite + Vite (VERIFY compatibility) | main/preload/renderer in one config |
| UI | React + TypeScript (strict) + Tailwind CSS + lucide-react | light navy/white/icy-blue/cyan theme via design tokens |
| UI state | Zustand | editor store is separate from app store |
| Async data | TanStack Query | wraps IPC calls (not HTTP) |
| Validation | Zod | shared schemas for IPC, project files, AI outputs, settings |
| DB | SQLite via better-sqlite3 + Drizzle ORM + drizzle-kit migrations | VERIFY prebuilt binaries for chosen Electron ABI; fallback: node:sqlite if stable |
| Media | FFmpeg + FFprobe (user-configured or bundled path) | spawned with argument arrays only |
| Secrets | Electron `safeStorage` (DPAPI on Windows) | encrypted blobs in SQLite/file; never sent to renderer |
| Scheduling | In-process scheduler persisted in SQLite | runs only while app is running |
| Tests | Vitest (unit/integration), Playwright (Electron e2e), ESLint, `tsc --noEmit` | |
| Packaging | electron-builder (NSIS) | no model weights bundled |
| AI (all optional, modular) | Ollama / llama.cpp (LLM), whisper.cpp (STT), Piper (TTS), ComfyUI (images) | each behind a provider interface; licenses verified per model |

Explicitly NOT used: PostgreSQL, Redis, BullMQ, Docker, cloud backend, microservices, auth system, payments.

## 3. Process model

- **Main process** (`src/main`): app lifecycle, windows, IPC handlers, DB, filesystem, secrets, logging, job runner, scheduler, process spawning (FFmpeg/AI tools), Instagram HTTP client.
- **Preload** (`src/preload`): exposes one small `window.api` object built from the IPC contract (`invoke` per channel + typed event subscriptions). No raw `ipcRenderer` exposed.
- **Renderer** (`src/renderer`): React UI only.
- **Utility/child processes**: FFmpeg, whisper.cpp, Piper run as child processes spawned with `spawn(file, args[], {shell:false})`. CPU-heavy JS (hashing, thumbnail batches, timeline-to-filtergraph compile for huge projects) may run in `utilityProcess` workers.

IPC rules: channel names are constants in `src/shared/ipc/channels.ts`; each channel has `{request, response}` Zod schemas; main validates every request and response; errors cross the boundary as a typed `AppError {code, message, details?}`; long operations return a job id and emit progress events.

## 4. Folder structure

```
biratech-reel-studio/
  package.json  electron.vite.config.ts  drizzle.config.ts  tsconfig*.json  eslint config  vitest config
  README.md
  docs/                      (this documentation system)
  resources/                 icons, installer assets, built-in template JSON, fonts (license-checked)
  drizzle/                   generated SQL migrations
  src/
    shared/                  (no Electron/React/Node-only imports)
      ipc/                   channels.ts, contracts per feature (zod)
      schemas/               project, brand, settings, ai-output, instagram zod schemas
      timeline/              PURE timeline engine: model, operations, history, validation, time math
      render-plan/           PURE: timeline -> RenderPlan (intermediate representation)
      errors.ts  result.ts  ids.ts  time.ts
    main/
      app/                   lifecycle, windows, menu, security (CSP, navigation guards)
      ipc/                   handler registration + validation wrapper
      db/                    client, schema/*.ts (drizzle), migrations runner, repositories
      core/                  logger, config, paths, secrets, jobs (queue + runner), scheduler
      features/
        brand/  assets/  projects/  strategy/  scripts/  creative/  templates/
        render/              FFmpeg arg builder (RenderPlan -> argv), runner, validator
        voice/               transcription, tts, subtitles
        instagram/           oauth, client, publish, insights, hosting providers
        calendar/  analytics/  growth/  boost/  automation/
      ai/                    provider interfaces + adapters: llm/ stt/ tts/ image/
    preload/                 index.ts (contextBridge)
    renderer/
      app/                   shell, router, providers, error boundary
      design-system/         tokens, primitives (Button, Dialog, Toast, Tabs, ...)
      features/              dashboard, brand, strategy, scripts, assets, editor, templates,
                             render, instagram, calendar, analytics, growth, settings
      stores/  hooks/  lib/
  tests/                     unit/ integration/ e2e/ fixtures/
```

Dependency rule (enforced by an ESLint import-boundary rule from Phase 1.0): `shared` imports nothing app-specific; `main/features/*` may import `shared`, `main/core`, `main/db`, `main/ai`; features may not import each other except through declared service interfaces; `renderer` may import only `shared` and `window.api`.

## 5. Data and storage

- **SQLite file** in the app data directory (`%APPDATA%/Biratech Reel Studio/`): relational data (see DATABASE_DESIGN.md). WAL mode, foreign keys on, migrations via drizzle-kit, automatic pre-migration backup.
- **Workspace library folder** (user-configurable, default `Documents/Biratech Reel Studio/`):
  `assets/` (imported originals — never modified), `generated/`, `renders/`, `thumbnails/`, `proxies/`, `projects/<id>/project.json` (+ `autosave/`, `backups/`), `exports/`, `temp/`.
- Originals are copied (default) or referenced in place (opt-in, with missing-file detection). Deletion is a soft-delete to a trash folder first; assets used by a project cannot be hard-deleted without an explicit warning listing usages.
- Project JSON is versioned (`schemaVersion`) with migration functions; SQLite stores an index/metadata row per project and the JSON file is canonical for timeline content. Autosave writes atomically (temp file + rename) and keeps rolling snapshots.
- Secrets: encrypted with `safeStorage`; only ciphertext persisted; decrypted in main memory on demand; never logged or sent over IPC.

## 6. Timeline engine (pure TypeScript, `src/shared/timeline`)

- Model: `Project { schemaVersion, id, settings{width,height,fps,sampleRate}, tracks[], assetsRef[], markers[] }`; `Track { id, kind: video|overlay|image|text|subtitle|voiceover|music|sfx, clips[], muted, locked, order }`; `Clip { id, assetId|textContent, start, duration, sourceIn, sourceOut, speed, transform{x,y,scale,rotation,opacity,crop}, audio{volume,fadeIn,fadeOut}, effects[], transitionIn/Out, keyframes{property->[{t,value,easing}]} }`.
- Time unit: integer **microseconds** or integer frames (decision D-005: frames at project fps for edit ops; microseconds for source media offsets). Never floating seconds in stored data.
- Operations are pure functions `(project, op) -> {project, inverse}` powering undo/redo (command pattern with inverse patches). Operations: add/remove/move/trim/split/reorder/set-property/ripple-delete/add-keyframe etc.
- Validation function returns structured issues (missing asset, overlap on non-overlapping track, out-of-range trim, zero duration).
- No imports from React/DOM/Electron. Fully unit-testable.

## 7. Preview engine (renderer)

HTML5 media elements + a canvas/DOM compositor driven by a playback clock (requestAnimationFrame, audio-master sync via WebAudio for mixing). Uses proxies (low-res H.264 generated by FFmpeg) for smooth scrubbing of large sources. Preview approximates the render; **final truth is the FFmpeg render**. Known fidelity gaps are documented in DECISIONS.md and surfaced in UI (e.g. "preview approximation") rather than hidden.

## 8. Render engine (`src/main/features/render` + `src/shared/render-plan`)

Pipeline: `Project JSON -> validate -> RenderPlan (pure IR: ordered layers, audio mix graph, resolved assets/fonts, time ranges) -> FFmpeg argv builder -> runner -> FFprobe validation -> render history record`.
- Arguments always an array; filter graph strings are built from validated numeric/enumerated values; user text goes to ASS subtitle / text files, never into filter strings unescaped; paths passed as argv entries or via filter-script files.
- Defaults: 1080×1920, 30 fps, H.264 (libx264 High, yuv420p), AAC 48 kHz, MP4 `+faststart`. Presets: Draft, Standard, High, 60fps.
- Progress from `-progress pipe:1`; cancellation kills the process tree; temp dir cleanup in `finally`; crash recovery marks interrupted jobs.
- Text/animation strategy (decision D-007, to be validated by spike in 6.0): ASS (libass) for subtitles and animated text; `overlay`/`zoompan`/`xfade` for motion; pre-rasterized PNG sequences only as a fallback for effects FFmpeg filters cannot express. Fonts are resolved to files and passed via `fontsdir`.
- Validation (FFprobe): container, codec, resolution, fps, pixel format, audio presence/sample rate, duration vs expected (tolerance), decodability smoke test; black-frame/silence checks (optional) for empty sections.
- A render is only "complete" when validation passes; output is playable in-app (video element via a safe custom protocol) and revealable/exportable.

## 9. AI layer (`src/main/ai`)

Interfaces: `LlmProvider { listModels, generateStructured<T>(schema, prompt, opts), stream? }`, `SttProvider`, `TtsProvider`, `ImageProvider`. Adapters: Ollama (HTTP localhost), llama.cpp server (OpenAI-compatible localhost), whisper.cpp CLI, Piper CLI, ComfyUI HTTP API; optional external providers behind an explicit "enable external AI" toggle with a privacy notice.
- No model hardwired; model names come from settings and `listModels`. Licence field recorded per configured model; UI warns if unset.
- Structured output: JSON schema/Zod validation, bounded retries with repair prompt, partial-section regeneration, every generation stored in `ai_generations` with prompt version, model, params, input hash, output, validity.
- Brand context builder produces a bounded, versioned context block from approved brand facts. System prompts forbid fabricating testimonials, stats, achievements; outputs claiming facts are flagged unless traceable to approved facts.
- All adapters have health checks; UI shows provider status; features disable themselves with an explanation when unavailable.

## 10. Instagram strategy (verification-first)

Phase 7.0 is documentation + live verification of the current Meta docs (**VERIFY**: which login flow — "Instagram API with Instagram Login" vs "Facebook Login for Business" — required permissions, app review/Standard vs Advanced access, token lifetimes/refresh, reel container creation, whether a public `video_url` is mandatory or resumable upload is supported, rate/publish limits, insights metrics available for reels). No endpoint or permission is implemented before it is recorded in `docs/INSTAGRAM_NOTES.md` with a source link and date.
- OAuth: system browser + loopback redirect (or custom protocol), PKCE/state where supported; tokens only in main, encrypted.
- Publishing is idempotent: a local `publish_attempts` row with a unique key per (post, content version) prevents duplicate publication; before retry, query remote state.
- If remote media hosting is required, a `MediaHostProvider` interface with explicit user-configured providers (e.g. user's own S3-compatible bucket); none by default, nothing paid enabled silently. Fallback: **Manual export & post** workflow (export file + caption + checklist, mark as manually published).
- Scheduling is local only; UI states plainly that the PC and the app must be running.

## 11. UI architecture

Shell: left navigation rail, top bar (project/brand context, job/notification indicator), content area, toast layer, global command palette (later phase). Editor view is a full-bleed 4-region layout (library | preview | properties | timeline) with resizable, persisted panels. Design tokens (CSS variables) for navy `#0B1F3A`-range primary, white surfaces, icy-blue `#EAF4FB`-range backgrounds, cyan accent, neutral grey borders (exact values finalized in Phase 1.2). Required states for every screen: loading (skeleton), empty, error, confirmation for destructive actions. Keyboard shortcuts registry, accessible focus management and ARIA on primitives.

## 12. Security checklist (applies from Phase 1.1)

`nodeIntegration:false`, `contextIsolation:true`, `sandbox:true`, `webSecurity` on, strict CSP (no remote scripts, no `unsafe-eval`), `will-navigate`/`setWindowOpenHandler` deny + open allow-listed https in system browser, permission request handler denies by default, custom `rrs-media://` protocol serving only files registered in the library/workspace with path canonicalization and range support, IPC sender-frame validation, no `shell.openPath` on unvalidated paths, no `eval`, dependency audit in CI script, logs redact secrets.

## 13. Reliability

Structured logging (pino-style, rotating files), crash/uncaught handlers, DB backups before migrations and daily, project snapshots, job table with states (`queued|running|succeeded|failed|cancelled|interrupted`), startup recovery pass, idempotent job handlers, graceful degradation of every optional integration.

## 14. Testing strategy

- Unit: timeline operations, time math, render-plan compilation, FFmpeg argv builder (snapshot of argv, never of shell strings), Zod schemas, scheduler decisions (fake clock), AI output repair logic.
- Integration: DB repositories on temp SQLite files + migrations up from empty; IPC handlers with validation; real FFmpeg renders of tiny fixture timelines validated with FFprobe (FFmpeg is available in CI/dev); mock servers for Ollama/ComfyUI/Meta Graph API.
- E2E: Playwright for Electron — onboarding, brand edit, asset import, editor basic edit, render, calendar.
- Every phase's completion report lists commands actually run and their real results in TEST_STATUS.md.

## 15. Known risks (summary — details in DEVELOPMENT_ROADMAP.md)

See "Risk register". Highest: preview/render parity, FFmpeg complex text animation, Meta publishing constraints (hosting + app review), native module rebuilds, local LLM output reliability and licensing, editor performance with large media.
