# Phase 7.1 — OAuth and account connection

> **Group:** Phase 7 — Instagram integration
> **Status:** pending
> **Depends on:** Phase 7.0
> **Executed by command:** `Execute Phase 7.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement the verified OAuth flow, account connection, disconnect and reconnect.

## 2. Scope

**In scope**
- App credentials entry (app id/secret) stored via secrets service
- Authorization via system browser; redirect capture per verified strategy (loopback server on ephemeral port or custom protocol); `state` validation (+PKCE if supported)
- Token exchange in main; account info fetch; ig_accounts record
- Connection UI: status, account name/type, permissions granted, expiry, Reconnect/Disconnect
- Disconnect: delete tokens, optionally revoke if API supports (per notes)

**Out of scope (do NOT build in this phase)**
- Publishing

## 3. Architecture decisions

- Loopback server binds 127.0.0.1 only, one-shot, with timeout; only active during auth.

## 4. Files and modules involved

**Inspect first**
- docs/INSTAGRAM_NOTES.md
- src/main/core/secrets.ts

**Create**
- src/main/features/instagram/{oauth,client,accounts,http}.ts
- src/main/db/schema/instagram.ts
- src/shared/ipc/instagram.ts
- src/renderer/features/instagram/*
- tests/integration/instagram-oauth-mock.test.ts

**Modify**
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement HTTP wrapper with timeout, retry-safe policy (no blind retry of POST), error mapping, secret redaction in logs.
2. Build a mock Graph server for tests mirroring documented shapes.
3. Manual live test only if user supplies credentials; report truthfully.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: instagram:getStatus, instagram:startConnect, instagram:disconnect (no token ever returned)

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- State mismatch, user denied, expired code, account not professional -> specific messages

### 5c. Security considerations
- Tokens only in main; redirect server hardened; no token in URLs logged.

## 6. Dependencies

- Phase dependencies: Phase 7.0 — Meta developer configuration and API verification.
- Phases that depend on this one: Phase 7.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Mock OAuth tests incl. CSRF state mismatch; log redaction test with fake tokens

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Connect/disconnect works against mock; live flow documented as verified only if actually performed

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Account connection

## 10. Completion report (template — fill in with real results)

```
Phase 7.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 7.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 7.2 — Secure token handling and refresh** (`PHASE_07_02.md`).
- This phase provides to dependents: Account connection.
- Dependents will assume: Phase 7.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
