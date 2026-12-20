# Phase 7.0 — Meta developer configuration and API verification

> **Group:** Phase 7 — Instagram integration
> **Status:** pending
> **Depends on:** Phase 6.6
> **Executed by command:** `Execute Phase 7.0` (also `Execute Phase 7`)

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Research and record the CURRENT official Instagram publishing/insights requirements and produce setup documentation; implement nothing against unverified assumptions.

## 2. Scope

**In scope**
- Read current official Meta docs (use web search/fetch) for: Instagram API with Instagram Login vs Facebook Login, account requirements (professional), app creation, permissions/scopes for content publishing and insights, App Review/Advanced vs Standard access and whether it is needed for own-account use (development mode, roles/testers), redirect URI rules (localhost/custom protocol/HTTPS requirements), token types/lifetimes/refresh, reel publishing flow (container creation, status polling, publish), video requirements (formats, duration, size, aspect, codec) and whether `video_url` must be public vs resumable upload, publishing rate limits, insights metrics for reels and their availability windows, error codes
- Write docs/INSTAGRAM_NOTES.md: each fact with source URL and retrieval date, marked VERIFIED/UNCLEAR
- Write docs/INSTAGRAM_SETUP.md: step-by-step user instructions to create the Meta app/test roles
- Decision records: login flow choice, redirect strategy, hosting strategy
- Update affected earlier assumptions (caption limits, export constraints)
- Define `InstagramClient` interface and error taxonomy (no network code beyond optional doc-verified smoke if the user has credentials)

**Out of scope (do NOT build in this phase)**
- Any publishing implementation

## 3. Architecture decisions

- If official docs state a public URL is required for reel upload and no resumable alternative exists for the chosen flow: Phase 7.3 implements MediaHostProvider; otherwise 7.3 shrinks to resumable upload. Decide here.

## 4. Files and modules involved

**Inspect first**
- docs/ARCHITECTURE.md §10

**Create**
- docs/INSTAGRAM_NOTES.md
- docs/INSTAGRAM_SETUP.md
- src/main/features/instagram/types.ts (interfaces only)

**Modify**
- docs/DECISIONS.md
- docs/phases/PHASE_07_01..06.md (update specifics if verification changes them)
- docs/DEVELOPMENT_ROADMAP.md

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Collect facts only from developers.facebook.com official pages; cite each.
2. If the docs are unreachable/ambiguous, mark UNCLEAR and ask the owner a specific question (this is a genuine blocker per Rule 9).
3. Revise Phase 7.1–7.6 prompts to match verified facts.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `InstagramClient { getAccount(), createReelContainer(), getContainerStatus(), publishContainer(), getMedia(), getInsights(), refreshToken() }` (final method set per verification)

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- n/a (documentation)

### 5c. Security considerations
- Instruct user never to share app secret; secrets stored via secrets service only.

## 6. Dependencies

- Phase dependencies: Phase 6.6 — Render history, output interface and recovery; close Phase 6.
- Phases that depend on this one: Phase 7.1.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Docs review checklist: every claim has a source and date; no endpoint listed without a source

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] INSTAGRAM_NOTES.md complete with sources
- [ ] Later phase prompts revised to verified facts
- [ ] Owner questions (if any) listed

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Verified Instagram requirements

## 10. Completion report (template — fill in with real results)

```
Phase 7.0 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 7.1
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 7.1 — OAuth and account connection** (`PHASE_07_01.md`).
- This phase provides to dependents: Verified Instagram requirements.
- Dependents will assume: Phase 7.1 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
