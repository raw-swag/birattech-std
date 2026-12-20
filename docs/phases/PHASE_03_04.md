# Phase 3.4 — Script generation (Script Studio)

> **Group:** Phase 3 — AI content intelligence
> **Status:** pending
> **Depends on:** Phase 3.3
> **Executed by command:** `Execute Phase 3.4`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement Module 4: structured scene-by-scene scripts with hooks, voiceover, on-screen text, timing, visual directions, sound suggestions, partial regeneration and versioning.

## 2. Scope

**In scope**
- scripts + script_versions
- Script schema and validation (scene durations sum within tolerance of target duration)
- Multiple hook alternatives and selection
- Section-level regeneration (hook, one scene, voiceover, CTA) without losing other content
- Version history with diff view and lock (lock used by approval later)
- Script editor UI

**Out of scope (do NOT build in this phase)**
- Storyboard visuals (3.5)

## 3. Architecture decisions

- Every regeneration creates a new version row; current_version pointer; locked versions immutable.

## 4. Files and modules involved

**Inspect first**
- src/main/features/strategy/*

**Create**
- src/main/db/schema/scripts.ts
- src/main/features/scripts/*
- src/shared/schemas/script.ts
- src/renderer/features/scripts/*
- tests/unit/script-schema.test.ts
- tests/integration/script-regen.test.ts

**Modify**
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Define schema; implement validators (e.g. words-per-second check for voiceover vs duration with warning).
2. Implement partial regeneration prompts that include surrounding context and constraints.
3. Build editor with inline editing, scene reorder, regenerate buttons per section, undo.
4. Implement diff between versions.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Scene { id, order, durationSec, voiceover, onScreenText, visualDirection, transition, soundSuggestion }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Regeneration returns invalid -> keep old, show error

### 5c. Security considerations
- Escaped rendering.

## 6. Dependencies

- Phase dependencies: Phase 3.3 — Idea generation and scoring.
- Phases that depend on this one: Phase 3.5, Phase 3.6, Phase 9.4.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Schema + duration tolerance tests, regen integration with fake provider verifying untouched sections byte-equal
- Component tests for editor

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Regenerating scene 3 leaves scenes 1,2,4 unchanged
- [ ] Locked version cannot be modified

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Script Studio

## 10. Completion report (template — fill in with real results)

```
Phase 3.4 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 3.5
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 3.5 — Storyboard generation** (`PHASE_03_05.md`).
- This phase provides to dependents: Script Studio.
- Dependents will assume: Phase 3.5, Phase 3.6, Phase 9.4 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
