# Phase 6.1 — Timeline-to-render conversion

> **Group:** Phase 6 — Rendering and export
> **Status:** pending
> **Depends on:** Phase 6.0
> **Executed by command:** `Execute Phase 6.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Compile validated project JSON into a RenderPlan and then FFmpeg arguments producing correct video+audio for all supported features.

## 2. Scope

**In scope**
- Project -> RenderPlan compiler (pure)
- RenderPlan -> argv/filter-script builder (pure; snapshot-tested)
- Video: scaling/cropping to canvas, transforms (position/scale/rotation/opacity/crop), speed, trims, PiP/overlay stacking, transitions, images with duration, keyframed properties (piecewise via expressions or segmented renders — per spike)
- Text/subtitles via ASS from 5.2 plus animation outputs from 5.1
- Audio: per-clip volume/fades/speed (atempo), mixing, ducking, loudness normalization option, silence for clips without audio, final 48 kHz AAC
- Gap handling (black/silence) and project end padding rules
- Fonts resolution to files (brand fonts + system) with missing-font error

**Out of scope (do NOT build in this phase)**
- Queue/worker (6.2)

## 3. Architecture decisions

- Compiler has no FFmpeg knowledge beyond IR; builder has no timeline knowledge — each testable separately.
- Keyframe strategy per spike (expression-based `overlay` x/y with `t`, or segmented). Document limits.

## 4. Files and modules involved

**Inspect first**
- docs/RENDER_SPIKES.md
- src/shared/timeline/*
- src/shared/subtitles/*

**Create**
- src/shared/render-plan/compile.ts
- src/main/features/render/build/{video,audio,text,transitions,args}.ts
- tests/unit/render/compile.test.ts
- tests/unit/render/args.snapshot.test.ts
- tests/integration/render-fixtures.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Build fixture projects covering each feature (one fixture per feature + one combined).
2. Implement compile and builder incrementally feature by feature; after each, run a real tiny render and ffprobe-check duration/resolution/streams.
3. Ensure deterministic argv ordering for snapshot stability.
4. Create preview-vs-render comparison harness: extract frame N from render and from preview compositor (headless) and compute similarity; record thresholds and known gaps.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Compile errors typed: UNSUPPORTED_FEATURE, MISSING_ASSET, MISSING_FONT, INVALID_PLAN

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Unsupported feature in project -> compile fails with listing (editor should have prevented)

### 5c. Security considerations
- User text only through ASS files; asset paths via -i args; fonts via fontsdir; no string concat of untrusted data into filters beyond escape utility

## 6. Dependencies

- Phase dependencies: Phase 6.0 — FFmpeg architecture and feasibility spikes.
- Phases that depend on this one: Phase 6.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Snapshot argv tests; integration renders for every fixture validated by ffprobe (res 1080x1920, fps, pix_fmt yuv420p, aac 48k, duration within tolerance)
- Parity harness results recorded

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Combined fixture renders correctly with all features
- [ ] Duration accuracy within 1 frame of project duration
- [ ] No shell usage anywhere (grep-based lint check)

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Render compiler

## 10. Completion report (template — fill in with real results)

```
Phase 6.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 6.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 6.2 — Rendering worker and queue** (`PHASE_06_02.md`).
- This phase provides to dependents: Render compiler.
- Dependents will assume: Phase 6.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
