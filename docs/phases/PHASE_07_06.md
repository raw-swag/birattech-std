# Phase 7.6 — Manual publishing fallback; close Phase 7

> **Group:** Phase 7 — Instagram integration
> **Status:** pending
> **Depends on:** Phase 7.5
> **Executed by command:** `Execute Phase 7.6`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Provide complete manual export-and-post workflow for when API/hosting is unavailable; close Phase 7.

## 2. Scope

**In scope**
- Manual publish package: video file + caption + hashtags + checklist (copy buttons, open folder)
- Mark as manually published with date/permalink (optional) so history/analytics linking remains possible
- UI messaging: why manual (not configured / API unavailable)
- Phase 7 closing audit

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- posts.publish_mode=manual shares the same approval/scheduling states; reminder notification instead of auto-publish.

## 4. Files and modules involved

**Inspect first**
- src/main/features/instagram/*

**Create**
- src/main/features/instagram/manual.ts
- src/renderer/features/instagram/ManualPublish.tsx
- tests/integration/manual-publish.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement and test; verify copy/export flows.
2. Run full regression for Phase 7 with mocks.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: publish:prepareManual, publish:markManual

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Output file missing -> re-render prompt

### 5c. Security considerations
- Export copies from validated render only.

## 6. Dependencies

- Phase dependencies: Phase 7.5 — Publication tracking and error handling.
- Phases that depend on this one: Phase 8.0.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Integration tests; e2e manual publish flow

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] A user with no Meta setup can still produce, export and track a post
- [ ] Phase 7 complete report

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Phase 7 complete

## 10. Completion report (template — fill in with real results)

```
Phase 7.6 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 8.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 8.0 — Content approval workflow** (`PHASE_08_00.md`).
- This phase provides to dependents: Phase 7 complete.
- Dependents will assume: Phase 8.0 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
