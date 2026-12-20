# Phase 3.6 — Captions and hashtag generation

> **Group:** Phase 3 — AI content intelligence
> **Status:** pending
> **Depends on:** Phase 3.4
> **Executed by command:** `Execute Phase 3.6`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Generate Instagram captions, CTA variants and hashtags with brand voice and compliance checks.

## 2. Scope

**In scope**
- Caption generator with length/tone options and multiple variants
- Hashtag generator with count limit, relevance categories (niche/broad/branded); no banned/spammy tags list configurable
- Compliance checks: prohibited claims, fabricated stats (reuse guard), excessive hashtags warning
- Caption editor with character counter; variants stored with script version

**Out of scope (do NOT build in this phase)**
- Publishing

## 3. Architecture decisions

- VERIFY current Instagram caption/hashtag limits in Phase 7.0 and make limits configurable constants referenced here (initial values flagged "unverified" in UI/docs until then).

## 4. Files and modules involved

**Inspect first**
- src/main/features/strategy/guard.ts

**Create**
- src/main/features/scripts/captions.ts
- src/renderer/features/scripts/Captions.tsx
- tests/unit/caption-checks.test.ts

**Modify**
- src/main/db/schema/scripts.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement generation + validation.
2. Implement checks and tests.
3. Wire into script version (caption/hashtags fields).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- CaptionVariant { text, hashtags[], tone, warnings[] }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Over-limit text blocked at publish later; here warn.

### 5c. Security considerations
- Escaped output.

## 6. Dependencies

- Phase dependencies: Phase 3.4 — Script generation (Script Studio).
- Phases that depend on this one: Phase 3.7.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Unit checks; integration with fake provider

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Warnings shown for prohibited claims
- [ ] Hashtag count enforced by configurable limit

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Caption/hashtag tool

## 10. Completion report (template — fill in with real results)

```
Phase 3.6 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 3.7
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 3.7 — Prompt management and generation history** (`PHASE_03_07.md`).
- This phase provides to dependents: Caption/hashtag tool.
- Dependents will assume: Phase 3.7 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
