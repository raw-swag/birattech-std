# Phase 3.5 — Storyboard generation

> **Group:** Phase 3 — AI content intelligence
> **Status:** pending
> **Depends on:** Phase 3.4
> **Executed by command:** `Execute Phase 3.5`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Turn scripts into storyboards: shot list with asset requirements, visual references and a "script to project" bridge that prepares a project timeline skeleton (data only; editor consumes in Phase 4).

## 2. Scope

**In scope**
- Storyboard schema (shots, framing, required assets, text placement hints)
- Matching of shots to existing library assets (tags/FTS suggestions, no fake matches)
- Storyboard UI (cards with reorder/edit)
- Export storyboard -> `ProjectSeed` JSON (scenes with durations, text overlays, voiceover lines, missing-asset placeholders) used by project creation

**Out of scope (do NOT build in this phase)**
- Timeline editing

## 3. Architecture decisions

- ProjectSeed is a Zod-validated intermediate; conversion to full project happens in 4.2 using timeline engine.

## 4. Files and modules involved

**Inspect first**
- src/shared/schemas/project.ts
- src/main/features/assets/search.ts

**Create**
- src/shared/schemas/storyboard.ts
- src/main/features/scripts/storyboard.ts
- src/shared/schemas/project-seed.ts
- src/renderer/features/scripts/Storyboard.tsx
- tests/unit/project-seed.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement storyboard generation prompts and validation.
2. Implement asset suggestion via search with clear confidence labels; unresolved shots listed as "needs asset".
3. Implement ProjectSeed builder and tests ensuring durations sum correctly.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- ProjectSeed { title, fps, scenes[{durationFrames, textOverlays[], voiceoverText, assetRef?|placeholder}] }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- No matching assets -> placeholders, never invented asset ids

### 5c. Security considerations
- n/a beyond escaping

## 6. Dependencies

- Phase dependencies: Phase 3.4 — Script generation (Script Studio).
- Phases that depend on this one: Phase 4.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Unit seed builder, integration suggestions using fixture library

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Storyboard produced from a script has all required fields
- [ ] Seed validates against schema

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Storyboard + ProjectSeed

## 10. Completion report (template — fill in with real results)

```
Phase 3.5 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 3.6
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 3.6 — Captions and hashtag generation** (`PHASE_03_06.md`).
- This phase provides to dependents: Storyboard + ProjectSeed.
- Dependents will assume: Phase 4.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
