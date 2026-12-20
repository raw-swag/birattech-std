# Phase 0.0 — Repository reconnaissance and complete architecture (docs only)

> **Group:** Phase 0 — Reconnaissance and architecture
> **Status:** complete
> **Depends on:** none
> **Executed by command:** `Execute Phase 0.0` (also `Execute Phase 0`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Inspect the workspace, finalize architecture, database design, roadmap, and write every phase prompt. No application code.

## 2. Scope

**In scope**
- Inspect workspace
- Write docs/*.md and docs/phases/*.md
- Define registry, risks, commands

**Out of scope (do NOT build in this phase)**
- Any source code, package.json, dependency installation

## 3. Architecture decisions

- See ARCHITECTURE.md and DATABASE_DESIGN.md.

## 4. Files and modules involved

**Inspect first**
- Workspace root

**Create**
- docs/*
- docs/phases/*
- README.md

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Done. Re-run only via "Audit the project" or "Prepare next phase" if the plan must change.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- None.

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- None.

### 5c. Security considerations
- None.

## 6. Dependencies

- Phase dependencies: none.
- Phases that depend on this one: Phase 1.0.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Docs consistency check: every registry phase has a file with Objective, Scope, Dependencies, Tests, Acceptance sections.

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] All phase files exist
- [ ] Registry lists every phase with dependencies
- [ ] No source code created

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- docs/ tree

## 10. Completion report (template — fill in with real results)

```
Phase 0.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 1.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 1.0 — Project initialization and architecture setup** (`PHASE_01_00.md`).
- This phase provides to dependents: docs/ tree.
- Dependents will assume: Phase 1.0 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
