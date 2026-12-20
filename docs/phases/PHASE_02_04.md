# Phase 2.4 — Metadata, tagging, search and previews

> **Group:** Phase 2 — Brand and asset management
> **Status:** pending
> **Depends on:** Phase 2.3
> **Executed by command:** `Execute Phase 2.4`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Add tags, notes, metadata editing, FTS5 search, advanced filters, duplicate review and usage tracking reports; close Phase 2.

## 2. Scope

**In scope**
- tags + asset_tags, notes, license_note, source attribution fields
- FTS5 index kept in sync via triggers
- Filters: kind, tag(s), folder, duration/resolution ranges, orientation, date, source, missing/duplicate flags
- Duplicate groups view with keep/merge actions (merge = repoint usages, trash duplicate)
- Usage tracking: function `recordUsages(projectId, assetIds)` called on project save (hook point), usage list in asset details
- Phase 2 closing audit

**Out of scope (do NOT build in this phase)**
- AI auto-tagging (optional later)

## 3. Architecture decisions

- FTS5 availability in chosen SQLite build must be verified in 1.4; if absent, fall back to LIKE with indexes and document.

## 4. Files and modules involved

**Inspect first**
- src/main/features/assets/*

**Create**
- src/main/db/schema/tags.ts
- src/main/features/assets/{tags,search,duplicates,usage}.ts
- src/renderer/features/assets/{Filters,TagEditor,Duplicates}.tsx
- tests/integration/asset-search.test.ts

**Modify**
- drizzle/*

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Write migration with FTS table + triggers; test insert/update/delete sync.
2. Implement query builder that composes filters safely (parameterized only).
3. Implement duplicate merge transactionally.
4. Add usage hook to project save service (no-op until editor exists, but tested with synthetic project JSON referencing assetIds).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `assets:search({q, filters, sort, cursor})` returns page + total

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Malformed FTS query -> sanitized/escaped, never SQL error to user

### 5c. Security considerations
- Parameterized queries only; FTS input escaped.

## 6. Dependencies

- Phase dependencies: Phase 2.3 — Asset Library.
- Phases that depend on this one: Phase 3.0.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Integration search ranking/filters/pagination; trigger sync; merge transaction rollback on error
- Performance check with 5,000 rows recorded

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Search returns relevant results < 100 ms on 5k rows (recorded)
- [ ] Duplicate merge keeps usages intact
- [ ] Phase 2 complete report

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Phase 2 complete

## 10. Completion report (template — fill in with real results)

```
Phase 2.4 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 3.0
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 3.0 — AI provider abstraction** (`PHASE_03_00.md`).
- This phase provides to dependents: Phase 2 complete.
- Dependents will assume: Phase 3.0 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
