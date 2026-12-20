# Phase 5.0 — Template system

> **Group:** Phase 5 — Creative and AI video tools
> **Status:** pending
> **Depends on:** Phase 4.9
> **Executed by command:** `Execute Phase 5.0` (also `Execute Phase 5`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement Module 8: editable, brand-aware templates with slots, covering the ten required categories.

## 2. Scope

**In scope**
- Template definition schema (timeline skeleton + slots: text, media, logo, color roles, duration rules)
- Apply template to a project/script: fill slots from script scenes and brand tokens, report unfilled slots
- Template browser UI with thumbnails generated from real renders/previews
- Save current project as template
- Ten built-in templates (one per required category) with genuinely different structure, pacing and typography — not recolors of one layout
- Variants: layout/pacing options per template

**Out of scope (do NOT build in this phase)**
- Motion presets beyond built-ins (5.1/5.6)

## 3. Architecture decisions

- Templates are data (JSON) interpreted by the timeline engine; no template-specific code paths.
- Built-in template licensing: only original assets/fonts with recorded licences.

## 4. Files and modules involved

**Inspect first**
- src/shared/timeline/*
- src/shared/schemas/brand-tokens.ts

**Create**
- src/shared/schemas/template.ts
- src/shared/timeline/template/apply.ts
- resources/templates/*.json
- src/main/features/templates/*
- src/renderer/features/templates/*
- tests/unit/template-apply.test.ts

**Modify**
- src/main/db/schema (templates)

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Design each template on paper first in the phase report (structure table).
2. Implement apply algorithm with deterministic output; tests with brand fixtures.
3. Verify visually via preview screenshots for each template with two different brand token sets (must look meaningfully different).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Slot types: text|media|logo|color|audio; constraints: min/max duration, required

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Unfilled required slot -> project created with placeholders flagged

### 5c. Security considerations
- Imported templates validated by schema; no scripts.

## 6. Dependencies

- Phase dependencies: Phase 4.9 — Project recovery and editor hardening.
- Phases that depend on this one: Phase 5.1, Phase 5.5.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Apply tests per template, snapshot of resulting timeline structure; screenshot review

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Ten templates present and distinct
- [ ] Same template with two brands produces different output

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Template engine + library

## 10. Completion report (template — fill in with real results)

```
Phase 5.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 5.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 5.1 — Text animation system** (`PHASE_05_01.md`).
- This phase provides to dependents: Template engine + library.
- Dependents will assume: Phase 5.1, Phase 5.5 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
