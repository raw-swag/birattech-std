# Phase 5.2 — Subtitle engine

> **Group:** Phase 5 — Creative and AI video tools
> **Status:** pending
> **Depends on:** Phase 4.6
> **Executed by command:** `Execute Phase 5.2`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Implement subtitle model, styles, positioning, word highlighting and manual editing.

## 2. Scope

**In scope**
- Subtitle track cue model: text, start/end, optional word timings
- Style presets (box, outline, karaoke highlight, pop-in, minimal) + custom styles; safe-area-aware positioning
- Subtitle editor panel: list editing, split/merge cues, nudge timing, find/replace
- Import/export SRT/VTT; ASS generation (pure function) from cues+style for rendering
- Reading-speed and line-length warnings

**Out of scope (do NOT build in this phase)**
- Auto-generation (5.3)

## 3. Architecture decisions

- ASS generation is a pure function shared with the render engine; golden-file tests.

## 4. Files and modules involved

**Inspect first**
- src/shared/timeline/model.ts

**Create**
- src/shared/subtitles/{model,srt,vtt,ass,style,lint}.ts
- src/renderer/features/editor/panels/Subtitles.tsx
- tests/unit/subtitles/*.test.ts

**Modify**
- None.

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement parsers/serializers with fuzz tests on malformed input.
2. Implement ASS generator and verify by rendering a sample with FFmpeg and ffprobe/visual check.
3. Implement lint rules (max chars per line, cps).

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- Cue { id, startFrame, endFrame, text, words?: [{text,startFrame,endFrame}] }

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Overlapping cues flagged
- Invalid timecodes rejected

### 5c. Security considerations
- Text escaped for ASS (override-tag injection prevented: braces/backslashes escaped).

## 6. Dependencies

- Phase dependencies: Phase 4.6 — Text and overlays, properties panel.
- Phases that depend on this one: Phase 5.3.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Golden ASS output tests; SRT/VTT roundtrip; escape tests

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Manual editing of every cue possible
- [ ] ASS output renders correctly in a real FFmpeg test

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Subtitle engine

## 10. Completion report (template — fill in with real results)

```
Phase 5.2 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 5.3
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 5.3 — Local speech transcription (whisper.cpp)** (`PHASE_05_03.md`).
- This phase provides to dependents: Subtitle engine.
- Dependents will assume: Phase 5.3 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
