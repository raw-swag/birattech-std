# Phase 6.4 — Progress and cancellation

> **Group:** Phase 6 — Rendering and export
> **Status:** pending
> **Depends on:** Phase 6.2
> **Executed by command:** `Execute Phase 6.4`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Make progress accurate and cancellation instantaneous and clean.

## 2. Scope

**In scope**
- Progress from out_time vs expected duration, smoothed ETA
- Multi-stage progress (compile, pass 1 loudnorm, encode, validate)
- Cancel kills process tree, cleans temp, marks job cancelled; cancel during compile/validation handled
- Taskbar/progress notification + toast on completion/failure
- Pause not supported (documented)

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Stage model in job result for UI.

## 4. Files and modules involved

**Inspect first**
- src/main/features/render/progress.ts

**Create**
- tests/integration/render-cancel.test.ts

**Modify**
- src/main/features/render/jobHandler.ts
- src/renderer/features/render/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement stage progress and tests with long-ish synthetic render (e.g. 20 s lavfi).
2. Test cancel at each stage.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- RenderProgress { stage, percent, etaSec?, fps?, speed? }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Zombie ffmpeg processes must not remain (test checks process list)

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 6.2 — Rendering worker and queue.
- Phases that depend on this one: Phase 6.5.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Cancel timing test (< 2 s to terminate recorded), zombie check, progress monotonicity test

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Cancellation leaves no temp/outputs/zombies
- [ ] Progress never exceeds 100% or regresses

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Reliable progress/cancel

## 10. Completion report (template — fill in with real results)

```
Phase 6.4 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 6.5
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 6.5 — Technical quality validation** (`PHASE_06_05.md`).
- This phase provides to dependents: Reliable progress/cancel.
- Dependents will assume: Phase 6.5 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
