# Phase 9.6 — Boost Advisor; close Phase 9

> **Group:** Phase 9 — Analytics and growth intelligence
> **Status:** pending
> **Depends on:** Phase 9.5
> **Executed by command:** `Execute Phase 9.6`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement Module 15: recommend promotion candidates with experiment design and risk warnings, never spending money.

## 2. Scope

**In scope**
- Candidate scoring from performance relative to own history + goals
- Assessment output: reason, objective suggestion, audience considerations, budget range (user-set currency, guidance only, labelled as suggestion not forecast), metrics to monitor, experiment design (hypothesis, duration, success criteria), risks
- Explicit user decision record (approve/decline) — approval merely records intent; any actual ad action is performed by the user in Meta tools; no ad API integration in this phase
- Boost-related policy notes verified from Meta docs (VERIFY) and shown as caveats
- Phase 9 closing audit

**Out of scope (do NOT build in this phase)**
- Ad execution (explicitly out of scope)

## 3. Architecture decisions

- No code path can create ads; add a test asserting no ad-related endpoints are referenced in the Instagram client.

## 4. Files and modules involved

**Inspect first**
- src/main/features/growth/*

**Create**
- src/main/features/boost/*
- src/renderer/features/growth/Boost.tsx
- tests/unit/boost-scoring.test.ts
- tests/security/no-ad-endpoints.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement scoring + assessment generation + validation.
2. Write static test scanning for ad-spend endpoints.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- BoostAssessment per DATABASE_DESIGN boost_assessments

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Insufficient data -> no recommendation

### 5c. Security considerations
- No ad spend capability; test enforces.

## 6. Dependencies

- Phase dependencies: Phase 9.5 — Growth recommendations (Growth Advisor).
- Phases that depend on this one: Phase 10.0.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Scoring tests; static scan test; full `check`

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Advisor never executes spend
- [ ] Phase 9 complete report

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Phase 9 complete

## 10. Completion report (template — fill in with real results)

```
Phase 9.6 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 10.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 10.0 — Automation rules engine** (`PHASE_10_00.md`).
- This phase provides to dependents: Phase 9 complete.
- Dependents will assume: Phase 10.0 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
