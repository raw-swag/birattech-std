# Phase 1.4 — SQLite setup and migrations

> **Group:** Phase 1 — Application foundation
> **Status:** pending
> **Depends on:** Phase 1.3
> **Executed by command:** `Execute Phase 1.4`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Introduce SQLite with Drizzle, migration runner with automatic backups, repository pattern, and the first tables (settings, secrets, activity log, jobs skeleton).

## 2. Scope

**In scope**
- DB client (better-sqlite3 or node:sqlite — decide via spike, record in DECISIONS.md D-002)
- WAL, foreign_keys, busy_timeout pragmas
- drizzle schema for app_settings, app_state, secrets, activity_log, jobs
- drizzle-kit migration generation + runtime migrator
- Pre-migration backup + backup retention
- Repository base + settings repository
- safeStorage-backed secret service
- Electron-rebuild/packaging compatibility check of native module

**Out of scope (do NOT build in this phase)**
- Domain tables (later phases)
- Settings UI

## 3. Architecture decisions

- Spike: install chosen driver, run on Electron ABI, confirm electron-builder rebuilds it; if it fails, switch driver and document.
- DB access only from main; renderer via IPC.
- All repositories return plain typed objects; Zod parse on JSON columns.

## 4. Files and modules involved

**Inspect first**
- docs/DATABASE_DESIGN.md
- src/main/core/paths.ts

**Create**
- drizzle.config.ts
- src/main/db/client.ts
- src/main/db/migrate.ts
- src/main/db/schema/core.ts
- src/main/db/repositories/settings.ts
- src/main/core/secrets.ts
- drizzle/0000_*.sql
- tests/integration/db-migrate.test.ts
- tests/integration/secrets.test.ts

**Modify**
- src/main/index.ts
- docs/DATABASE_DESIGN.md (actual schema)
- package.json

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Run driver spike and record result.
2. Create schema + generate first migration; commit SQL.
3. Implement startup: open DB -> backup if pending migrations -> migrate -> verify integrity (`PRAGMA integrity_check` quick) -> expose handle.
4. Implement secrets service: encrypt/decrypt with safeStorage; if unavailable (`isEncryptionAvailable()` false) refuse to store secrets and surface a clear error (no plaintext fallback).
5. Implement activity_log writer used later by dashboard.
6. Add integration tests on temp DB files; test migrating an empty DB and a backup being created.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `Db` type exported from client; `withTransaction(fn)` helper
- Secret API (main only): `secrets.set(name, value)`, `secrets.get(name)`, `secrets.delete(name)`

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Corrupt DB: offer restore from latest backup dialog (implemented minimally here, tested)
- Migration failure: roll back, keep backup, show error with log path, do not start in half-migrated state

### 5c. Security considerations
- Secrets never returned over IPC; no secret value in logs; safeStorage unavailable => feature disabled not plaintext.

## 6. Dependencies

- Phase dependencies: Phase 1.3 — Global state, configuration and logging.
- Phases that depend on this one: Phase 1.5.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Integration: fresh migrate; migrate-with-backup; simulated failing migration leaves DB intact; secrets roundtrip (mock safeStorage in unit/integration, real in manual check on Windows noted honestly)
- typecheck, lint, build, packaged-build rebuild check if possible

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] App creates DB at first start and reopens it
- [ ] Backup created before a migration
- [ ] Native module loads in the built Electron app
- [ ] Settings repo CRUD tested

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Working persistence layer
- Updated DATABASE_DESIGN.md with real schema

## 10. Completion report (template — fill in with real results)

```
Phase 1.4 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 1.5
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 1.5 — Local project persistence and recovery** (`PHASE_01_05.md`).
- This phase provides to dependents: Working persistence layer; Updated DATABASE_DESIGN.md with real schema.
- Dependents will assume: Phase 1.5 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
