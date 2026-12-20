# Phase 9.5 — Growth recommendations (Growth Advisor)

> **Group:** Phase 9 — Analytics and growth intelligence
> **Status:** pending
> **Depends on:** Phase 9.4, Phase 3.2
> **Executed by command:** `Execute Phase 9.5`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement Module 14: evidence-backed recommendations with explicit reasoning.

## 2. Scope

**In scope**
- Rule-based findings engine (formats that perform, hooks that work, weak topics, save/share leaders) producing structured evidence
- LLM narration layer that may only reference provided evidence (validated: numbers in text must match evidence)
- Recommendations: next content opportunities (feeding Strategist as context), promotion candidates
- Each recommendation shows evidence, confidence, caveats; accept/dismiss tracking
- Hard rules: no virality guarantees; no engagement manipulation suggestions (pods, fake engagement, buying followers); language checks

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Findings computed deterministically; LLM never computes numbers.

## 4. Files and modules involved

**Inspect first**
- src/main/features/analytics/segments.ts

**Create**
- src/main/features/growth/{findings,narrate,rules,validate}.ts
- src/renderer/features/growth/*
- tests/unit/growth-findings.test.ts
- tests/unit/narration-validate.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement findings + tests; implement narration validator (numeric consistency).
2. Add forbidden-advice filter test cases.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Recommendation { id, kind, title, reasoning, evidence[], confidence, caveats[] }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Insufficient history -> state what data is needed

### 5c. Security considerations
- n/a

## 6. Dependencies

- Phase dependencies: Phase 9.4 — Hook, pillar and publishing-window analysis; Phase 3.2 — Brand-aware content strategist.
- Phases that depend on this one: Phase 9.6.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Deterministic findings tests; narration mismatch detection; forbidden-phrases tests

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Every recommendation cites evidence rows
- [ ] Narration with altered numbers is rejected

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Growth Advisor

## 10. Completion report (template — fill in with real results)

```
Phase 9.5 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 9.6
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 9.6 — Boost Advisor; close Phase 9** (`PHASE_09_06.md`).
- This phase provides to dependents: Growth Advisor.
- Dependents will assume: Phase 9.6 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
