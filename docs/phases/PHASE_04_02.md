# Phase 4.2 — Media track and clip model in the UI

> **Group:** Phase 4 — Video editor core
> **Status:** pending
> **Depends on:** Phase 4.1, Phase 3.5
> **Executed by command:** `Execute Phase 4.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Render the timeline UI (tracks, clips, ruler, playhead) bound to the engine; create projects from ProjectSeed or blank; add clips from the library.

## 2. Scope

**In scope**
- Timeline panel: ruler with zoom, playhead, track headers (mute/lock/solo/height), clip blocks with thumbnails/waveforms
- Add media from library (button + double-click) to appropriate track
- Project creation from ProjectSeed (scene -> clips, text overlays, placeholders)
- Selection model (single/multi), properties panel read-only first view
- Editor store <-> project engine adapter (dispatch ops, history)

**Out of scope (do NOT build in this phase)**
- Drag editing (4.3)

## 3. Architecture decisions

- Timeline UI virtualizes clips and ruler ticks; zoom as pixels-per-frame with clamped range.
- Store holds engine project + UI-only state separately.

## 4. Files and modules involved

**Inspect first**
- src/renderer/features/editor/*

**Create**
- src/renderer/features/editor/timeline/{Timeline,Ruler,Track,ClipView,Playhead}.tsx
- src/renderer/features/editor/engine/projectAdapter.ts
- src/main/features/projects/seed.ts
- tests/unit/editor/zoom.test.ts

**Modify**
- src/renderer/stores/editorStore.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement coordinate conversions (frame <-> px) as pure functions with tests.
2. Implement thumbnails strip request via derivatives service.
3. Implement seed -> project conversion with placeholders flagged in timeline.
4. Show validation issues in a problems list.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Editor commands dispatched as timeline ops only; UI never mutates project directly

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Placeholder clips are visibly marked and block render validation until resolved

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 4.1 — Video preview engine; Phase 3.5 — Storyboard generation.
- Phases that depend on this one: Phase 4.3.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Coordinate/zoom unit tests; component tests for selection; e2e: create from seed, see clips

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Timeline accurately mirrors project data for fixtures
- [ ] Zoom/scroll smooth with 200 clips (measured)

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Timeline UI

## 10. Completion report (template — fill in with real results)

```
Phase 4.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 4.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 4.3 — Drag-and-drop editing** (`PHASE_04_03.md`).
- This phase provides to dependents: Timeline UI.
- Dependents will assume: Phase 4.3 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
