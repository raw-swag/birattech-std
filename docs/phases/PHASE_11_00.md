# Phase 11.0 — Full regression testing

> **Group:** Phase 11 — Quality, performance and production readiness
> **Status:** pending
> **Depends on:** Phase 10.5
> **Executed by command:** `Execute Phase 11.0` (also `Execute Phase 11`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Establish and run the complete regression suite across all modules and fix defects.

## 2. Scope

**In scope**
- Audit of test coverage per module with gaps list
- Playwright e2e suite for primary journeys: onboarding, brand, assets, idea->script->project->render, calendar scheduling (mock Graph), manual publish, analytics (synthetic)
- Cross-module integration checks and flake elimination
- Defect triage list with severities; fix blockers

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- CI-like single command `npm run verify` running typecheck, lint, unit, integration, e2e (headless where possible), build.

## 4. Files and modules involved

**Inspect first**
- tests/*
- docs/TEST_STATUS.md

**Create**
- tests/e2e/journeys/*
- scripts/verify.mjs

**Modify**
- package.json

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Run everything; record true results; fix; repeat until stable 3 consecutive runs.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- n/a

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- n/a

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 10.5 — Optional controlled Autopilot; close Phase 10.
- Phases that depend on this one: Phase 11.1, Phase 11.4, Phase 11.5.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- `npm run verify` x3

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] 3 consecutive green runs recorded with dates
- [ ] Known issues list is accurate

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Regression suite

## 10. Completion report (template — fill in with real results)

```
Phase 11.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 11.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 11.1 — Editor performance optimization** (`PHASE_11_01.md`).
- This phase provides to dependents: Regression suite.
- Dependents will assume: Phase 11.1, Phase 11.4, Phase 11.5 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
