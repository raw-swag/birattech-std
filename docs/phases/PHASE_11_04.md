# Phase 11.4 — Recovery and backup testing

> **Group:** Phase 11 — Quality, performance and production readiness
> **Status:** pending
> **Depends on:** Phase 11.0
> **Executed by command:** `Execute Phase 11.4`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Prove recovery: crash during edit/render/publish/migration, DB corruption, restore from backup.

## 2. Scope

**In scope**
- Fault-injection tests: kill at random points in save/render/publish/scheduler
- DB backup automation (daily + before migration) with retention and restore UI
- Workspace export/import (full backup bundle: DB + projects + brand, optionally assets)
- Disaster recovery documentation

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- n/a

## 4. Files and modules involved

**Inspect first**
- src/main/db/*
- src/main/features/projects/*

**Create**
- src/main/features/backup/*
- tests/integration/fault-injection.test.ts
- docs/RECOVERY.md

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement backup/restore; run fault-injection matrix; fix gaps.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Backup bundle manifest with version + checksums

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Restore validates checksums before overwrite; keeps pre-restore copy

### 5c. Security considerations
- Backups exclude plaintext secrets (secrets are DPAPI-bound; document that restoring to another machine requires reconnecting)

## 6. Dependencies

- Phase dependencies: Phase 11.0 — Full regression testing.
- Phases that depend on this one: Phase 11.6.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Fault matrix results recorded

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] No data loss in tested fault scenarios beyond documented autosave interval

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Backup/recovery

## 10. Completion report (template — fill in with real results)

```
Phase 11.4 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 11.5
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 11.5 — Security review** (`PHASE_11_05.md`).
- This phase provides to dependents: Backup/recovery.
- Dependents will assume: Phase 11.6 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
