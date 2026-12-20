# Phase 7.4 — Reel publishing

> **Group:** Phase 7 — Instagram integration
> **Status:** pending
> **Depends on:** Phase 7.3, Phase 6.6
> **Executed by command:** `Execute Phase 7.4`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Publish reels through the verified official flow with idempotency and duplicate protection.

## 2. Scope

**In scope**
- Pre-publish checks: approved render, validation passed, caption limits, account status, constraints from notes
- Publish state machine: staged -> container_created -> processing (poll) -> ready -> published | failed, persisted per step
- Idempotency: unique key per (post, content_version); before any retry, query remote state/container; never create a second container for a published post
- Polling with backoff and max wait; resume after app restart
- Permalink/media id stored; publication history record
- Publish-now UI with explicit confirmation summary

**Out of scope (do NOT build in this phase)**
- Scheduling (Phase 8)

## 3. Architecture decisions

- The publisher consumes `posts` + `publish_attempts`; scheduler (8.3) will call the same service.

## 4. Files and modules involved

**Inspect first**
- docs/INSTAGRAM_NOTES.md

**Create**
- src/main/features/instagram/publish/{service,stateMachine,checks}.ts
- src/main/db/schema/posts.ts
- src/renderer/features/instagram/PublishDialog.tsx
- tests/integration/publish-statemachine.test.ts

**Modify**
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Model state machine and test every transition including crash-after-each-step recovery.
2. Test duplicate protection: simulate timeout after publish call -> retry checks remote and does not double-post.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: publish:now, publish:getState; events: publish:progress

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Container processing error -> failure with Meta error details, actionable text
- Rate limit -> deferred state

### 5c. Security considerations
- Confirmation required; no background publish without approval flags (see 8.0).

## 6. Dependencies

- Phase dependencies: Phase 7.3 — Media hosting / upload strategy; Phase 6.6 — Render history, output interface and recovery; close Phase 6.
- Phases that depend on this one: Phase 7.5, Phase 8.3.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- State machine + failure injection against mock Graph; duplicate-publish test is mandatory

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Duplicate publication impossible in all injected failure scenarios
- [ ] Live publish performed only on explicit user instruction and reported truthfully

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Publisher

## 10. Completion report (template — fill in with real results)

```
Phase 7.4 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 7.5
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 7.5 — Publication tracking and error handling** (`PHASE_07_05.md`).
- This phase provides to dependents: Publisher.
- Dependents will assume: Phase 7.5, Phase 8.3 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
