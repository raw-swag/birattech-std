# Phase 3.7 — Prompt management and generation history

> **Group:** Phase 3 — AI content intelligence
> **Status:** pending
> **Depends on:** Phase 3.6
> **Executed by command:** `Execute Phase 3.7`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Give the user visibility and control over prompts and past generations; close Phase 3.

## 2. Scope

**In scope**
- Prompt template editor with versions, diff, reset-to-default, test run
- Generation history browser (filters, inputs/outputs, validity, latency, model)
- Re-run a past generation with the same inputs; compare outputs
- Export/import prompt packs (JSON)
- Phase 3 closing audit

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Built-in templates are read-only baselines; user edits create new versions.

## 4. Files and modules involved

**Inspect first**
- src/main/ai/*
- src/main/features/strategy/prompts.ts

**Create**
- src/main/features/prompts/*
- src/renderer/features/ai-history/*
- tests/integration/prompt-versioning.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement versioning and activation rules.
2. Build history UI with pagination.
3. Run full Phase 3 regression with fake provider and (if available) live Ollama test; record accurately.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Prompt placeholders validated (unknown placeholder -> error)

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Invalid template cannot be activated

### 5c. Security considerations
- Imported prompt packs are plain text only; validated; no code execution.

## 6. Dependencies

- Phase dependencies: Phase 3.6 — Captions and hashtag generation.
- Phases that depend on this one: Phase 4.0.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Versioning tests; import/export roundtrip; full `check` + build

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] User can edit a prompt, test it, and revert
- [ ] History shows real generations only
- [ ] Phase 3 complete report

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Phase 3 complete

## 10. Completion report (template — fill in with real results)

```
Phase 3.7 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 4.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 4.0 — Timeline architecture (pure engine)** (`PHASE_04_00.md`).
- This phase provides to dependents: Phase 3 complete.
- Dependents will assume: Phase 4.0 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
