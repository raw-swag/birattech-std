# Phase 1.3 — Global state, configuration and logging

> **Group:** Phase 1 — Application foundation
> **Status:** pending
> **Depends on:** Phase 1.2
> **Executed by command:** `Execute Phase 1.3`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Add the structured logger, resolved paths/config service, Zustand store conventions, and global error handling.

## 2. Scope

**In scope**
- Logger in main (rotating files, levels, redaction of secrets/tokens) and renderer->main log bridge
- Paths service (app data, logs, workspace default) with Windows-safe handling
- Config service (typed, Zod) reading environment + defaults (settings persistence arrives in 1.4/1.6)
- Zustand store conventions + `useAppStore` (UI prefs only) + devtools in dev
- Uncaught exception / unhandledRejection handlers, renderer crash handling, "Open logs folder" action
- Log viewer panel (read last N lines) in a dev/diagnostics screen

**Out of scope (do NOT build in this phase)**
- SQLite
- Settings UI

## 3. Architecture decisions

- Choose logger (pino or electron-log; VERIFY maintenance + licence) and record D-00x.
- Redaction: key-based (token, secret, authorization, password, access_token) and pattern-based for long bearer strings; unit-tested.

## 4. Files and modules involved

**Inspect first**
- src/main/index.ts
- src/shared/errors.ts

**Create**
- src/main/core/logger.ts
- src/main/core/redact.ts
- src/main/core/paths.ts
- src/main/core/config.ts
- src/shared/ipc/logs.ts
- src/renderer/stores/appStore.ts
- src/renderer/features/diagnostics/*
- tests/unit/redact.test.ts
- tests/unit/paths.test.ts

**Modify**
- src/main/index.ts
- src/main/ipc/register.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement logger with daily rotation and size cap; log format JSON lines with timestamp, level, scope, correlationId.
2. Implement redaction and test with realistic token strings and nested objects.
3. Resolve and create directories on startup with explicit error reporting.
4. Add logs IPC: `logs:tail`, `logs:openFolder` (opens only the logs dir).
5. Add global handlers; ensure the app shows an error dialog on fatal startup failure rather than silently exiting.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Log levels: trace/debug/info/warn/error/fatal
- Store convention: one store per domain; selectors; no cross-store mutation

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Log directory not writable -> fallback to temp + visible warning
- Rotation failure never crashes app

### 5c. Security considerations
- No secret/token in logs (tested); log viewer reads only from logs dir with path canonicalization.

## 6. Dependencies

- Phase dependencies: Phase 1.2 — Application navigation and design system.
- Phases that depend on this one: Phase 1.4.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- redact unit tests incl. nested/array/case variants
- paths tests with Windows-style path inputs (pure function tests)
- Integration: write logs, rotate by size, tail via IPC
- typecheck, lint, build

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] A deliberately logged fake token appears redacted in the file
- [ ] Fatal error shows dialog and logs
- [ ] Logs openable from UI

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Logger
- Config service
- Diagnostics screen

## 10. Completion report (template — fill in with real results)

```
Phase 1.3 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 1.4
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 1.4 — SQLite setup and migrations** (`PHASE_01_04.md`).
- This phase provides to dependents: Logger; Config service; Diagnostics screen.
- Dependents will assume: Phase 1.4 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
