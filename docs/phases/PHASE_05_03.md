# Phase 5.3 — Local speech transcription (whisper.cpp)

> **Group:** Phase 5 — Creative and AI video tools
> **Status:** pending
> **Depends on:** Phase 5.2, Phase 2.2
> **Executed by command:** `Execute Phase 5.3`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Integrate whisper.cpp (or compatible) for transcription with word timestamps and automatic subtitle generation.

## 2. Scope

**In scope**
- STT provider adapter via CLI/server (VERIFY current binary names/flags and licence of chosen models)
- Audio extraction to 16 kHz mono WAV via FFmpeg argv
- Job with progress/cancel; transcripts stored
- Transcript -> cues generator (line breaking, timing, word timings)
- Language selection/auto-detect; model path configuration

**Out of scope (do NOT build in this phase)**
- TTS

## 3. Architecture decisions

- Adapter behind SttProvider; reports capabilities (word timestamps yes/no).

## 4. Files and modules involved

**Inspect first**
- src/main/ai/types.ts
- src/main/core/jobs/*

**Create**
- src/main/ai/adapters/whisperCpp.ts
- src/main/features/voice/transcribe.ts
- src/shared/subtitles/fromTranscript.ts
- docs/LOCAL_AI_SETUP.md (STT section)
- tests/integration/whisper-mock.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Verify binary interface from official repo/docs; record.
2. Parse outputs (JSON) robustly; unit test with captured sample outputs (hand-made fixtures, labelled).
3. Implement cancellation killing process tree.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Transcript { language, segments[], words[] }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Binary/model not configured -> disabled with setup instructions
- Non-speech audio -> empty transcript handled

### 5c. Security considerations
- spawn with argv; model/binary paths validated as files.

## 6. Dependencies

- Phase dependencies: Phase 5.2 — Subtitle engine; Phase 2.2 — Local media storage.
- Phases that depend on this one: Phase 5.4.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Mock-binary integration tests; optional live test if whisper available (report honestly)

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Given a speech clip (if live available) cues generated and editable; otherwise mock-verified pipeline documented as not live-tested

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Transcription

## 10. Completion report (template — fill in with real results)

```
Phase 5.3 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 5.4
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 5.4 — Voiceover and TTS integration** (`PHASE_05_04.md`).
- This phase provides to dependents: Transcription.
- Dependents will assume: Phase 5.4 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
