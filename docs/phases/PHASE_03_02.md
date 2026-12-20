# Phase 3.2 — Brand-aware content strategist

> **Group:** Phase 3 — AI content intelligence
> **Status:** pending
> **Depends on:** Phase 3.1, Phase 2.0
> **Executed by command:** `Execute Phase 3.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Build the strategist engine core: prompt templates, brand context injection, fact-grounding guards, versioned prompt store.

## 2. Scope

**In scope**
- prompt_templates table + seeded default templates (versioned, editable in 3.7)
- Strategist service: `plan({goal, pillarIds?, count, constraints})`
- Grounding guard: outputs containing statistics/testimonials/achievements not traceable to approved facts are flagged `unverifiedClaims[]`
- Audience-problem extraction task
- Zod output schemas for ideas (Module 3 fields)

**Out of scope (do NOT build in this phase)**
- Idea UI/scoring (3.3)

## 3. Architecture decisions

- Guard is heuristic + prompt rules: regex for numbers/percentages/"clients"/"award"/"testimonial" phrases cross-checked against approved facts; flags, never silently deletes.
- System prompt states: do not invent facts; use only provided facts.

## 4. Files and modules involved

**Inspect first**
- src/main/features/brand/context.ts
- src/main/ai/*

**Create**
- src/main/features/strategy/{service,prompts,guard,schemas}.ts
- resources/prompts/strategist.*.md
- tests/unit/guard.test.ts
- tests/integration/strategist-fake.test.ts

**Modify**
- src/main/db/schema/ai.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Write prompt templates with explicit JSON schema and examples (no real Biratech claims).
2. Implement guard and unit-test with adversarial outputs.
3. Implement service using fake provider in tests.
4. Persist generations with prompt version.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `IdeaDraft` Zod schema: title, objective, audience, pillar, hook, mainMessage, durationSec(5..90), scenes[], cta, productionRequirements[], rationale, evidence[], unverifiedClaims[]

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Empty brand profile -> return NEEDS_BRAND_DATA with list of missing sections (no generic fluff generation)

### 5c. Security considerations
- Prompt injection from stored text (e.g. facts) is delimited and labelled as data.

## 6. Dependencies

- Phase dependencies: Phase 3.1 — Local LLM integration (Ollama / llama.cpp); Phase 2.0 — Biratech workspace and Brand Studio.
- Phases that depend on this one: Phase 3.3, Phase 9.5.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Guard unit tests (numbers, awards, testimonials, unverified superlatives)
- Integration with fake provider: valid, invalid, partially valid outputs

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Strategist refuses to run without minimum brand data
- [ ] Fabricated stats flagged in tests
- [ ] All generations logged

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Strategist engine

## 10. Completion report (template — fill in with real results)

```
Phase 3.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 3.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 3.3 — Idea generation and scoring** (`PHASE_03_03.md`).
- This phase provides to dependents: Strategist engine.
- Dependents will assume: Phase 3.3, Phase 9.5 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
