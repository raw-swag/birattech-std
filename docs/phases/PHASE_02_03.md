# Phase 2.3 — Asset Library

> **Group:** Phase 2 — Brand and asset management
> **Status:** pending
> **Depends on:** Phase 2.2
> **Executed by command:** `Execute Phase 2.3`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Deliver the Asset Library UI (Module 6): browse, import, preview and manage assets with folders.

## 2. Scope

**In scope**
- Grid/list views with virtualization
- Import by dialog and drag-and-drop
- Preview panel (image, video player, audio player with waveform, font sample)
- Folders (create/rename/move/delete), multi-select actions
- Safe delete flow showing usages; trash view with restore/purge
- Missing-file detection for referenced assets with relink action

**Out of scope (do NOT build in this phase)**
- Tags/search/FTS (2.4)
- Usage tracking population from editor (Phase 4) — table exists, reads supported

## 3. Architecture decisions

- Virtualized list via a verified library (VERIFY e.g. @tanstack/react-virtual).
- Selection and view state in a feature store.

## 4. Files and modules involved

**Inspect first**
- src/main/features/assets/*

**Create**
- src/main/db/schema/asset-folders.ts
- src/main/features/assets/{folders,delete,relink}.ts
- src/shared/ipc/assets.ts
- src/renderer/features/assets/*

**Modify**
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Add folder tables + repository.
2. Build UI with loading skeletons, empty/error states.
3. Implement safe delete: compute usages; if used, require explicit confirmation listing projects; originals-in-place (referenced mode) never deleted from disk — only unregistered.
4. Implement relink flow with hash verification.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: assets:list(filter,cursor), assets:move, folders:*, assets:trash, assets:restore, assets:purge, assets:relink

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Purge of file in use by a running render blocked
- Relink hash mismatch -> warn but allow

### 5c. Security considerations
- Purge deletes only inside workspace trash path; verify canonical path prefix before unlink.

## 6. Dependencies

- Phase dependencies: Phase 2.2 — Local media storage.
- Phases that depend on this one: Phase 2.4.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Integration: folder ops, trash/restore/purge, referenced-asset delete does not touch original file
- Component tests: selection, confirm dialogs
- E2E: import 3 fixtures, move to folder, delete, restore

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Library handles 5,000 synthetic asset rows smoothly (virtualized; measured and recorded)
- [ ] No file outside workspace trash can be deleted by the app

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Asset Library

## 10. Completion report (template — fill in with real results)

```
Phase 2.3 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 2.4
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 2.4 — Metadata, tagging, search and previews** (`PHASE_02_04.md`).
- This phase provides to dependents: Asset Library.
- Dependents will assume: Phase 2.4 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
