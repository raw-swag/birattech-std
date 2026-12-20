# Phase 6.2 — Rendering worker and queue

> **Group:** Phase 6 — Rendering and export
> **Status:** pending
> **Depends on:** Phase 6.1, Phase 2.2
> **Executed by command:** `Execute Phase 6.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Run renders as persistent background jobs with a queue, crash safety and temp management.

## 2. Scope

**In scope**
- Render job type on job runner: snapshot project (immutable copy) at enqueue time
- Queue with concurrency 1 (configurable), priorities, reorder
- Temp working dir per render with guaranteed cleanup
- Output naming/location policy; output registered as asset (source=rendered)
- Interrupted-job recovery on startup (mark interrupted, offer retry)
- Render queue UI (list, status, progress, ETA)

**Out of scope (do NOT build in this phase)**
- Presets (6.3)
- Validation (6.5)

## 3. Architecture decisions

- Render reads the snapshot file, not the live project (edits during render are safe).
- Render executes in main via runner (FFmpeg is already out-of-process); CPU-heavy compile in utilityProcess if measured necessary.

## 4. Files and modules involved

**Inspect first**
- src/main/core/jobs/*

**Create**
- src/main/features/render/{service,jobHandler,tempDir}.ts
- src/main/db/schema/renders.ts
- src/renderer/features/render/*
- tests/integration/render-queue.test.ts

**Modify**
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement snapshot + enqueue.
2. Implement handler writing to `.part` then renaming on success.
3. Kill-app-mid-render test: on restart job interrupted, temp cleaned, no partial output exposed.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Channels: render:enqueue, render:list, render:cancel, render:retry; events: render:progress

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Disk full, FFmpeg crash, missing media -> failure record with log path

### 5c. Security considerations
- Output path from policy only.

## 6. Dependencies

- Phase dependencies: Phase 6.1 — Timeline-to-render conversion; Phase 2.2 — Local media storage.
- Phases that depend on this one: Phase 6.3, Phase 6.4.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Integration: queue ordering, snapshot isolation (edit during render does not change output), interruption recovery

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Render completes in background while user keeps editing
- [ ] No temp files left after success/fail/cancel

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Render queue

## 10. Completion report (template — fill in with real results)

```
Phase 6.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 6.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 6.3 — Export profiles** (`PHASE_06_03.md`).
- This phase provides to dependents: Render queue.
- Dependents will assume: Phase 6.3, Phase 6.4 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
