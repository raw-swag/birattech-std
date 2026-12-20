# Phase 2.0 — Biratech workspace and Brand Studio

> **Group:** Phase 2 — Brand and asset management
> **Status:** pending
> **Depends on:** Phase 1.6
> **Executed by command:** `Execute Phase 2.0` (also `Execute Phase 2`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement Brand Studio (Module 2): the Biratech brand profile, services, audience, personas, pillars, CTA preferences, approved facts and prohibitions.

## 2. Scope

**In scope**
- brand_* tables and migrations
- Brand Studio UI with sections and autosave-on-blur with validation
- Approved-facts workflow (draft vs approved)
- Brand context builder (pure function) producing a bounded text/JSON block for later AI use, with unit tests
- Seed: empty profile with company name "Biratech" prefilled only as a name (no invented facts)

**Out of scope (do NOT build in this phase)**
- Colors/fonts/logo asset linking (2.1)
- AI usage

## 3. Architecture decisions

- Single brand profile (single-user app) but tables keyed by brand_id for cheap future flexibility — no multi-workspace UI.
- Context builder includes only `approved=true` facts and states omitted counts.

## 4. Files and modules involved

**Inspect first**
- docs/DATABASE_DESIGN.md
- src/main/db/schema/

**Create**
- src/main/db/schema/brand.ts
- src/main/features/brand/{repository,service,context}.ts
- src/shared/schemas/brand.ts
- src/shared/ipc/brand.ts
- src/renderer/features/brand/*
- tests/unit/brand-context.test.ts
- tests/integration/brand-repo.test.ts

**Modify**
- drizzle/*
- src/main/ipc/register.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Design Zod schemas with length limits and trimming.
2. Implement repository + service + IPC.
3. Build UI: Overview, Voice & Style, Services, Audience & Personas, Content Pillars, CTAs, Business Facts, Prohibited Claims/Styles.
4. Business facts: add/edit/approve/unapprove with timestamps; show warning that only approved facts are used.
5. Implement context builder with token/char budget and deterministic ordering; snapshot tests.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `buildBrandContext(brand, {maxChars}) => {text, includedFactIds, omitted}`

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Validation messages inline
- Concurrent edit conflict -> last-write with updated_at check

### 5c. Security considerations
- No secrets here; user text rendered as text only (no HTML injection).

## 6. Dependencies

- Phase dependencies: Phase 1.6 — Application settings and initial onboarding.
- Phases that depend on this one: Phase 2.1, Phase 3.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Unit: context builder (ordering, budget, unapproved exclusion)
- Integration: repo CRUD, cascade deletes
- E2E: fill brand, restart, data persists

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] All Module 2 fields except colors/fonts/logo editable and persisted
- [ ] Unapproved facts never appear in context output
- [ ] No invented Biratech data present in DB after fresh install

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Brand Studio

## 10. Completion report (template — fill in with real results)

```
Phase 2.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 2.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 2.1 — Brand configuration and design tokens** (`PHASE_02_01.md`).
- This phase provides to dependents: Brand Studio.
- Dependents will assume: Phase 2.1, Phase 3.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
