# Phase 7.2 — Secure token handling and refresh

> **Group:** Phase 7 — Instagram integration
> **Status:** pending
> **Depends on:** Phase 7.1
> **Executed by command:** `Execute Phase 7.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Manage token lifecycle: expiry tracking, refresh, revocation detection and reconnect prompts.

## 2. Scope

**In scope**
- Expiry tracking, proactive refresh job per verified rules
- Detect invalid/revoked tokens on API errors -> status `expired/revoked` + notification
- Single-flight refresh (no concurrent refresh races)
- Token storage format versioning in secrets
- Audit test that tokens never reach renderer/logs/DB plaintext

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Token provider abstraction used by client: `getAccessToken()` triggers refresh if needed.

## 4. Files and modules involved

**Inspect first**
- src/main/features/instagram/*

**Create**
- src/main/features/instagram/tokens.ts
- tests/integration/token-refresh.test.ts
- tests/security/no-token-leak.test.ts

**Modify**
- src/main/features/instagram/client.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement and test with fake clock.
2. Write leak test scanning log output, IPC responses (via instrumentation) and DB dump for known fake token strings.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- AccountStatus: connected | needs_reconnect | disconnected

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Refresh failure -> needs_reconnect, scheduled posts paused with warning

### 5c. Security considerations
- Leak test mandatory.

## 6. Dependencies

- Phase dependencies: Phase 7.1 — OAuth and account connection.
- Phases that depend on this one: Phase 7.3.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Fake-clock refresh tests, race test, leak test

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Leak test passes
- [ ] Concurrent calls trigger one refresh

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Token lifecycle

## 10. Completion report (template — fill in with real results)

```
Phase 7.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 7.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 7.3 — Media hosting / upload strategy** (`PHASE_07_03.md`).
- This phase provides to dependents: Token lifecycle.
- Dependents will assume: Phase 7.3 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
