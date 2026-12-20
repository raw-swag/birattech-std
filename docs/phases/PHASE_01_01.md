# Phase 1.1 — Electron main, preload and renderer architecture (secure IPC)

> **Group:** Phase 1 — Application foundation
> **Status:** pending
> **Depends on:** Phase 1.0
> **Executed by command:** `Execute Phase 1.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement the hardened Electron process model and a typed, Zod-validated IPC layer that every later feature uses.

## 2. Scope

**In scope**
- Window creation with security flags, CSP, navigation guards, permission handler
- IPC contract registry (channels.ts), validated handler wrapper, typed preload API
- Typed event channel (main -> renderer)
- AppError type and serialization
- Custom media protocol skeleton `rrs-media://` (deny-all until 2.2 registers roots)
- Single-instance lock, graceful shutdown hooks
- Renderer `api` client + TanStack Query provider wiring

**Out of scope (do NOT build in this phase)**
- Feature handlers beyond `app:getInfo` and `app:ping`
- Database

## 3. Architecture decisions

- Contract shape: `defineChannel({name, request: ZodSchema, response: ZodSchema})`; handler registration fails at startup if a channel has no handler.
- Responses are `Result<T, AppErrorDTO>`; renderer wrapper throws typed errors for TanStack Query.
- Event bus: `defineEvent({name, payload})` with subscribe/unsubscribe returning disposer.

## 4. Files and modules involved

**Inspect first**
- src/main/index.ts
- src/preload/index.ts
- electron.vite.config.ts

**Create**
- src/shared/ipc/define.ts
- src/shared/ipc/channels.ts
- src/shared/errors.ts
- src/shared/result.ts
- src/main/app/window.ts
- src/main/app/security.ts
- src/main/ipc/register.ts
- src/main/ipc/validate.ts
- src/main/app/protocols.ts
- src/preload/index.ts
- src/renderer/lib/api.ts
- src/renderer/app/providers.tsx
- tests/unit/ipc-validate.test.ts
- tests/integration/ipc-roundtrip.test.ts

**Modify**
- src/main/index.ts
- docs/ARCHITECTURE.md (if deviations)

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement CSP via response headers/meta (default-src self; no unsafe-eval; allow only required dev-server origin in dev).
2. Implement `will-navigate`, `setWindowOpenHandler` (deny; allow-listed https via shell.openExternal after URL parse), `session.setPermissionRequestHandler` deny-all.
3. Implement validated invoke wrapper: validate sender frame URL, validate request, run handler, validate response, convert thrown errors to AppError, log with correlation id.
4. Expose only `window.api.invoke(channel, payload)` bound to a whitelist plus `window.api.on(event, cb)`; freeze object.
5. Create `app:getInfo` (version, platform, paths-safe subset) and `app:ping` channels to prove the pipeline.
6. Write tests: invalid payload rejected, unknown channel rejected, handler error mapped, response schema mismatch detected.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- type AppErrorDTO = { code: string; message: string; details?: unknown; correlationId: string }
- type Result<T> = { ok: true; value: T } | { ok: false; error: AppErrorDTO }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Validation failure -> code VALIDATION_ERROR (no stack to renderer)
- Unhandled exception -> INTERNAL_ERROR + log; message generic
- Renderer calls channel before handler registered -> startup failure caught in dev

### 5c. Security considerations
- Never expose ipcRenderer; sender frame validation; no arbitrary channel strings; no `remote` module; protocol handler path-traversal safe (deny all now).

## 6. Dependencies

- Phase dependencies: Phase 1.0 — Project initialization and architecture setup.
- Phases that depend on this one: Phase 1.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- typecheck, lint, unit + integration tests listed above
- Manual: devtools console `window.require`/`process` undefined; `window.api` keys limited; navigation to external URL blocked

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Roundtrip ping works in a running app
- [ ] All negative tests pass
- [ ] CSP present and verified
- [ ] Security checklist in ARCHITECTURE §12 items for this phase ticked in TEST_STATUS.md

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Secure IPC foundation
- Docs updated

## 10. Completion report (template — fill in with real results)

```
Phase 1.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 1.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 1.2 — Application navigation and design system** (`PHASE_01_02.md`).
- This phase provides to dependents: Secure IPC foundation; Docs updated.
- Dependents will assume: Phase 1.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
