# Phase 5.5 — Optional ComfyUI image-generation integration

> **Group:** Phase 5 — Creative and AI video tools
> **Status:** pending
> **Depends on:** Phase 5.0, Phase 3.0
> **Executed by command:** `Execute Phase 5.5`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Integrate ComfyUI as an optional image/background generator with workflow templates, tracking and attribution.

## 2. Scope

**In scope**
- ImageProvider adapter via ComfyUI HTTP/WebSocket API (VERIFY current API)
- Workflow JSON templates stored & validated; parameter slots (prompt, size, seed)
- Generation queue as jobs; results imported as assets with prompt/seed/workflow/model/licence note
- Creative Asset Studio UI (Module 5): generate backgrounds, images, thumbnail concepts; history
- Graceful disabled state

**Out of scope (do NOT build in this phase)**
- Video generation models

## 3. Architecture decisions

- Workflows are user-provided/exported API-format JSON; app only substitutes declared slots.

## 4. Files and modules involved

**Inspect first**
- src/main/ai/types.ts

**Create**
- src/main/ai/adapters/comfyui.ts
- src/main/features/creative/*
- src/renderer/features/creative/*
- resources/workflows/README.md
- tests/integration/comfyui-mock.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Verify API; build mock server for tests.
2. Implement slot substitution safe against JSON injection (set values by node/input path, not string templating).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- WorkflowTemplate { id, apiJson, slots[{nodeId,input,type,constraints}] }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- ComfyUI offline -> disabled UI w/ instructions; generation failure surfaced w/ server error

### 5c. Security considerations
- Loopback default endpoint; confirmation for remote.

## 6. Dependencies

- Phase dependencies: Phase 5.0 — Template system; Phase 3.0 — AI provider abstraction.
- Phases that depend on this one: Phase 5.6.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Mock-server tests incl. malformed responses; slot injection test

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] App fully functional with ComfyUI absent
- [ ] Generated assets carry source tracking

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Creative Asset Studio

## 10. Completion report (template — fill in with real results)

```
Phase 5.5 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 5.6
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 5.6 — Reusable motion graphics; close Phase 5** (`PHASE_05_06.md`).
- This phase provides to dependents: Creative Asset Studio.
- Dependents will assume: Phase 5.6 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
