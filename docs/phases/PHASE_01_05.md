# Phase 1.5 — Local project persistence and recovery

> **Group:** Phase 1 — Application foundation
> **Status:** pending
> **Depends on:** Phase 1.4
> **Executed by command:** `Execute Phase 1.5`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement project records, versioned project.json files, atomic saves, rolling snapshots, crash-safe recovery and project list UI (no editor yet).

## 2. Scope

**In scope**
- projects + project_snapshots tables
- Workspace folder structure creation
- Project schema v1 (Zod) with minimal valid timeline container (tracks empty) in src/shared/schemas/project.ts
- Atomic write (tmp + fsync + rename), rolling autosave snapshots, manual backups
- Dirty-exit detection (`last_clean_exit`) and recovery prompt listing recoverable projects
- Project list UI: create, rename, duplicate, archive, delete-to-trash with confirmation, open (opens placeholder editor route)

**Out of scope (do NOT build in this phase)**
- Timeline content/editing (Phase 4)

## 3. Architecture decisions

- project.json is canonical; DB row is index. On mismatch, file wins and DB is repaired at startup scan.
- Schema migrations as pure functions `migrateProject(json, fromVersion)` with tests per version.

## 4. Files and modules involved

**Inspect first**
- src/main/db/*
- src/main/core/paths.ts

**Create**
- src/shared/schemas/project.ts
- src/shared/schemas/project-migrations.ts
- src/main/db/schema/projects.ts
- src/main/features/projects/{service,repository,files,recovery}.ts
- src/shared/ipc/projects.ts
- src/renderer/features/projects/*
- tests/unit/project-schema.test.ts
- tests/integration/project-persistence.test.ts

**Modify**
- src/main/ipc/register.ts
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement file helpers with Windows-safe names (no reserved names, length limits, unicode).
2. Implement save with optimistic revision counter to detect stale writes.
3. Implement snapshot rotation (keep N autosaves + manual).
4. Implement crash simulation test: kill during write must leave previous valid file.
5. Build UI with empty/loading/error states and confirmation dialogs.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: projects:list, projects:create, projects:rename, projects:duplicate, projects:archive, projects:trash, projects:restore, projects:open, projects:recoveryScan, projects:recover

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Corrupt project.json -> try latest valid snapshot, else mark unrecoverable with details
- Disk full -> surface error, keep previous version

### 5c. Security considerations
- All paths derived from project ids, never from renderer-supplied paths.

## 6. Dependencies

- Phase dependencies: Phase 1.4 — SQLite setup and migrations.
- Phases that depend on this one: Phase 1.6.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Atomic-write crash test, snapshot rotation, migration fn tests, IPC validation tests
- Manual: create 3 projects, force-kill app mid-edit (simulated save), reopen, see recovery prompt

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Projects survive restarts
- [ ] Corrupt file recovery works from snapshot
- [ ] Delete moves to trash and is restorable

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Project persistence
- Project list UI

## 10. Completion report (template — fill in with real results)

```
Phase 1.5 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 1.6
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 1.6 — Application settings and initial onboarding** (`PHASE_01_06.md`).
- This phase provides to dependents: Project persistence; Project list UI.
- Dependents will assume: Phase 1.6 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
