# Phase 6.5 — Technical quality validation

> **Group:** Phase 6 — Rendering and export
> **Status:** pending
> **Depends on:** Phase 6.3, Phase 6.4
> **Executed by command:** `Execute Phase 6.5`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Validate every render with FFprobe and decode checks; implement all Module 9 checks; gate "complete" status.

## 2. Scope

**In scope**
- Pre-render validation: missing source media, invalid timeline references, placeholders, missing fonts, zero-duration, unsupported features
- Post-render: container/codec/profile, resolution, fps, pix_fmt, audio presence+codec+sample rate, duration vs expected tolerance, stream sanity
- Decode smoke test (`-v error -f null`) full decode for errors
- Empty-section detection: black frames (`blackdetect`) and silence (`silencedetect`) intervals compared against expected gaps in timeline -> warnings
- Validation report persisted and shown; render marked `complete` only if no blocking failures

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Validators are pure over ffprobe JSON where possible; detection filters run through runner.

## 4. Files and modules involved

**Inspect first**
- src/main/features/render/*

**Create**
- src/main/features/render/validate/{pre,post,decode,gaps}.ts
- src/shared/schemas/validation-report.ts
- src/renderer/features/render/ValidationReport.tsx
- tests/unit/render/validate.test.ts
- tests/integration/render-validate.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Create deliberately broken outputs (wrong res, no audio, truncated file, silent section) to prove each check fires.
2. Tune tolerances and document them.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- ValidationIssue { code, severity: blocking|warning, message, details }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Validation tool failure itself reported as warning with reason, not silently passed

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 6.3 — Export profiles; Phase 6.4 — Progress and cancellation.
- Phases that depend on this one: Phase 6.6, Phase 10.3.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Negative-fixture tests for each check; positive fixture passes cleanly

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Each check in Module 9 list has a test that fails when the defect exists
- [ ] Truncated/corrupt output never marked complete

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Render validation

## 10. Completion report (template — fill in with real results)

```
Phase 6.5 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 6.6
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 6.6 — Render history, output interface and recovery; close Phase 6** (`PHASE_06_06.md`).
- This phase provides to dependents: Render validation.
- Dependents will assume: Phase 6.6, Phase 10.3 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
