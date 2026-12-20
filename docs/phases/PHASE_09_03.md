# Phase 9.3 — Reel comparison

> **Group:** Phase 9 — Analytics and growth intelligence
> **Status:** pending
> **Depends on:** Phase 9.2
> **Executed by command:** `Execute Phase 9.3`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Enable historical comparisons and side-by-side reel comparisons with fair normalization.

## 2. Scope

**In scope**
- Compare 2–5 reels across metrics, aligned by age since publish
- Period-over-period comparison for account
- Benchmark against own median (not external claims)
- Sample-size warnings

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Age-aligned snapshots to avoid comparing day-1 vs day-30 values.

## 4. Files and modules involved

**Inspect first**
- src/main/features/analytics/queries.ts

**Create**
- src/main/features/analytics/compare.ts
- src/renderer/features/analytics/Compare.tsx
- tests/unit/compare.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement alignment logic with tests; UI.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- AlignedMetric { reelId, ageHours, value }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Insufficient overlapping age -> explanation

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 9.2 — Analytics dashboard.
- Phases that depend on this one: Phase 9.4.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Alignment tests

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Comparisons always use age-aligned values or state otherwise

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Reel comparison

## 10. Completion report (template — fill in with real results)

```
Phase 9.3 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 9.4
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 9.4 — Hook, pillar and publishing-window analysis** (`PHASE_09_04.md`).
- This phase provides to dependents: Reel comparison.
- Dependents will assume: Phase 9.4 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
