# Phase 11.6 — Windows packaging

> **Group:** Phase 11 — Quality, performance and production readiness
> **Status:** pending
> **Depends on:** Phase 11.2, Phase 11.3, Phase 11.4, Phase 11.5
> **Executed by command:** `Execute Phase 11.6`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Produce a reliable Windows build with correct native modules, FFmpeg handling and resources.

## 2. Scope

**In scope**
- electron-builder config (NSIS, x64), app id, icons, file associations (optional)
- Native module rebuild verified; asar unpack rules
- FFmpeg strategy: user-supplied path vs bundled (check FFmpeg build licence GPL/LGPL implications before bundling; recorded decision)
- Auto-update: not included unless explicitly requested (local personal app)
- Build on Windows (CI or machine) — if only Linux available, state clearly that the Windows installer was NOT built/tested here

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Do not bundle AI model weights.

## 4. Files and modules involved

**Inspect first**
- package.json

**Create**
- electron-builder.yml
- build/*
- docs/PACKAGING.md

**Modify**
- package.json

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Configure and build; install on clean Windows VM/machine if available; record results truthfully.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- n/a

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Missing runtime deps detected at startup produce friendly dialogs

### 5c. Security considerations
- Code signing: document options; unsigned build SmartScreen warning noted.

## 6. Dependencies

- Phase dependencies: Phase 11.2 — Large-file handling; Phase 11.3 — Memory management; Phase 11.4 — Recovery and backup testing; Phase 11.5 — Security review.
- Phases that depend on this one: Phase 11.7.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Installer build; install/launch/uninstall test; smoke e2e on packaged app

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Installer produced and verified on Windows, or the unverified status is clearly documented

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Windows installer

## 10. Completion report (template — fill in with real results)

```
Phase 11.6 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 11.7
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 11.7 — Installer and application distribution** (`PHASE_11_07.md`).
- This phase provides to dependents: Windows installer.
- Dependents will assume: Phase 11.7 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
