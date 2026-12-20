# Phase 9.2 — Analytics dashboard

> **Group:** Phase 9 — Analytics and growth intelligence
> **Status:** pending
> **Depends on:** Phase 9.1
> **Executed by command:** `Execute Phase 9.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Build analytics UI with reel-level and account-level views.

## 2. Scope

**In scope**
- Overview: totals/trends over selectable ranges from real snapshots
- Reel detail: metrics timeline, source vs derived tags, age caveats
- Tables with sort/filter/export CSV
- Charts using a verified charting library (VERIFY, e.g. recharts/visx/uPlot) following accessible color rules
- Empty/no-data states explain what is needed (connect account / publish first reel)
- Dashboard module "Recent Instagram performance" wired to real data

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Charts data via analytics query service; all aggregation in SQL/main.

## 4. Files and modules involved

**Inspect first**
- src/main/features/analytics/*

**Create**
- src/main/features/analytics/queries.ts
- src/renderer/features/analytics/*
- tests/integration/analytics-queries.test.ts

**Modify**
- src/renderer/features/dashboard/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement queries with indexed access; test on synthetic history (clearly generated in tests only).
2. Build UI; no seeded demo data in production DB.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: analytics:overview, analytics:reel, analytics:exportCsv

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Sync stale warning with last sync time

### 5c. Security considerations
- CSV export via save dialog.

## 6. Dependencies

- Phase dependencies: Phase 9.1 — Metric normalization and historical storage.
- Phases that depend on this one: Phase 9.3.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Query correctness tests; component tests; screenshot check

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] With no data, UI says so honestly; with test data, numbers match SQL ground truth

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Analytics dashboard

## 10. Completion report (template — fill in with real results)

```
Phase 9.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 9.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 9.3 — Reel comparison** (`PHASE_09_03.md`).
- This phase provides to dependents: Analytics dashboard.
- Dependents will assume: Phase 9.3 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
