# Phase 4.9 — Project recovery and editor hardening

> **Group:** Phase 4 — Video editor core
> **Status:** pending
> **Depends on:** Phase 4.8
> **Executed by command:** `Execute Phase 4.9`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Complete recovery scenarios and harden the editor; close Phase 4 with a real usability pass.

## 2. Scope

**In scope**
- Recovery UI: compare autosave vs saved, restore snapshot browser
- Missing media relink inside project (batch relink by folder search + hash match)
- Project validation panel before render
- Keyboard shortcut map complete (play, split, delete, undo, zoom, snap, nudge)
- Editor e2e suite covering core flows
- Phase 4 closing audit incl. performance measurements with a 60-clip project

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- n/a

## 4. Files and modules involved

**Inspect first**
- src/renderer/features/editor/*

**Create**
- src/renderer/features/editor/recovery/*
- tests/e2e/editor-core.spec.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement relink flows with tests.
2. Run e2e suite; fix defects found.
3. Record performance and known limits in TEST_STATUS.md.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- n/a

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Unrecoverable project -> export raw JSON for support

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 4.8 — Undo, redo and autosave.
- Phases that depend on this one: Phase 5.0.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Full e2e editor suite, full `check`, build

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Core editing flows work end-to-end without console errors
- [ ] Phase 4 complete report

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Phase 4 complete

## 10. Completion report (template — fill in with real results)

```
Phase 4.9 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 5.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 5.0 — Template system** (`PHASE_05_00.md`).
- This phase provides to dependents: Phase 4 complete.
- Dependents will assume: Phase 5.0 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
