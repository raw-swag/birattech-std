# Phase 7.3 — Media hosting / upload strategy

> **Group:** Phase 7 — Instagram integration
> **Status:** pending
> **Depends on:** Phase 7.2
> **Executed by command:** `Execute Phase 7.3`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement whichever upload path 7.0 verified (resumable upload and/or user-configured remote hosting) with explicit configuration, no silent paid services.

## 2. Scope

**In scope**
- If hosting required: `MediaHostProvider` interface + adapters verified for local-first users, e.g. S3-compatible (user bucket/R2/MinIO) and "user-provided public URL via tunnel" documented as advanced option; presigned-URL temporary uploads with expiry and post-publish deletion
- If resumable upload supported: implement it instead/also
- Config UI with test-upload and cost/privacy notice ("uploads your video to the storage you configure")
- Cleanup of temp remote objects after publish or failure
- Fallback state: none configured -> Manual export flow (7.6)

**Out of scope (do NOT build in this phase)**
- None.

## 3. Architecture decisions

- Provider credentials in secrets; bucket policy guidance in docs (private bucket + presigned GET, short expiry).
- Choose AWS SDK or minimal signed-request implementation only after dependency evaluation (size/licence).

## 4. Files and modules involved

**Inspect first**
- docs/INSTAGRAM_NOTES.md

**Create**
- src/main/features/instagram/hosting/{types,s3,resumable}.ts
- src/renderer/features/instagram/HostingSettings.tsx
- tests/integration/hosting-mock.test.ts
- docs/MEDIA_HOSTING.md

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement per verified strategy; test with a local S3-compatible mock (e.g. MinIO binary or in-process mock server).
2. Ensure video URL fetchable by Meta is verified by a probe where possible (HEAD request check from the app side only confirms reachability from user machine — document limit).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `MediaHostProvider { upload(file, {expiresSec}) => {url, cleanup()} }`

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Upload failure retry with resume; expired URL detection before publish

### 5c. Security considerations
- Never make bucket public by default; short-lived URLs; delete after use.

## 6. Dependencies

- Phase dependencies: Phase 7.2 — Secure token handling and refresh.
- Phases that depend on this one: Phase 7.4.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Mock upload/cleanup tests; expiry test

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] With provider configured, a render can be staged and cleaned up (mock)
- [ ] Without provider, UI clearly directs to manual fallback

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Upload path

## 10. Completion report (template — fill in with real results)

```
Phase 7.3 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 7.4
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 7.4 — Reel publishing** (`PHASE_07_04.md`).
- This phase provides to dependents: Upload path.
- Dependents will assume: Phase 7.4 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
