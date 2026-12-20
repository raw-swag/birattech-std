# Phase 3.3 — Idea generation and scoring

> **Group:** Phase 3 — AI content intelligence
> **Status:** pending
> **Depends on:** Phase 3.2
> **Executed by command:** `Execute Phase 3.3`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Deliver the AI Content Strategist UI (Module 3) with accept/edit/reject/regenerate and transparent ranking.

## 2. Scope

**In scope**
- ideas table + repository
- Idea generation UI with filters by pillar/format
- Transparent scoring: criteria (brand fit, audience relevance, hook strength, production feasibility, variety vs recent ideas, evidence support), weights editable, per-idea breakdown shown
- Actions: accept, edit (full form), reject (with reason, fed back to later prompts), regenerate (single idea)
- Content calendar draft generation (stored in content_calendar_plans)
- Dashboard "Recommended ideas" wired to real accepted/suggested ideas

**Out of scope (do NOT build in this phase)**
- Performance-based scoring (Phase 9)

## 3. Architecture decisions

- Score = weighted sum of 0–5 sub-scores; sub-scores come from deterministic rules where possible (variety, feasibility from required assets) and LLM-rated otherwise, labelled as such.

## 4. Files and modules involved

**Inspect first**
- src/main/features/strategy/*

**Create**
- src/main/db/schema/ideas.ts
- src/main/features/strategy/{ideas,scoring,calendarPlan}.ts
- src/renderer/features/strategy/*
- tests/unit/scoring.test.ts

**Modify**
- src/renderer/features/dashboard/*
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement scoring functions with unit tests and documented weights.
2. Implement UI with optimistic updates and undo for reject.
3. Implement single-idea regeneration preserving id and history.
4. Implement calendar draft using Asia/Kolkata (settings timezone) dates.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Idea status machine: suggested -> accepted|rejected|edited(->accepted) -> produced

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Generation failure shows retry with provider diagnostics

### 5c. Security considerations
- Rendered idea text escaped.

## 6. Dependencies

- Phase dependencies: Phase 3.2 — Brand-aware content strategist.
- Phases that depend on this one: Phase 3.4, Phase 8.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Scoring unit tests, repository tests, component tests for actions
- E2E with fake provider build flag

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Each idea shows all Module 3 fields and explainable score
- [ ] Reject reasons influence next generation prompt (verified by test inspecting prompt)

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Content Strategist UI

## 10. Completion report (template — fill in with real results)

```
Phase 3.3 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 3.4
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 3.4 — Script generation (Script Studio)** (`PHASE_03_04.md`).
- This phase provides to dependents: Content Strategist UI.
- Dependents will assume: Phase 3.4, Phase 8.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
