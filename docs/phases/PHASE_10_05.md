# Phase 10.5 — Optional controlled Autopilot; close Phase 10

> **Group:** Phase 10 — Guarded automation
> **Status:** pending
> **Depends on:** Phase 10.4
> **Executed by command:** `Execute Phase 10.5`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Provide opt-in, tightly limited Autopilot for users who deliberately enable it, with strong safeguards and kill switch.

## 2. Scope

**In scope**
- Autopilot disabled by default; enabling requires explicit multi-step consent screen stating risks and the local-PC limitation
- Limits: max posts/day/week, allowed content types, required validation pass, required template/brand-check pass, restricted time windows, never ads
- Policy: Autopilot may auto-approve only items meeting all configured criteria; each auto-approval recorded with actor=system and criteria snapshot
- Kill switch (one click + global shortcut), automatic disable after N consecutive failures, daily digest notification
- Phase 10 closing audit

**Out of scope (do NOT build in this phase)**
- Ad spend
- Engagement manipulation

## 3. Architecture decisions

- Autopilot checks occur at service layer immediately before scheduling and again before publish.

## 4. Files and modules involved

**Inspect first**
- src/main/features/automation/*

**Create**
- src/main/features/automation/autopilot.ts
- src/renderer/features/automation/Autopilot.tsx
- tests/integration/autopilot-limits.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement limits and tests (limit exceeded, validation failed, kill switch mid-run).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- AutopilotPolicy per DATABASE_DESIGN autopilot_settings.limits

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Any anomaly -> disable and notify

### 5c. Security considerations
- Default off; audit log immutable-ish (append-only table in app code).

## 6. Dependencies

- Phase dependencies: Phase 10.4 — Approval-gated publishing.
- Phases that depend on this one: Phase 11.0.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Limits/kill-switch tests; full regression `check`

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Autopilot off after fresh install
- [ ] Limits enforced in tests
- [ ] Phase 10 complete report

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Phase 10 complete

## 10. Completion report (template — fill in with real results)

```
Phase 10.5 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 11.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 11.0 — Full regression testing** (`PHASE_11_00.md`).
- This phase provides to dependents: Phase 10 complete.
- Dependents will assume: Phase 11.0 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
