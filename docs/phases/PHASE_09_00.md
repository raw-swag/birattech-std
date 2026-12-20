# Phase 9.0 — Instagram Insights integration

> **Group:** Phase 9 — Analytics and growth intelligence
> **Status:** pending
> **Depends on:** Phase 8.6
> **Executed by command:** `Execute Phase 9.0` (also `Execute Phase 9`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Fetch real media and insights data through the verified official API.

## 2. Scope

**In scope**
- Media listing sync for the connected account (incremental)
- Reel insights retrieval per verified metrics list and availability windows
- Sync job with rate-limit awareness, resumable, manual "Sync now" and optional periodic sync while app is running
- Raw responses summarized (redacted) for debugging; unavailable metrics recorded as unavailable (never zero-filled)

**Out of scope (do NOT build in this phase)**
- Dashboards (9.2)

## 3. Architecture decisions

- Metric availability map derived from INSTAGRAM_NOTES.md (VERIFY again at start of phase since APIs change).

## 4. Files and modules involved

**Inspect first**
- docs/INSTAGRAM_NOTES.md
- src/main/features/instagram/client.ts

**Create**
- src/main/features/analytics/sync.ts
- src/main/db/schema/analytics.ts
- tests/integration/insights-sync-mock.test.ts

**Modify**
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Re-verify insight endpoints/metrics; update notes.
2. Implement sync with mock; test pagination, partial failures, metric unavailable cases.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- MetricValue { name, value|null, available: boolean, periodStart?, periodEnd? }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Permission missing -> guidance to reconnect with required scopes

### 5c. Security considerations
- Token handling via provider.

## 6. Dependencies

- Phase dependencies: Phase 8.6 — Notification system; close Phase 8.
- Phases that depend on this one: Phase 9.1.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Mock sync tests incl. rate limit and null metrics

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] No metric is ever fabricated; null stays null in DB and UI

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Insights sync

## 10. Completion report (template — fill in with real results)

```
Phase 9.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 9.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 9.1 — Metric normalization and historical storage** (`PHASE_09_01.md`).
- This phase provides to dependents: Insights sync.
- Dependents will assume: Phase 9.1 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
