# Phase 4.8 — Undo, redo and autosave

> **Group:** Phase 4 — Video editor core
> **Status:** pending
> **Depends on:** Phase 4.6, Phase 4.7
> **Executed by command:** `Execute Phase 4.8`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Wire history, autosave and unsaved-state handling into the editor with robust persistence.

## 2. Scope

**In scope**
- Undo/redo UI + shortcuts + history list (optional)
- Autosave debounced (e.g. 2–5 s idle, configurable) via atomic save API; save status indicator
- Manual save and "Save snapshot"
- Optimistic revision conflict handling (two windows prevented by single-instance)
- Close-with-unsaved handling
- Usage tracking hook invoked on save

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Autosave writes to autosave snapshot slot + canonical file on explicit/idle save policy: decision documented (default: canonical file updated on every idle autosave; snapshots rotated every N minutes).

## 4. Files and modules involved

**Inspect first**
- src/main/features/projects/*

**Create**
- src/renderer/features/editor/engine/autosave.ts
- tests/integration/autosave.test.ts

**Modify**
- src/main/features/projects/service.ts
- src/renderer/stores/editorStore.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement save queue (serialized) with retry/backoff and error toast.
2. Simulate failure paths in tests.
3. Ensure memory bounded history (max entries; configurable).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Save status: saved | dirty | saving | error

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Save failure keeps dirty flag and retries; app prevents silent data loss on exit

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 4.6 — Text and overlays, properties panel; Phase 4.7 — Audio editing.
- Phases that depend on this one: Phase 4.9.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Integration: rapid edits produce serialized saves; failure injection; history cap test

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Kill app after edit + idle -> reopen shows edit
- [ ] Undo stack survives within session; cap enforced

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Autosave/undo

## 10. Completion report (template — fill in with real results)

```
Phase 4.8 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 4.9
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 4.9 — Project recovery and editor hardening** (`PHASE_04_09.md`).
- This phase provides to dependents: Autosave/undo.
- Dependents will assume: Phase 4.9 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
