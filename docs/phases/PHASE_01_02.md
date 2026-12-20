# Phase 1.2 — Application navigation and design system

> **Group:** Phase 1 — Application foundation
> **Status:** pending
> **Depends on:** Phase 1.1
> **Executed by command:** `Execute Phase 1.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Build the app shell and the reusable design-system primitives implementing the navy/white/icy-blue/cyan light theme.

## 2. Scope

**In scope**
- Design tokens (CSS variables + Tailwind theme)
- Primitives: Button, IconButton, Input, Textarea, Select, Checkbox, Switch, Tabs, Dialog/ConfirmDialog, Tooltip, Toast, Skeleton, EmptyState, ErrorState, Badge, ProgressBar, Panel, SplitPane (resizable), ScrollArea, Menu
- App shell: left rail, top bar, routed content, error boundary, 404
- Routes for all top-level modules rendering honest "Not implemented yet" EmptyState with the module description and roadmap phase
- Keyboard shortcut registry (hook) and focus-visible styles
- Typography: choose and license-verify fonts, bundle locally (no CDN)

**Out of scope (do NOT build in this phase)**
- Any module functionality
- Dark theme (not planned; do not default to dark)

## 3. Architecture decisions

- Router: react-router (VERIFY version) with hash routing for file:// compatibility, or memory router.
- Tokens named semantically (`--color-surface`, `--color-primary`) so themes are swappable; brand color overrides come in 2.1.
- Placeholders must be explicitly labelled "Not implemented yet — planned in Phase X", never fake data.

## 4. Files and modules involved

**Inspect first**
- tailwind.config.ts
- src/renderer/app/App.tsx

**Create**
- src/renderer/design-system/tokens.css
- src/renderer/design-system/*.tsx
- src/renderer/app/Shell.tsx
- src/renderer/app/routes.tsx
- src/renderer/app/NotImplemented.tsx
- src/renderer/hooks/useShortcut.ts
- resources/fonts/*
- tests/unit/design-system/*.test.tsx

**Modify**
- tailwind.config.ts
- src/renderer/main.tsx

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Define token palette: navy primary, white surface, icy-blue background, cyan accent, neutral grey borders; check contrast ratios (WCAG AA for text) and record them.
2. Implement primitives with accessible roles, keyboard support, focus trap in dialogs, aria-live for toasts.
3. Build shell with rail icons for: Dashboard, Brand, Strategy, Scripts, Creative, Assets, Editor, Templates, Renders, Instagram, Calendar, Analytics, Growth, Settings.
4. Add a developer-only "Design System" route (hidden in production) showing all components and states.
5. Persist rail collapsed state in localStorage temporarily; migrate to settings in 1.6 (note in docs).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Shortcut registry: `registerShortcut({id, keys, description, scope, handler})` with conflict detection

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Route render errors caught by boundary with copyable error id
- Font load failure falls back to system UI font

### 5c. Security considerations
- No remote fonts/icons; CSP stays strict.

## 6. Dependencies

- Phase dependencies: Phase 1.1 — Electron main, preload and renderer architecture (secure IPC).
- Phases that depend on this one: Phase 1.3.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Component tests (Vitest + Testing Library) for Dialog focus trap, Toast, Tabs keyboard nav, SplitPane resize clamp
- typecheck, lint, build
- Visual check of /design-system route recorded (screenshot via Playwright if available)

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Every top-level route reachable and honestly labelled
- [ ] Contrast ratios documented and compliant
- [ ] Keyboard-only navigation works across shell
- [ ] No dark default

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Design system
- App shell

## 10. Completion report (template — fill in with real results)

```
Phase 1.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 1.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 1.3 — Global state, configuration and logging** (`PHASE_01_03.md`).
- This phase provides to dependents: Design system; App shell.
- Dependents will assume: Phase 1.3 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
