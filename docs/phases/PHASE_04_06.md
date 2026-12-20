# Phase 4.6 — Text and overlays, properties panel

> **Group:** Phase 4 — Video editor core
> **Status:** pending
> **Depends on:** Phase 4.5, Phase 2.1
> **Executed by command:** `Execute Phase 4.6`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement text overlays, image/graphic overlays, full properties panel (position, scale, rotation, crop, opacity, speed, volume, text formatting) and basic keyframes.

## 2. Scope

**In scope**
- Text clip model: content, font (brand fonts + system), size, weight, color, stroke, shadow, background box, alignment, line spacing, letter spacing
- On-canvas text editing (inline)
- Properties panel complete with numeric inputs, sliders, color picker with brand swatches
- Keyframes for transform/opacity: add/move/delete, easing presets, timeline keyframe lane
- Brand tokens quick-apply

**Out of scope (do NOT build in this phase)**
- Text animation presets (5.1)

## 3. Architecture decisions

- Text layout: define one measurement function shared by preview and render plan generation (ASS-compatible metrics). Spike must compare preview wrap vs libass wrap; record differences and design mitigation (e.g. explicit line breaks computed once and stored).

## 4. Files and modules involved

**Inspect first**
- src/shared/timeline/model.ts
- src/shared/schemas/brand-tokens.ts

**Create**
- src/shared/timeline/text/layout.ts
- src/renderer/features/editor/panels/{Properties,TextProps,TransformProps,KeyframeLane}.tsx
- tests/unit/timeline/keyframes.test.ts
- tests/unit/text-layout.test.ts

**Modify**
- src/renderer/features/editor/engine/compositor.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Run text-layout parity spike first (small FFmpeg render of sample text vs canvas) and record result in DECISIONS.md.
2. Implement properties with coalesced ops.
3. Implement keyframe interpolation (pure) with easing and tests.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Keyframe { frame, value, easing: linear|easeIn|easeOut|easeInOut|hold }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Missing font -> fallback font + warning badge on clip

### 5c. Security considerations
- Text treated as data; no HTML injection into canvas via drawing APIs only.

## 6. Dependencies

- Phase dependencies: Phase 4.5 — Multi-track editing; Phase 2.1 — Brand configuration and design tokens.
- Phases that depend on this one: Phase 4.8, Phase 5.1, Phase 5.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Interpolation unit tests, layout unit tests, e2e editing text and seeing preview update

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] All Module 7 property controls present and functional
- [ ] Parity spike results documented

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Text/overlay editing

## 10. Completion report (template — fill in with real results)

```
Phase 4.6 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 4.7
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 4.7 — Audio editing** (`PHASE_04_07.md`).
- This phase provides to dependents: Text/overlay editing.
- Dependents will assume: Phase 4.8, Phase 5.1, Phase 5.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
