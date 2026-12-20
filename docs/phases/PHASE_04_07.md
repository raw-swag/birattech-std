# Phase 4.7 — Audio editing

> **Group:** Phase 4 — Video editor core
> **Status:** pending
> **Depends on:** Phase 4.5
> **Executed by command:** `Execute Phase 4.7`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement audio clips (voiceover, music, SFX), waveforms, volume, fades, ducking, mixing and loudness metering.

## 2. Scope

**In scope**
- Waveform generation (cached derivative) and display
- Volume envelope via keyframes, fade in/out handles
- Per-track gain, mute/solo
- Auto-ducking of music under voiceover (rule-based, parameters editable, represented in the model as computed envelope or render-time sidechain parameter — decide & document)
- Loudness meter (preview-side approximate) with target guidance (e.g. LUFS target setting; VERIFY platform recommendations before hardcoding any number)
- Voiceover recording via microphone (optional, behind permission prompt)

**Out of scope (do NOT build in this phase)**
- TTS/STT (5.3/5.4)

## 3. Architecture decisions

- Render-side loudness normalization (loudnorm two-pass) designed in 6.1; model stores only user intent.

## 4. Files and modules involved

**Inspect first**
- src/renderer/features/editor/engine/audioGraph.ts

**Create**
- src/main/features/media/waveform.ts
- src/renderer/features/editor/timeline/AudioClipView.tsx
- src/shared/timeline/audio/{envelope,ducking}.ts
- tests/unit/timeline/ducking.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement envelope math with tests.
2. Implement waveform extraction via FFmpeg (argv) to PCM peaks file.
3. Implement mic permission handling in main (explicit allow only for recording UI).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Audio props: volume (0..2 linear), fadeInFrames, fadeOutFrames, envelope keyframes

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Clip without audio stream flagged; mic denied handled

### 5c. Security considerations
- Permission handler allows `media` only for the recording flow, then denies again.

## 6. Dependencies

- Phase dependencies: Phase 4.5 — Multi-track editing.
- Phases that depend on this one: Phase 4.8.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Envelope/ducking unit tests; waveform generation integration test on fixture sine wave (peaks match expectation)

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Mixing audible and matches engine values in preview
- [ ] Waveforms render

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Audio editing

## 10. Completion report (template — fill in with real results)

```
Phase 4.7 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 4.8
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 4.8 — Undo, redo and autosave** (`PHASE_04_08.md`).
- This phase provides to dependents: Audio editing.
- Dependents will assume: Phase 4.8 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
