# Phase 10.4 — Approval-gated publishing

> **Group:** Phase 10 — Guarded automation
> **Status:** pending
> **Depends on:** Phase 10.3, Phase 8.6
> **Executed by command:** `Execute Phase 10.4`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Allow automations to schedule posts only after explicit user approval of the exact content version.

## 2. Scope

**In scope**
- Automation action `schedule_post` that requires approved+locked version
- Review inbox consolidating pending approvals from automations
- Bulk approve with per-item confirmation summary (no blind "approve all" without listing items)
- Audit trail

**Out of scope (do NOT build in this phase)**
- Autopilot (10.5)

## 3. Architecture decisions

- Reuse 8.x services; no new publish path.

## 4. Files and modules involved

**Inspect first**
- src/main/features/calendar/*

**Create**
- src/main/features/automation/schedulePost.ts
- src/renderer/features/automation/Inbox.tsx
- tests/integration/gated-publish.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement and test that unapproved content can never be scheduled via automation.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- n/a

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Approval invalidated by edit -> removed from schedule

### 5c. Security considerations
- Gate enforced at service layer (not only UI).

## 6. Dependencies

- Phase dependencies: Phase 10.3 — Automated technical validation; Phase 8.6 — Notification system; close Phase 8.
- Phases that depend on this one: Phase 10.5.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Negative tests: automation attempts to schedule unapproved -> rejected

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] No automation can publish without prior explicit approval

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Gated automation

## 10. Completion report (template — fill in with real results)

```
Phase 10.4 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 10.5
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 10.5 — Optional controlled Autopilot; close Phase 10** (`PHASE_10_05.md`).
- This phase provides to dependents: Gated automation.
- Dependents will assume: Phase 10.5 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
