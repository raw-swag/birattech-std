# Phase 4.5 — Multi-track editing

> **Group:** Phase 4 — Video editor core
> **Status:** pending
> **Depends on:** Phase 4.4
> **Executed by command:** `Execute Phase 4.5`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Support all required track kinds with correct semantics: main video, additional video, images, text, subtitles, voiceover, music, SFX.

## 2. Scope

**In scope**
- Track creation/deletion/reorder, kinds with rules
- Compositing order, picture-in-picture, blend/opacity
- Transitions between adjacent clips on a track (crossfade, fade-through-black, slide, zoom — set defined in engine model; preview support)
- Per-track mute/solo/lock
- Track-level validation issues

**Out of scope (do NOT build in this phase)**
- Text styling (4.6)
- Audio mixing details (4.7)

## 3. Architecture decisions

- Transition model: `{type, durationFrames, easing, params}` attached to clip boundary; render plan must support each type (compat matrix recorded; unsupported types not exposed).

## 4. Files and modules involved

**Inspect first**
- src/shared/timeline/model.ts

**Create**
- src/shared/timeline/ops/{track,transition}.ts
- src/renderer/features/editor/panels/TrackManager.tsx
- docs/TRANSITION_MATRIX.md

**Modify**
- src/renderer/features/editor/engine/compositor.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Define transitions supported by BOTH preview and FFmpeg (verify xfade names via `ffmpeg -h filter=xfade` in this environment).
2. Implement engine + compositor support; UI for adding/removing transitions.
3. Document any preview/render gap.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Transition types initial: crossfade, fadeblack, slideleft, slideright, zoomin (final list after xfade verification)

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Transition duration exceeding adjacent clip length rejected

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 4.4 — Trim and split.
- Phases that depend on this one: Phase 4.6, Phase 4.7.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Engine tests for transition constraints; preview pixel tests for crossfade midpoint

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Eight track kinds usable
- [ ] Transition matrix doc matches engine

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Multi-track editor

## 10. Completion report (template — fill in with real results)

```
Phase 4.5 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 4.6
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 4.6 — Text and overlays, properties panel** (`PHASE_04_06.md`).
- This phase provides to dependents: Multi-track editor.
- Dependents will assume: Phase 4.6, Phase 4.7 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
