# Phase 10.3 — Automated technical validation

> **Group:** Phase 10 — Guarded automation
> **Status:** pending
> **Depends on:** Phase 10.2, Phase 6.5
> **Executed by command:** `Execute Phase 10.3`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Run render+validation automatically on drafts and attach reports; surface only passing items for review.

## 2. Scope

**In scope**
- Auto render with Standard preset on request/rule
- Validation gate; failing items flagged with reasons and not forwarded to approval queue
- Optional AI-assisted review checklist (LLM comments on script/caption policy compliance, flagged as advisory)
- Quality report page

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Gate is deterministic (validation results) — AI review advisory only.

## 4. Files and modules involved

**Inspect first**
- src/main/features/render/validate/*

**Create**
- src/main/features/automation/validationGate.ts
- tests/integration/validation-gate.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement gate and tests with broken fixtures.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- GateResult { pass, blocking[], warnings[] }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Validation tool error -> fail closed

### 5c. Security considerations
- Fail closed.

## 6. Dependencies

- Phase dependencies: Phase 10.2 — Automated draft production; Phase 6.5 — Technical quality validation.
- Phases that depend on this one: Phase 10.4.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Gate tests

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Invalid renders never reach approval queue

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Automated validation

## 10. Completion report (template — fill in with real results)

```
Phase 10.3 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 10.4
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 10.4 — Approval-gated publishing** (`PHASE_10_04.md`).
- This phase provides to dependents: Automated validation.
- Dependents will assume: Phase 10.4 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
