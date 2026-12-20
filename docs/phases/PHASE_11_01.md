# Phase 11.1 — Editor performance optimization

> **Group:** Phase 11 — Quality, performance and production readiness
> **Status:** pending
> **Depends on:** Phase 11.0
> **Executed by command:** `Execute Phase 11.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Profile and optimize the editor with realistic heavy projects.

## 2. Scope

**In scope**
- Benchmarks: 200 clips, 8 tracks, 4K sources, long timelines; measure FPS, input latency, memory
- Optimizations as justified by profiling (virtualization, canvas layer caching, worker offload, proxy policy, decode throttling)
- Performance budget documented and tested where feasible

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Only optimize measured bottlenecks; record before/after.

## 4. Files and modules involved

**Inspect first**
- src/renderer/features/editor/*

**Create**
- tests/perf/*
- docs/PERFORMANCE.md

**Modify**
- as needed

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Create synthetic heavy project generator; profile; optimize; re-measure.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Budgets: e.g. >=24fps preview on reference machine (set realistic after baseline)

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- n/a

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 11.0 — Full regression testing.
- Phases that depend on this one: Phase 11.2, Phase 11.3.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Perf benchmark scripts with recorded numbers

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Before/after numbers documented; budgets met or deviations explained

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Perf report

## 10. Completion report (template — fill in with real results)

```
Phase 11.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 11.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 11.2 — Large-file handling** (`PHASE_11_02.md`).
- This phase provides to dependents: Perf report.
- Dependents will assume: Phase 11.2, Phase 11.3 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
