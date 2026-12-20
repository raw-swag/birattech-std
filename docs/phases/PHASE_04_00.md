# Phase 4.0 — Timeline architecture (pure engine)

> **Group:** Phase 4 — Video editor core
> **Status:** pending
> **Depends on:** Phase 3.7
> **Executed by command:** `Execute Phase 4.0` (also `Execute Phase 4`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement the framework-independent timeline engine: model, time math, operations with inverses, validation, serialization and migrations.

## 2. Scope

**In scope**
- src/shared/timeline: model types + Zod schemas
- Time utilities (frames <-> microseconds <-> timecode)
- Operation set (add/remove/move/trim/split/set-property/ripple/reorder/keyframes) as pure functions with inverse patches
- History manager (undo/redo with coalescing)
- Validator returning issues with severity
- Property-based tests (fast-check, VERIFY) for invariants

**Out of scope (do NOT build in this phase)**
- Any UI
- Preview

## 3. Architecture decisions

- Decision D-005: edit time in integer frames at project fps; source offsets in integer microseconds; conversions centralised.
- Project schema v2 supersedes the v1 placeholder from 1.5 via migration function.
- Immutable updates (structural sharing; consider immer, VERIFY).

## 4. Files and modules involved

**Inspect first**
- src/shared/schemas/project.ts
- docs/ARCHITECTURE.md §6

**Create**
- src/shared/timeline/{model,time,ops,history,validate,serialize,migrate}.ts
- src/shared/timeline/ops/*.ts
- tests/unit/timeline/*.test.ts

**Modify**
- src/shared/schemas/project.ts
- docs/DECISIONS.md

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Define types and schemas; no framework imports (lint-enforced).
2. Implement each op + inverse; test op∘inverse == identity.
3. Implement overlap policy per track kind (video: no overlap on same track; overlay/text: overlap allowed; audio: allowed).
4. Implement history with coalescing keys (e.g. dragging a slider).
5. Implement validation issue codes: MISSING_ASSET, NEGATIVE_DURATION, TRIM_OUT_OF_RANGE, OVERLAP, EMPTY_TRACK_GAP.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `applyOp(project, op) => {project, inverse}`; `History { undo(): Project; redo(): Project; push(...) }`

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Invalid op returns typed error and leaves project unchanged

### 5c. Security considerations
- Schema-validated loads only.

## 6. Dependencies

- Phase dependencies: Phase 3.7 — Prompt management and generation history.
- Phases that depend on this one: Phase 4.1.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Unit and property tests: inverse identity, no overlaps introduced, split then join equals original duration, frame/µs conversion round trips
- Coverage target for src/shared/timeline >= 90% (measure)

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] All invariants tests pass
- [ ] Engine imports nothing from react/electron/dom (lint-proven)

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Timeline engine

## 10. Completion report (template — fill in with real results)

```
Phase 4.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 4.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 4.1 — Video preview engine** (`PHASE_04_01.md`).
- This phase provides to dependents: Timeline engine.
- Dependents will assume: Phase 4.1 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
