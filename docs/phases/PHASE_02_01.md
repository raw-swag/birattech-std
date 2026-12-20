# Phase 2.1 — Brand configuration and design tokens

> **Group:** Phase 2 — Brand and asset management
> **Status:** pending
> **Depends on:** Phase 2.0
> **Executed by command:** `Execute Phase 2.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Add logo, colors and typography to the brand and expose them as brand design tokens usable by templates, subtitles and the editor.

## 2. Scope

**In scope**
- Logo selection (stores asset reference; if Asset Library not ready, import via a minimal file copy into workspace/brand and register asset row in 2.2 migration path — see steps)
- Brand colors with roles, hex validation, contrast checker
- Brand fonts (system fonts list + imported font files with licence note)
- `BrandTokens` pure object: colors, fonts, spacing for video use
- Brand preview card (sample vertical frame rendered in DOM)

**Out of scope (do NOT build in this phase)**
- Template application (Phase 5.0)

## 3. Architecture decisions

- Because the Asset Library arrives in 2.3, 2.1 stores logo/font references through the minimal `assets` table introduced here (columns per DATABASE_DESIGN) and 2.2/2.3 extend its repository. Record this in DECISIONS.md.
- Fonts: only files whose licence the user confirms are accepted; store licence_note.

## 4. Files and modules involved

**Inspect first**
- src/main/features/brand/*

**Create**
- src/main/db/schema/assets.ts (minimal)
- src/shared/schemas/brand-tokens.ts
- src/main/features/brand/tokens.ts
- src/main/features/fonts/{scan,register}.ts
- src/renderer/features/brand/{Colors,Typography,Logo,Preview}.tsx
- tests/unit/brand-tokens.test.ts
- tests/unit/contrast.test.ts

**Modify**
- src/main/features/brand/service.ts
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement hex normalization, contrast ratio util (WCAG) with tests.
2. Implement font enumeration (system fonts via a verified approach, VERIFY package or Electron/OS API) and font file import (ttf/otf/woff2 validation by parsing header).
3. Implement logo import with image validation (decode dimensions, size limit).
4. Generate `BrandTokens` and show live preview.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- BrandTokens { colors: Record<role,hex>, fonts: {heading,body,caption}, logo?: {assetId,path} }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Corrupt image/font -> rejected with reason
- Missing font file at render time -> flagged by validation later (6.x)

### 5c. Security considerations
- Font/image parsing in a try/catch with size limits; do not execute anything from files.

## 6. Dependencies

- Phase dependencies: Phase 2.0 — Biratech workspace and Brand Studio.
- Phases that depend on this one: Phase 2.2, Phase 4.6.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Unit: hex/contrast/tokens; font header validation with fixture fonts (use OFL-licensed fixture, record licence)
- Integration: logo import creates asset row and file copy

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Brand colors/fonts/logo persist
- [ ] Tokens object generated and previewed
- [ ] Contrast warnings visible

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Brand tokens

## 10. Completion report (template — fill in with real results)

```
Phase 2.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 2.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 2.2 — Local media storage** (`PHASE_02_02.md`).
- This phase provides to dependents: Brand tokens.
- Dependents will assume: Phase 2.2, Phase 4.6 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
