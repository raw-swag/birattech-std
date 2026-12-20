# Phase 2.2 — Local media storage

> **Group:** Phase 2 — Brand and asset management
> **Status:** pending
> **Depends on:** Phase 2.1
> **Executed by command:** `Execute Phase 2.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement the workspace media store: import pipeline, hashing, FFprobe metadata extraction, thumbnails, proxies, safe media protocol and trash.

## 2. Scope

**In scope**
- Import service (copy default / reference option) with progress job
- sha256 hashing streamed
- FFprobe metadata (via spawn argv) with Zod-parsed output
- Thumbnail and waveform generation jobs
- Proxy generation for video (low-res H.264) queued as job
- `rrs-media://` protocol serving registered assets with Range support
- Soft-delete to trash + usage check hooks
- Generic local job runner (queue, concurrency limit, status, cancel) in main/core/jobs

**Out of scope (do NOT build in this phase)**
- Asset Library UI (2.3)

## 3. Architecture decisions

- Job runner is generic (used later by render/transcribe/tts/hosting); persists to `jobs` table; restart marks running -> interrupted.
- Media protocol resolves asset id -> path from DB only; never accepts raw paths.

## 4. Files and modules involved

**Inspect first**
- src/main/db/schema/assets.ts
- src/main/app/protocols.ts

**Create**
- src/main/core/jobs/{queue,runner,types}.ts
- src/main/features/assets/{import,hash,probe,derivatives,trash}.ts
- src/main/features/media/ffprobe.ts
- src/shared/schemas/media-metadata.ts
- tests/fixtures/media/* (tiny generated files via ffmpeg lavfi, committed or generated in test setup)
- tests/integration/asset-import.test.ts
- tests/unit/jobs.test.ts

**Modify**
- src/main/app/protocols.ts
- src/main/ipc/register.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Generate fixtures with `ffmpeg -f lavfi` in test setup (argv array) rather than committing large binaries.
2. Implement duplicate detection by sha256 and return existing asset with a flag.
3. Implement protocol handler with path canonicalization, range requests and correct MIME.
4. Implement job runner with cancellation tokens and tests with fake clock.
5. Handle unreadable/corrupt media: asset row created with status `invalid` and reason, or import rejected — decide and document.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: assets:import(paths[]|dialog), assets:get, assets:list (basic), jobs:list, jobs:cancel; events: jobs:progress

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Source disappears during import
- Disk space insufficient (check before copy)
- FFprobe missing -> import images/audio disabled? decide: import works, metadata marked unavailable, UI warns

### 5c. Security considerations
- Import paths come from native file dialog or drag-drop file paths validated in main; protocol cannot read outside registered assets/derivatives.

## 6. Dependencies

- Phase dependencies: Phase 2.1 — Brand configuration and design tokens.
- Phases that depend on this one: Phase 2.3, Phase 4.1, Phase 5.3, Phase 6.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Integration: import fixture video/audio/image, metadata matches expected, duplicate detected, thumbnail exists
- Protocol test: range request returns 206 with correct bytes; traversal attempt denied
- Job runner tests: concurrency, cancel, restart-interruption

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Imported media plays via protocol in a test HTML video element (manual verification noted)
- [ ] Originals untouched (hash equal)
- [ ] Jobs visible and cancellable

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Media store
- Job runner

## 10. Completion report (template — fill in with real results)

```
Phase 2.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 2.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 2.3 — Asset Library** (`PHASE_02_03.md`).
- This phase provides to dependents: Media store; Job runner.
- Dependents will assume: Phase 2.3, Phase 4.1, Phase 5.3, Phase 6.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
