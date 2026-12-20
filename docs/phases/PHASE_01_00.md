# Phase 1.0 — Project initialization and architecture setup

> **Group:** Phase 1 — Application foundation
> **Status:** pending
> **Depends on:** Phase 0.0
> **Executed by command:** `Execute Phase 1.0` (also `Execute Phase 1`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Create the repository skeleton: Electron + Vite + React + TypeScript (strict) + Tailwind toolchain that builds, lints, typechecks and tests, with enforced folder/import boundaries.

## 2. Scope

**In scope**
- package.json, lockfile, tsconfig project references (main/preload/renderer/shared)
- electron-vite config
- ESLint (typescript-eslint, react-hooks, import boundaries), Prettier
- Vitest config with one real unit test
- Tailwind config skeleton
- git init with .gitignore
- npm scripts: dev, build, typecheck, lint, test, format
- Empty-but-wired window that renders a real "Hello" page (not feature UI)

**Out of scope (do NOT build in this phase)**
- IPC contracts (1.1)
- Design system (1.2)
- Database (1.4)
- Any feature code

## 3. Architecture decisions

- Verify current stable versions of electron, electron-vite, vite, react, typescript, tailwindcss, vitest, eslint, electron-builder via the npm registry before pinning; record versions and licence check in DECISIONS.md (D-001).
- Single package (no monorepo) with path aliases @shared, @main, @renderer.
- Decide better-sqlite3 vs node:sqlite later in 1.4, not here.

## 4. Files and modules involved

**Inspect first**
- docs/ARCHITECTURE.md
- docs/DECISIONS.md

**Create**
- package.json
- electron.vite.config.ts
- tsconfig.json + tsconfig.node.json + tsconfig.web.json + tsconfig.shared.json
- eslint.config.js
- .prettierrc
- .gitignore
- vitest.config.ts
- tailwind.config.ts
- postcss.config.js
- src/main/index.ts
- src/preload/index.ts
- src/renderer/index.html
- src/renderer/main.tsx
- src/renderer/app/App.tsx
- src/shared/ids.ts
- tests/unit/ids.test.ts

**Modify**
- README.md (dev commands)
- docs/DECISIONS.md
- docs/TEST_STATUS.md

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Check node/npm versions; confirm Windows-compatibility of all scripts (no bash-only syntax; use cross-platform tools).
2. Scaffold with npm (not copy-paste of unverified templates); install pinned dependencies; commit lockfile.
3. Configure strict TS: strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes where practical.
4. Configure ESLint boundary rules: renderer cannot import from main; shared cannot import electron/react/node builtins; main/features cannot import each other.
5. Create minimal main process opening a BrowserWindow loading renderer; apply security flags already (contextIsolation true, nodeIntegration false, sandbox true) even though 1.1 hardens further.
6. Add `src/shared/ids.ts` (ULID or crypto.randomUUID wrapper) with a real unit test.
7. Run all scripts and fix failures.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- npm scripts: `dev`, `build`, `typecheck`, `lint`, `test`, `format`, `check` (typecheck+lint+test)

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Native/postinstall failures on Windows: document in README troubleshooting.
- Version conflicts between electron-vite and vite: pick the verified compatible set.

### 5c. Security considerations
- No nodeIntegration; no remote content; lockfile committed; `npm audit` output recorded (not blindly "fixed").

## 6. Dependencies

- Phase dependencies: Phase 0.0 — Repository reconnaissance and complete architecture (docs only).
- Phases that depend on this one: Phase 1.1.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- `npm run typecheck`
- `npm run lint`
- `npm run test` (ids unit test)
- `npm run build` produces main/preload/renderer bundles
- Launch smoke test: app starts and window loads (xvfb/headless where available, otherwise document as manual-only honestly)

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] All scripts exit 0
- [ ] Lint rejects a deliberately illegal import (verify once, then remove the probe)
- [ ] App window shows the placeholder page
- [ ] Versions and licences recorded

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Buildable skeleton
- Updated docs

## 10. Completion report (template — fill in with real results)

```
Phase 1.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 1.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 1.1 — Electron main, preload and renderer architecture (secure IPC)** (`PHASE_01_01.md`).
- This phase provides to dependents: Buildable skeleton; Updated docs.
- Dependents will assume: Phase 1.1 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
