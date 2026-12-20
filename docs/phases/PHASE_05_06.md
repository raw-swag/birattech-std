# Phase 5.6 — Reusable motion graphics; close Phase 5

> **Group:** Phase 5 — Creative and AI video tools
> **Status:** pending
> **Depends on:** Phase 5.1, Phase 5.5
> **Executed by command:** `Execute Phase 5.6`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Provide reusable motion-graphic elements (lower thirds, callouts, progress bars, animated shapes, logo stings) as templates of timeline clips; close Phase 5.

## 2. Scope

**In scope**
- Shape clips (rect, rounded rect, circle, line) with fill/stroke/gradient (only if render supports)
- Motion element library built from shapes+text+keyframes, brand-token aware
- Logo sting/outro element
- Save selection as reusable element
- Phase 5 closing audit

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Elements are timeline sub-structures (groups) expanded at insertion time to plain clips (no new render primitive unless shapes require; shapes rendered via drawbox/overlay of generated PNG; decide in spike).

## 4. Files and modules involved

**Inspect first**
- src/shared/timeline/*

**Create**
- src/shared/timeline/elements/*
- resources/elements/*.json
- src/renderer/features/editor/panels/Elements.tsx
- tests/unit/elements.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Shape render spike (FFmpeg overlay of generated PNG vs drawbox) and record.
2. Implement elements + tests; verify in preview and test render.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Element { id, params, expand(brand,params)=>Clip[] }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Unsupported combination blocked at insertion

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 5.1 — Text animation system; Phase 5.5 — Optional ComfyUI image-generation integration.
- Phases that depend on this one: Phase 6.0, Phase 10.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Expansion determinism; render of each element via FFmpeg smoke test (after 6.1 exists, add regression; before, test via standalone FFmpeg command in test)

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Ten distinct elements usable
- [ ] Phase 5 complete report

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Phase 5 complete

## 10. Completion report (template — fill in with real results)

```
Phase 5.6 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 6.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 6.0 — FFmpeg architecture and feasibility spikes** (`PHASE_06_00.md`).
- This phase provides to dependents: Phase 5 complete.
- Dependents will assume: Phase 6.0, Phase 10.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
