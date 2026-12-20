# Phase 4.4 — Trim and split

> **Group:** Phase 4 — Video editor core
> **Status:** pending
> **Depends on:** Phase 4.3
> **Executed by command:** `Execute Phase 4.4`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement trimming (edge drag, numeric), splitting at playhead, ripple delete, speed change with duration recompute.

## 2. Scope

**In scope**
- Edge trim respecting source bounds
- Split at playhead (S shortcut) preserving transforms/keyframes (keyframes partitioned)
- Ripple delete, gap delete
- Clip speed (0.25x–4x) with audio pitch policy documented (pitch-preserving via atempo chain at render)
- Freeze frame (optional if low risk; else documented as later)

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Keyframes split by evaluating value at split point to seed both halves.

## 4. Files and modules involved

**Inspect first**
- src/shared/timeline/ops/*

**Create**
- src/shared/timeline/ops/{trim,split,ripple,speed}.ts (if not present)
- tests/unit/timeline/split-keyframes.test.ts
- tests/e2e/trim-split.spec.ts

**Modify**
- src/renderer/features/editor/timeline/ClipView.tsx

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Complete engine ops and property tests first, then UI.
2. Display source in/out timecodes while trimming.
3. Edge cases: split at clip boundary no-op with message; trim to zero prevented.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Speed bounds in schema

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Trim beyond source length clamps and informs

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 4.3 — Drag-and-drop editing.
- Phases that depend on this one: Phase 4.5.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Property tests: split+join equivalence, trim bounds; e2e flows

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Frame-accurate split/trim verified against engine numbers
- [ ] Undo/redo exact

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Trim/split

## 10. Completion report (template — fill in with real results)

```
Phase 4.4 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 4.5
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 4.5 — Multi-track editing** (`PHASE_04_05.md`).
- This phase provides to dependents: Trim/split.
- Dependents will assume: Phase 4.5 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
