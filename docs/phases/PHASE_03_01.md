# Phase 3.1 — Local LLM integration (Ollama / llama.cpp)

> **Group:** Phase 3 — AI content intelligence
> **Status:** pending
> **Depends on:** Phase 3.0
> **Executed by command:** `Execute Phase 3.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement real local LLM adapters and model management UX.

## 2. Scope

**In scope**
- Ollama adapter (VERIFY current API: tags/list, chat/generate, structured output options)
- llama.cpp server adapter via OpenAI-compatible endpoint (VERIFY)
- Model listing, selection per task role (strategist, scriptwriter, captioner)
- Licence note capture per model and warnings
- Streaming support for UI where useful
- Install guidance pages (docs + in-app links), no auto-download of models

**Out of scope (do NOT build in this phase)**
- Using LLMs for content (3.2+)

## 3. Architecture decisions

- Endpoints restricted to loopback by default; non-loopback requires explicit confirmation.
- Task-role -> (provider, model, params) mapping in settings; no model hardcoded.

## 4. Files and modules involved

**Inspect first**
- src/main/ai/*

**Create**
- src/main/ai/adapters/ollama.ts
- src/main/ai/adapters/openaiCompatible.ts
- tests/integration/ollama-mock.test.ts
- docs/LOCAL_AI_SETUP.md

**Modify**
- src/renderer/features/settings/AiProviders.tsx

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Read current official docs for each runtime and record API facts + dates in DECISIONS.md/LOCAL_AI_SETUP.md.
2. Implement adapters against a mock HTTP server in tests; add optional live test script guarded by env var.
3. Implement timeouts, abort and context-window limits from model metadata where available.
4. Add "Test generation" button that runs a small structured prompt and shows real latency/result.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Role mapping settings: ai.roles.{strategist|scriptwriter|captioner|analyst} = {providerId, model, temperature, maxTokens}

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Ollama not running -> actionable message
- Model missing -> show pull command, never auto-pull

### 5c. Security considerations
- Loopback default; warn on remote endpoints.

## 6. Dependencies

- Phase dependencies: Phase 3.0 — AI provider abstraction.
- Phases that depend on this one: Phase 3.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Mock-server integration tests; optional live test documented but only reported as passed if actually run

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] With Ollama running locally (if available on the dev machine) test generation succeeds; otherwise honestly record "not live-tested"
- [ ] Adapters pass mock tests incl. malformed responses

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Local LLM adapters

## 10. Completion report (template — fill in with real results)

```
Phase 3.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 3.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 3.2 — Brand-aware content strategist** (`PHASE_03_02.md`).
- This phase provides to dependents: Local LLM adapters.
- Dependents will assume: Phase 3.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
