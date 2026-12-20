# Phase 5.1 — Text animation system

> **Group:** Phase 5 — Creative and AI video tools
> **Status:** pending
> **Depends on:** Phase 5.0, Phase 4.6
> **Executed by command:** `Execute Phase 5.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Add reusable text/graphic animation presets expressible in both preview and the render plan.

## 2. Scope

**In scope**
- Preset library: fade, slide, scale pop, typewriter (per-char reveal), word-by-word, highlight sweep, bounce, blur-in (only those verified renderable)
- Presets as parametrized keyframe generators (in/out/loop)
- Per-word/char animation model (compiles to ASS tags or per-segment overlays — decision from 6.0 spike constraints)
- UI: choose preset, duration, easing; live preview

**Out of scope (do NOT build in this phase)**
- Complex motion graphics (5.6)

## 3. Architecture decisions

- Each preset declares `renderStrategy: keyframes | ass | segments` and is only enabled if the render engine supports it (capability registry shared).

## 4. Files and modules involved

**Inspect first**
- docs/TRANSITION_MATRIX.md

**Create**
- src/shared/timeline/animation/presets.ts
- src/shared/timeline/animation/capabilities.ts
- src/renderer/features/editor/panels/AnimationProps.tsx
- tests/unit/animation-presets.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Run an FFmpeg/libass feasibility mini-spike per preset in this environment; keep only those that render faithfully; document dropped ones.
2. Implement generators and tests.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `AnimationPreset { id, params, apply(clip)=>keyframes|assOverrides }`

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Unsupported preset hidden (not shown disabled without reason)

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 5.0 — Template system; Phase 4.6 — Text and overlays, properties panel.
- Phases that depend on this one: Phase 5.6.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Preset determinism tests; render-compare spike artifacts recorded

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Every exposed preset renders in both preview and final render (verified in 6.x regression)

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Animation presets

## 10. Completion report (template — fill in with real results)

```
Phase 5.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 5.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 5.2 — Subtitle engine** (`PHASE_05_02.md`).
- This phase provides to dependents: Animation presets.
- Dependents will assume: Phase 5.6 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
