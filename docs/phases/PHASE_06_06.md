# Phase 6.6 — Render history, output interface and recovery; close Phase 6

> **Group:** Phase 6 — Rendering and export
> **Status:** pending
> **Depends on:** Phase 6.5
> **Executed by command:** `Execute Phase 6.6`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Deliver the render outputs interface: playable, downloadable/exportable results with history, logs and recovery; close Phase 6.

## 2. Scope

**In scope**
- Renders page: history with filters, thumbnails, validation badges, logs viewer
- In-app playback via media protocol; "Save as…" export copy, reveal in Explorer, copy path
- Re-render from same snapshot / from current project
- Delete render (with confirmation, soft delete) and retention policy settings
- Recovery: interrupted renders listed with retry
- Dashboard stats (renders count, durations) from real data
- Phase 6 closing audit with a representative end-to-end render (script->template->edit->render) recorded

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Reveal/Save use native dialogs in main; renderer cannot pass arbitrary paths.

## 4. Files and modules involved

**Inspect first**
- src/renderer/features/render/*

**Create**
- src/renderer/features/render/{History,Player,LogViewer}.tsx
- src/main/features/render/export.ts
- tests/e2e/render-flow.spec.ts

**Modify**
- src/renderer/features/dashboard/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement UI/flows.
2. Run e2e render flow with fixture project; verify output via ffprobe in test.
3. Update docs; list known fidelity gaps.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: renders:list, renders:get, renders:saveAs, renders:reveal, renders:delete

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Output file deleted externally -> history shows missing with options

### 5c. Security considerations
- Save As path from native dialog only.

## 6. Dependencies

- Phase dependencies: Phase 6.5 — Technical quality validation.
- Phases that depend on this one: Phase 7.0, Phase 7.4, Phase 10.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- E2E render flow; history recovery test; full check + build

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] A completed render plays in-app and can be saved elsewhere
- [ ] Phase 6 complete report incl. measured render times

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Phase 6 complete

## 10. Completion report (template — fill in with real results)

```
Phase 6.6 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 7.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 7.0 — Meta developer configuration and API verification** (`PHASE_07_00.md`).
- This phase provides to dependents: Phase 6 complete.
- Dependents will assume: Phase 7.0, Phase 7.4, Phase 10.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
