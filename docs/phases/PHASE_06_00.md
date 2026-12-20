# Phase 6.0 — FFmpeg architecture and feasibility spikes

> **Group:** Phase 6 — Rendering and export
> **Status:** pending
> **Depends on:** Phase 5.6
> **Executed by command:** `Execute Phase 6.0` (also `Execute Phase 6`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Establish the FFmpeg foundation: binary management, capability detection, safe process runner, RenderPlan IR, and spikes that settle text/animation/transition strategy.

## 2. Scope

**In scope**
- FFmpeg/FFprobe capability probe (encoders libx264/aac, filters xfade/ass/subtitles/drawtext/overlay/loudnorm/zoompan, libass, fontconfig)
- Process runner: spawn argv, stdout/stderr capture bounded, timeout, kill tree (Windows: taskkill /T or tree-kill VERIFY), progress parser for `-progress pipe:1`
- RenderPlan IR schema (layers, audio graph, time ranges, resolved assets)
- Spikes with recorded results: text via ASS vs drawtext vs PNG overlay; animated text; xfade transitions; speed ramps; PiP; audio mixing with sidechain/ducking; filter-script file usage for long graphs
- Windows path/escape handling for filter arguments (drive letters, colons, backslashes)
- Decision records D-007..D-010 with measured outcomes

**Out of scope (do NOT build in this phase)**
- Full timeline -> FFmpeg compile (6.1)

## 3. Architecture decisions

- All FFmpeg invocations through one `FfmpegRunner`; no other module spawns ffmpeg.
- Long filtergraphs written to `-filter_complex_script` files; assets referenced by index inputs, not interpolated paths in graphs.
- Escape utility for the few unavoidable strings in filters with exhaustive unit tests (including Windows-style paths).

## 4. Files and modules involved

**Inspect first**
- docs/ARCHITECTURE.md §8
- docs/TRANSITION_MATRIX.md
- src/main/features/media/ffprobe.ts

**Create**
- src/shared/render-plan/schema.ts
- src/main/features/render/{runner,capabilities,progress,escape}.ts
- scripts/spikes/*.ts
- docs/RENDER_SPIKES.md
- tests/unit/render/{escape,progress}.test.ts
- tests/integration/ffmpeg-capabilities.test.ts

**Modify**
- docs/DECISIONS.md

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Probe capabilities and fail with actionable error if required components missing.
2. Implement runner and test with real ffmpeg on tiny lavfi inputs, including kill/timeout.
3. Run each spike as an executable script producing artifacts under temp; record commands (argv arrays), outputs, ffprobe results and conclusions in RENDER_SPIKES.md.
4. Update capability registry used by editor (animations, transitions) based on spike outcomes.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `FfmpegRunner.run({args: string[], onProgress, signal, timeoutMs}) => Promise<{exitCode, durationMs, stderrTail}>`

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Missing libass/xfade etc -> capability flags false; dependent features hidden with explanation

### 5c. Security considerations
- No shell; args array only; paths validated; stderr bounded to avoid memory blowup.

## 6. Dependencies

- Phase dependencies: Phase 5.6 — Reusable motion graphics; close Phase 5.
- Phases that depend on this one: Phase 6.1.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Escape unit tests; progress parser tests with captured outputs; runner integration tests (success, failure, timeout, cancel)

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] RENDER_SPIKES.md has real recorded outcomes
- [ ] Runner passes cancel/timeout tests on this OS; Windows-specific behavior documented as untested if not run on Windows

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Render foundation

## 10. Completion report (template — fill in with real results)

```
Phase 6.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 6.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 6.1 — Timeline-to-render conversion** (`PHASE_06_01.md`).
- This phase provides to dependents: Render foundation.
- Dependents will assume: Phase 6.1 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
