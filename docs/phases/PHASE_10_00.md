# Phase 10.0 — Automation rules engine

> **Group:** Phase 10 — Guarded automation
> **Status:** pending
> **Depends on:** Phase 9.6
> **Executed by command:** `Execute Phase 10.0` (also `Execute Phase 10`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement a small, safe, declarative rules engine for local automations with approval gates by default.

## 2. Scope

**In scope**
- Rule schema: trigger (schedule/time, event), conditions, actions from a fixed allow-list (generate ideas, draft script, create project from template, render, validate, notify)
- Dry-run/preview of what a rule would do
- Run log with outcomes
- Every rule defaults `requiresApproval=true` for outward-facing actions; publish action not in allow-list yet

**Out of scope (do NOT build in this phase)**
- Publishing automation (10.4)

## 3. Architecture decisions

- No arbitrary code/script actions; allow-listed typed actions only.

## 4. Files and modules involved

**Inspect first**
- src/main/core/jobs/*
- src/main/core/scheduler/*

**Create**
- src/shared/schemas/automation.ts
- src/main/features/automation/*
- src/renderer/features/automation/*
- tests/unit/automation-schema.test.ts
- tests/integration/automation-run.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement schema, executor with step-level logging, dry-run mode; tests with fake provider.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Action registry: `{type, paramsSchema, requiresApproval, run(ctx)}`

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Failed action stops rule run and notifies

### 5c. Security considerations
- Allow-list only; rule JSON validated; no shell/eval.

## 6. Dependencies

- Phase dependencies: Phase 9.6 — Boost Advisor; close Phase 9.
- Phases that depend on this one: Phase 10.1.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Schema + executor tests; unknown action rejected

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Rules can’t perform unlisted actions
- [ ] Dry run produces no side effects (tested)

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Rules engine

## 10. Completion report (template — fill in with real results)

```
Phase 10.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 10.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 10.1 — AI-assisted content calendar** (`PHASE_10_01.md`).
- This phase provides to dependents: Rules engine.
- Dependents will assume: Phase 10.1 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
