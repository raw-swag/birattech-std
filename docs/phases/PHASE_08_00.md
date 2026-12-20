# Phase 8.0 — Content approval workflow

> **Group:** Phase 8 — Scheduling and approval
> **Status:** pending
> **Depends on:** Phase 7.6
> **Executed by command:** `Execute Phase 8.0` (also `Execute Phase 8`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement approval states and review UI for posts (draft -> pending approval -> approved/rejected).

## 2. Scope

**In scope**
- posts approval state machine with approvals audit rows
- Review screen: video player, caption, hashtags, validation report, checklist, approve/reject with note
- Rules: only approved + validated posts schedulable/publishable
- Dashboard "awaiting approval" count from real data

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Single-user: approver = user; still model actor for audit and future Autopilot distinction (actor=system cannot approve unless explicit autopilot rule in 10.5).

## 4. Files and modules involved

**Inspect first**
- src/main/db/schema/posts.ts

**Create**
- src/main/features/calendar/approval.ts
- src/renderer/features/calendar/Review.tsx
- tests/unit/approval-machine.test.ts

**Modify**
- src/renderer/features/dashboard/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement machine with illegal-transition tests.
2. UI with confirmation on approve.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Transitions: draft->pending_approval->approved|rejected; approved->draft (edit invalidates)

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Editing approved content resets approval (version lock rules in 8.1)

### 5c. Security considerations
- System actor blocked from approving (test).

## 6. Dependencies

- Phase dependencies: Phase 7.6 — Manual publishing fallback; close Phase 7.
- Phases that depend on this one: Phase 8.1.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- State machine tests; component tests

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Unapproved posts cannot be scheduled/published (tested at service layer)

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Approval workflow

## 10. Completion report (template — fill in with real results)

```
Phase 8.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 8.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 8.1 — Version locking** (`PHASE_08_01.md`).
- This phase provides to dependents: Approval workflow.
- Dependents will assume: Phase 8.1 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
