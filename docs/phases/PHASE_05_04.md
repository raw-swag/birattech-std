# Phase 5.4 — Voiceover and TTS integration

> **Group:** Phase 5 — Creative and AI video tools
> **Status:** pending
> **Depends on:** Phase 5.3
> **Executed by command:** `Execute Phase 5.4`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Integrate local TTS (Piper or compatible), generate voiceover from scripts, align to timeline and replace voiceovers.

## 2. Scope

**In scope**
- TtsProvider adapter (VERIFY Piper CLI/flags and voice model licences)
- Voice selection with licence notes; speed/pitch params where supported
- Generate per scene or whole script; place as voiceover clips; re-generate per scene preserving timing policy
- Auto word-timings via forced alignment fallback: re-transcribe generated audio with STT to get word timings (optional)
- Voiceover replacement flow keeping subtitles in sync prompt

**Out of scope (do NOT build in this phase)**
- Voice cloning (not planned)

## 3. Architecture decisions

- Generated audio registered as assets (source=generated) with attribution/licence metadata.

## 4. Files and modules involved

**Inspect first**
- src/main/features/voice/*

**Create**
- src/main/ai/adapters/piper.ts
- src/main/features/voice/tts.ts
- src/renderer/features/editor/panels/Voiceover.tsx
- tests/integration/piper-mock.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Verify interface; implement adapter + job.
2. Implement duration fitting policy: report mismatch vs scene duration and offer adjust-clip-speed or edit-script (never silently stretch).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- VoiceoverRequest { text, voiceId, speed }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Voice model missing -> setup guidance

### 5c. Security considerations
- spawn argv; text via stdin or temp file not shell.

## 6. Dependencies

- Phase dependencies: Phase 5.3 — Local speech transcription (whisper.cpp).
- Phases that depend on this one: none.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Mock integration; fitting policy unit tests

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Scene voiceovers appear on voiceover track and are replaceable
- [ ] Licence metadata stored

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- TTS/voiceover

## 10. Completion report (template — fill in with real results)

```
Phase 5.4 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 5.5
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 5.5 — Optional ComfyUI image-generation integration** (`PHASE_05_05.md`).
- This phase provides to dependents: TTS/voiceover.

- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
