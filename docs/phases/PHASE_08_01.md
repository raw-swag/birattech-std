# Phase 8.1 — Version locking

> **Group:** Phase 8 — Scheduling and approval
> **Status:** pending
> **Depends on:** Phase 8.0
> **Executed by command:** `Execute Phase 8.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Guarantee that what is approved is exactly what is published via content hashing and locking.

## 2. Scope

**In scope**
- content_version_hash over (render file sha256, caption, hashtags, publish settings)
- Lock at approval: render file protected from deletion; caption edits create new version and invalidate approval
- Pre-publish re-hash verification; mismatch blocks publish with explanation
- Version history on posts

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Hash computed in main; verification step mandatory in publisher.

## 4. Files and modules involved

**Inspect first**
- src/main/features/calendar/approval.ts

**Create**
- src/main/features/calendar/versioning.ts
- tests/integration/version-lock.test.ts

**Modify**
- src/main/features/instagram/publish/checks.ts

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement hash and lock; tamper test (modify file after approval -> publish blocked).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- PostVersion { hash, renderSha256, captionHash, createdAt }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Tampering detected -> blocked + notification

### 5c. Security considerations
- Integrity gate.

## 6. Dependencies

- Phase dependencies: Phase 8.0 — Content approval workflow.
- Phases that depend on this one: Phase 8.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Tamper tests for file, caption, hashtags

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Any post-approval change blocks publication until re-approved

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Version locking

## 10. Completion report (template — fill in with real results)

```
Phase 8.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 8.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 8.2 — Calendar interface** (`PHASE_08_02.md`).
- This phase provides to dependents: Version locking.
- Dependents will assume: Phase 8.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
