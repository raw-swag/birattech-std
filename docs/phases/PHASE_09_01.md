# Phase 9.1 — Metric normalization and historical storage

> **Group:** Phase 9 — Analytics and growth intelligence
> **Status:** pending
> **Depends on:** Phase 9.0
> **Executed by command:** `Execute Phase 9.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Store time-series snapshots and compute clearly-labelled derived indicators.

## 2. Scope

**In scope**
- metric_snapshots raw store (source=api) and derived_metrics (formula_version)
- Derived indicators with documented formulas, e.g. engagement rate = (likes+comments+shares+saves)/reach (only when all inputs available), save rate, share rate, view-to-reach ratio, watch-time ratio if available
- Snapshot cadence policy to build history (e.g. sync at 1h, 24h, 72h, 7d, 30d after publish where allowed)
- Data quality flags (insufficient age, missing inputs)

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Source vs calculated separated in schema and UI types (`MetricOrigin = source | derived`).

## 4. Files and modules involved

**Inspect first**
- src/main/db/schema/analytics.ts

**Create**
- src/shared/analytics/formulas.ts
- src/main/features/analytics/derive.ts
- docs/METRICS.md
- tests/unit/formulas.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Write formulas with explicit null-handling; document each in METRICS.md.
2. Test with hand-computed examples.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Derived metric returns {value:number|null, reason?:string}

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Division by zero -> null with reason

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 9.0 — Instagram Insights integration.
- Phases that depend on this one: Phase 9.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Formula unit tests incl. missing inputs

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Every derived metric documented, labelled derived, null when inputs missing

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Normalized history

## 10. Completion report (template — fill in with real results)

```
Phase 9.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 9.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 9.2 — Analytics dashboard** (`PHASE_09_02.md`).
- This phase provides to dependents: Normalized history.
- Dependents will assume: Phase 9.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
