# Phase 4.1 — Video preview engine

> **Group:** Phase 4 — Video editor core
> **Status:** pending
> **Depends on:** Phase 4.0, Phase 2.2
> **Executed by command:** `Execute Phase 4.1`

## 0. Execution protocol (read first)

1. Read `docs/PROJECT_STATE.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `PHASE_REGISTRY.md`, `DECISIONS.md`, `TEST_STATUS.md` and this file. Do not rely on earlier conversation.
2. Verify every dependency below is marked complete in `PHASE_REGISTRY.md`. If not, stop and report.
3. Inspect existing code before modifying it; reuse what works.
4. Execute **only this phase**. Never start the next one.
5. Verify any item tagged **VERIFY** against current official docs / package registry before relying on it.
6. At the end: run tests, fix issues, update docs, write the completion report (section 10), give the exact next command, then **STOP**.

## 1. Objective

Build the preview compositor and playback clock that renders a project at the current time using proxies.

## 2. Scope

**In scope**
- Editor route layout skeleton (library | preview | properties | timeline) with resizable panels persisted
- Playback clock (play/pause/seek/loop), frame-accurate seek display, timecode
- Compositor: draws active video/image/text layers in z-order with transforms to a 9:16 canvas; safe-area guides; fullscreen
- Audio playback of active clips (WebAudio graph) synchronized to clock
- Proxy usage with fallback to original; buffering state indicator

**Out of scope (do NOT build in this phase)**
- Editing operations (4.3+)

## 3. Architecture decisions

- Canvas 2D or WebGL (decide by spike; record). Start with Canvas2D + `<video>` frame sources; measure dropped frames.
- Audio is master clock when audio present.
- Preview is documented as an approximation (fidelity gaps list kept in docs/DECISIONS.md).

## 4. Files and modules involved

**Inspect first**
- src/shared/timeline/*
- src/main/app/protocols.ts

**Create**
- src/renderer/features/editor/{EditorPage,Layout,PreviewPanel}.tsx
- src/renderer/features/editor/engine/{clock,compositor,audioGraph,mediaPool}.ts
- src/renderer/stores/editorStore.ts
- tests/unit/editor/clock.test.ts
- tests/e2e/preview.spec.ts

**Modify**
- src/renderer/app/routes.tsx

(Exact paths may adjust to existing conventions found during inspection; record deviations in DECISIONS.md.)

## 5. Implementation instructions

1. Implement clock with deterministic fake-timer tests.
2. Implement media pool managing `<video>` elements per source with seek throttling.
3. Implement compositor draw order and transforms; unit-test transform math.
4. Load a test project built programmatically from fixtures; verify visually via Playwright screenshot of known frame vs expected pixels at sampled points.

General rules for every phase:
- Write tests alongside code, not after.
- Do not add dependencies without the Rule 5 check (exists, compatible, licence, maintained, not already covered); record each in DECISIONS.md.
- Mark any control that is not yet functional as "Not implemented yet" in the UI.
- No hardcoded demo data presented as real.

### 5a. Data structures, API contracts and UI requirements
- `Compositor.renderFrame(project, tFrames)`

UI requirements (where this phase has UI): loading skeletons, empty states, error states, confirmation for destructive actions, keyboard accessibility, design-system components only.

### 5b. Error cases
- Missing media shows placeholder frame with warning badge (never silent black)

### 5c. Security considerations
- Media only via rrs-media protocol.

## 6. Dependencies

- Phase dependencies: Phase 4.0 — Timeline architecture (pure engine); Phase 2.2 — Local media storage.
- Phases that depend on this one: Phase 4.2.
- External tools/packages: record the exact versions actually used in DECISIONS.md.

## 7. Testing requirements

Run (where configured) typecheck, lint, unit, integration, relevant e2e, and build. Phase-specific:

- Clock/transform unit tests; Playwright pixel-sample test on fixture project; performance measurement 1080x1920 preview at 30 fps on dev machine recorded

Rules: never report a test as passed unless it was actually run; failures are diagnosed and fixed within this phase where possible; out-of-phase issues are documented accurately in TEST_STATUS.md.

## 8. Acceptance criteria

- [ ] Play/pause/seek works with multiple layers and audio
- [ ] Panels resize and persist
- [ ] Perf numbers recorded honestly

## Definition of done

- All acceptance criteria met with evidence (command output summaries recorded in TEST_STATUS.md).
- `typecheck`, `lint`, tests and `build` green (or failures documented as pre-existing/out-of-phase with justification).
- No fake controls/data; documentation updated (PROJECT_STATE, PHASE_REGISTRY, DEVELOPMENT_ROADMAP, TEST_STATUS, DECISIONS if needed).
- Completion report delivered; execution stopped.

## 9. Expected outputs

- Preview engine

## 10. Completion report (template — fill in with real results)

```
Phase 4.1 completion report
Status: complete | complete-with-known-issues | blocked
What changed: ...
Files created: ...
Files modified: ...
Dependencies added (name@version, licence): ...
Tests executed (exact commands) and REAL results: ...
Acceptance criteria: each item pass/fail with evidence
Known issues / deviations: ...
Pending work: ...
Next command: Execute Phase 4.2
```

## 11. Next-phase dependency information

- Next in registry order: **Phase 4.2 — Media track and clip model in the UI** (`PHASE_04_02.md`).
- This phase provides to dependents: Preview engine.
- Dependents will assume: Phase 4.2 can rely on this phase's acceptance criteria being met.
- Before finishing, write in PROJECT_STATE.md any interfaces, file locations or decisions the next phase needs.
