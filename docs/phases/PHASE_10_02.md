# Phase 10.2 — Automated draft production

> **Group:** Phase 10 — Guarded automation
> **Status:** pending
> **Depends on:** Phase 10.1, Phase 5.6, Phase 6.6
> **Executed by command:** `Execute Phase 10.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Automatically produce draft projects (script -> storyboard -> template apply -> TTS/subtitles where available) up to an editable project and optional draft render.

## 2. Scope

**In scope**
- Pipeline action chain with checkpoints, resumable per step
- Uses only configured/available providers; skips unavailable steps with explicit "needs manual work" flags
- Result: project in `draft` status with checklist of unresolved placeholders
- Resource guard: respects CPU/GPU/RAM limits and active-editing detection (pause when user is rendering/editing heavy)

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Idempotent steps keyed by (planItem, step).

## 4. Files and modules involved

**Inspect first**
- src/main/features/automation/*

**Create**
- src/main/features/automation/draftPipeline.ts
- tests/integration/draft-pipeline.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement pipeline with fake providers; kill/resume tests.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- DraftResult { projectId, unresolved[], warnings[] }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Step failure keeps partial progress

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 10.1 — AI-assisted content calendar; Phase 5.6 — Reusable motion graphics; close Phase 5; Phase 6.6 — Render history, output interface and recovery; close Phase 6.
- Phases that depend on this one: Phase 10.3.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Pipeline resume tests; unresolved placeholders listed

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] A plan item yields an openable editable project with honest unresolved list

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Auto draft production

## 10. Completion report (template — fill in with real results)

```
Phase 10.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 10.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 10.3 — Automated technical validation** (`PHASE_10_03.md`).
- This phase provides to dependents: Auto draft production.
- Dependents will assume: Phase 10.3 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
