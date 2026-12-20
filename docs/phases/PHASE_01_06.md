# Phase 1.6 — Application settings and initial onboarding

> **Group:** Phase 1 — Application foundation
> **Status:** pending
> **Depends on:** Phase 1.5
> **Executed by command:** `Execute Phase 1.6`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Provide the persistent settings system and first-run onboarding (workspace folder, timezone, tool detection) and the dashboard shell showing only real data.

## 2. Scope

**In scope**
- Settings screens: General (timezone default Asia/Kolkata, workspace folder), Tools (FFmpeg/FFprobe detect + manual path + version check), AI (placeholder section listing providers planned in Phase 3, no fake status), Shortcuts, Storage
- Onboarding wizard (3–4 steps, skippable, resumable)
- Dashboard (Module 1) wired to real counts from DB (projects, drafts); not-yet-available metrics hidden or labelled "available after Phase X"
- Migrate localStorage UI prefs to settings

**Out of scope (do NOT build in this phase)**
- AI, Instagram functionality

## 3. Architecture decisions

- Settings access via typed keys with Zod schema per key and defaults; changes emit `settings:changed` events.
- Tool detection runs `ffmpeg -version` via spawn argv (no shell) with timeout.

## 4. Files and modules involved

**Inspect first**
- src/main/db/repositories/settings.ts

**Create**
- src/shared/schemas/settings.ts
- src/main/features/settings/*
- src/main/features/tools/detect.ts
- src/renderer/features/settings/*
- src/renderer/features/onboarding/*
- src/renderer/features/dashboard/*
- tests/unit/settings-schema.test.ts
- tests/integration/tool-detect.test.ts

**Modify**
- src/renderer/app/routes.tsx

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement settings service + IPC + UI forms with validation messages.
2. Implement tool detection with parsed version and minimum required version check (record minimum in DECISIONS.md).
3. Implement onboarding gating and resume.
4. Dashboard: show real counts, recent activity from activity_log, empty states.
5. Phase 1 closing audit: run full `check`, build, update docs, list known issues.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Settings keys: general.timezone, general.workspacePath, tools.ffmpegPath, tools.ffprobePath, ui.railCollapsed, shortcuts.overrides

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Invalid timezone rejected (validate with Intl)
- FFmpeg missing -> clear instructions + link in README, app still usable

### 5c. Security considerations
- Workspace path validated, must be writable directory; tool paths must be executable files; never executed through a shell.

## 6. Dependencies

- Phase dependencies: Phase 1.5 — Local project persistence and recovery.
- Phases that depend on this one: Phase 2.0.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Settings schema tests, tool-detect integration with fake executable and real ffmpeg when present
- E2E smoke (Playwright Electron): first-run onboarding completes, settings persist after restart
- Full `npm run check` + `npm run build`

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Fresh install flows through onboarding
- [ ] Settings persist across restarts
- [ ] Dashboard shows only real data
- [ ] Phase 1 complete report written

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Phase 1 complete
- PROJECT_STATE.md updated

## 10. Completion report (template — fill in with real results)

```
Phase 1.6 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 2.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 2.0 — Biratech workspace and Brand Studio** (`PHASE_02_00.md`).
- This phase provides to dependents: Phase 1 complete; PROJECT_STATE.md updated.
- Dependents will assume: Phase 2.0 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
