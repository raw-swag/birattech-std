# Phase 7.5 — Publication tracking and error handling

> **Group:** Phase 7 — Instagram integration
> **Status:** pending
> **Depends on:** Phase 7.4
> **Executed by command:** `Execute Phase 7.5`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Full publication history, error taxonomy mapping, diagnostics and recovery actions.

## 2. Scope

**In scope**
- Publication history UI with attempt timeline and raw (redacted) request/response summaries
- Error taxonomy mapped to guidance (auth, permissions, media format, rate limit, transient, unknown)
- Retry controls respecting idempotency; "check remote status" action
- Notifications on failure
- Sync of media id -> ig_media table for analytics (stub-free: only stores what API returns)

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Error mapper table-driven from INSTAGRAM_NOTES.md.

## 4. Files and modules involved

**Inspect first**
- src/main/features/instagram/publish/*

**Create**
- src/main/features/instagram/errors.ts
- src/renderer/features/instagram/History.tsx
- tests/unit/instagram-errors.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement mapper with tests from documented error codes.
2. Build history UI with filters.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- PublishError { category, retryable, userMessage, technical }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Unknown errors preserved verbatim (redacted) for support

### 5c. Security considerations
- Redaction on stored summaries.

## 6. Dependencies

- Phase dependencies: Phase 7.4 — Reel publishing.
- Phases that depend on this one: Phase 7.6, Phase 8.5.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Mapper unit tests; UI component tests

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Every failure path shows a human-readable cause and next step

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Tracking/errors

## 10. Completion report (template — fill in with real results)

```
Phase 7.5 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 7.6
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 7.6 — Manual publishing fallback; close Phase 7** (`PHASE_07_06.md`).
- This phase provides to dependents: Tracking/errors.
- Dependents will assume: Phase 7.6, Phase 8.5 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
