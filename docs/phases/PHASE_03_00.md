# Phase 3.0 — AI provider abstraction

> **Group:** Phase 3 — AI content intelligence
> **Status:** pending
> **Depends on:** Phase 2.4
> **Executed by command:** `Execute Phase 3.0` (also `Execute Phase 3`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Define provider interfaces (LLM, STT, TTS, image), provider registry, health checks, model/licence records and the generation-history store.

## 2. Scope

**In scope**
- Interfaces in src/main/ai (no vendor code in interfaces)
- ai_providers, ai_models, ai_generations tables
- Provider registry with enable/disable and health checks
- Settings UI: AI Providers screen (add/edit/test provider; shows real health only)
- Structured-output helper: schema -> prompt instructions -> parse -> validate -> bounded repair retries
- Fake deterministic provider for tests (test-only)

**Out of scope (do NOT build in this phase)**
- Real adapters (3.1, 5.3, 5.4, 5.5)

## 3. Architecture decisions

- `LlmProvider.generateStructured<T>(req:{schema:ZodType<T>, system, user, params, signal})` returns `{ok, value, raw, attempts[]}`.
- Provider config contains endpoints/paths, never secrets; API keys (optional external) go to secrets service.
- External (cloud) providers disabled by default with explicit consent toggle stored in settings.

## 4. Files and modules involved

**Inspect first**
- src/main/core/jobs/*
- src/main/core/secrets.ts

**Create**
- src/main/ai/types.ts
- src/main/ai/registry.ts
- src/main/ai/structured.ts
- src/main/ai/testing/fakeProvider.ts
- src/main/db/schema/ai.ts
- src/shared/ipc/ai.ts
- src/renderer/features/settings/AiProviders.tsx
- tests/unit/structured.test.ts
- tests/integration/ai-registry.test.ts

**Modify**
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Write interfaces and Zod config schemas per adapter kind.
2. Implement structured helper incl. JSON extraction from noisy text, schema validation, repair prompt with validation errors, max attempts, abort support.
3. Implement generation logging with input hash and prompt version.
4. Build providers UI honestly showing "unchecked/unreachable/ok".

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `AiError` codes: PROVIDER_UNREACHABLE, MODEL_NOT_FOUND, TIMEOUT, INVALID_OUTPUT, CANCELLED

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Provider timeout/abort
- Invalid JSON after max attempts -> INVALID_OUTPUT with raw stored

### 5c. Security considerations
- Do not send brand data to external providers unless consent flag set; log prompts locally only (redacted of secrets).

## 6. Dependencies

- Phase dependencies: Phase 2.4 — Metadata, tagging, search and previews.
- Phases that depend on this one: Phase 3.1, Phase 5.5.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Unit: JSON extraction fuzz cases, repair loop with fake provider failing N times
- Integration: registry persistence, health check state machine

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] A fake provider can drive structured generation end-to-end in tests
- [ ] UI never shows a provider as healthy without a successful check

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- AI abstraction layer

## 10. Completion report (template — fill in with real results)

```
Phase 3.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 3.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 3.1 — Local LLM integration (Ollama / llama.cpp)** (`PHASE_03_01.md`).
- This phase provides to dependents: AI abstraction layer.
- Dependents will assume: Phase 3.1, Phase 5.5 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
