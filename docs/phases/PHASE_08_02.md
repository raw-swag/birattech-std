# Phase 8.2 — Calendar interface

> **Group:** Phase 8 — Scheduling and approval
> **Status:** pending
> **Depends on:** Phase 8.1, Phase 3.3
> **Executed by command:** `Execute Phase 8.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement the Publishing Calendar UI (Module 12): month/week/day views, drafts, scheduled, failed, published.

## 2. Scope

**In scope**
- Calendar views with timezone from settings (default Asia/Kolkata) and DST-safe handling via a verified date library (VERIFY, e.g. date-fns-tz or Temporal polyfill)
- Drag to reschedule, create post from approved render, unschedule
- Status colors + legend, filters, side drawer details
- Persistent "Computer must be running for local scheduled publication" banner with details
- Content calendar plan items (3.3) can be converted to drafts

**Out of scope (do NOT build in this phase)**
- Scheduler engine (8.3)

## 3. Architecture decisions

- Store UTC epoch + IANA tz; render conversions in one `time/zone.ts` module with tests.

## 4. Files and modules involved

**Inspect first**
- src/main/db/schema/posts.ts

**Create**
- src/shared/time/zone.ts
- src/renderer/features/calendar/{Calendar,Week,Day,Month,PostDrawer}.tsx
- tests/unit/zone.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement zone utilities with tests incl. DST transitions of other zones and IST (no DST).
2. Build views with virtualization where needed.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: calendar:range, calendar:schedule, calendar:reschedule, calendar:unschedule

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Scheduling in past blocked unless "publish now"
- Overlap warnings for same-time posts

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 8.1 — Version locking; Phase 3.3 — Idea generation and scoring.
- Phases that depend on this one: Phase 8.3, Phase 10.1.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Zone tests; component tests; e2e scheduling

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Posts appear at correct local times in IST and one other timezone setting
- [ ] Banner always visible on calendar

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Calendar UI

## 10. Completion report (template — fill in with real results)

```
Phase 8.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 8.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 8.3 — Local scheduler** (`PHASE_08_03.md`).
- This phase provides to dependents: Calendar UI.
- Dependents will assume: Phase 8.3, Phase 10.1 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
