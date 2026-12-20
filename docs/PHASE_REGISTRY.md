# Phase Registry

Single source of truth for phase status and command interpretation.
Statuses: `pending` | `active` | `complete` | `complete-with-known-issues` | `blocked`.
Update this file at the end of every phase (Rule 7).

## Command interpretation

| Command | Meaning |
|---|---|
| `Execute Phase N` | Execute the first unit of Phase N (**Phase N.0**) only. Subphases are NEVER chained automatically. |
| `Execute Phase N.M` | Execute exactly the prompt `docs/phases/PHASE_NN_MM.md`. |
| `Execute next phase` | Find the first `pending` phase in the table below (registry order) whose dependencies are all complete; execute only that one. |
| `Continue` | Resume the phase whose status is `active` (not the next). |
| `Fix all Phase N issues` | Read Phase N docs + TEST_STATUS.md, diagnose unresolved Phase N problems (all N.x), fix them, start no other phase. |
| `Audit the project` | Project-wide architecture/code/functionality/test audit; no unrelated new features. Report findings, fix only defects if asked. |
| `Show project status` | Summarize completed phases, active phase, blocked items, next task from these docs. |
| `Prepare next phase` | Review previous phase, verify prerequisites, refine the next phase prompt file; do not execute it. |
| `Recheck the entire project` | Same as `Audit the project`. |

Phase 0 is complete. Phase 1 begins with `Execute Phase 1` (= Phase 1.0).

## Registry

### Phase 0 — Reconnaissance and architecture

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 0.0 | Repository reconnaissance and complete architecture (docs only) | — | complete | `phases/PHASE_00_00.md` |

### Phase 1 — Application foundation

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 1.0 | Project initialization and architecture setup | 0.0 | complete | `phases/PHASE_01_00.md` |
| 1.1 | Electron main, preload and renderer architecture (secure IPC) | 1.0 | complete | `phases/PHASE_01_01.md` |
| 1.2 | Application navigation and design system | 1.1 | complete | `phases/PHASE_01_02.md` |
| 1.3 | Global state, configuration and logging | 1.2 | complete | `phases/PHASE_01_03.md` |
| 1.4 | SQLite setup and migrations | 1.3 | complete | `phases/PHASE_01_04.md` |
| 1.5 | Local project persistence and recovery | 1.4 | complete | `phases/PHASE_01_05.md` |
| 1.6 | Application settings and initial onboarding | 1.5 | complete | `phases/PHASE_01_06.md` |

### Phase 2 — Brand and asset management

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 2.0 | Biratech workspace and Brand Studio | 1.6 | complete | `phases/PHASE_02_00.md` |
| 2.1 | Brand configuration and design tokens | 2.0 | complete | `phases/PHASE_02_01.md` |
| 2.2 | Local media storage | 2.1 | complete | `phases/PHASE_02_02.md` |
| 2.3 | Asset Library | 2.2 | complete | `phases/PHASE_02_03.md` |
| 2.4 | Metadata, tagging, search and previews | 2.3 | complete | `phases/PHASE_02_04.md` |

### Phase 3 — AI content intelligence

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 3.0 | AI provider abstraction | 2.4 | complete | `phases/PHASE_03_00.md` |
| 3.1 | Local LLM integration (Ollama / llama.cpp) | 3.0 | complete | `phases/PHASE_03_01.md` |
| 3.2 | Brand-aware content strategist | 3.1, 2.0 | complete | `phases/PHASE_03_02.md` |
| 3.3 | Idea generation and scoring | 3.2 | complete | `phases/PHASE_03_03.md` |
| 3.4 | Script generation (Script Studio) | 3.3 | complete | `phases/PHASE_03_04.md` |
| 3.5 | Storyboard generation | 3.4 | complete | `phases/PHASE_03_05.md` |
| 3.6 | Captions and hashtag generation | 3.4 | complete | `phases/PHASE_03_06.md` |
| 3.7 | Prompt management and generation history | 3.6 | complete | `phases/PHASE_03_07.md` |

### Phase 4 — Video editor core

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 4.0 | Timeline architecture (pure engine) | 3.7 | complete | `phases/PHASE_04_00.md` |
| 4.1 | Video preview engine | 4.0, 2.2 | complete | `phases/PHASE_04_01.md` |
| 4.2 | Media track and clip model in the UI | 4.1, 3.5 | complete | `phases/PHASE_04_02.md` |
| 4.3 | Drag-and-drop editing | 4.2 | complete | `phases/PHASE_04_03.md` |
| 4.4 | Trim and split | 4.3 | complete | `phases/PHASE_04_04.md` |
| 4.5 | Multi-track editing | 4.4 | complete | `phases/PHASE_04_05.md` |
| 4.6 | Text and overlays, properties panel | 4.5, 2.1 | complete | `phases/PHASE_04_06.md` |
| 4.7 | Audio editing | 4.5 | complete | `phases/PHASE_04_07.md` |
| 4.8 | Undo, redo and autosave | 4.6, 4.7 | complete | `phases/PHASE_04_08.md` |
| 4.9 | Project recovery and editor hardening | 4.8 | complete | `phases/PHASE_04_09.md` |

### Phase 5 — Creative and AI video tools

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 5.0 | Template system | 4.9 | complete | `phases/PHASE_05_00.md` |
| 5.1 | Text animation system | 5.0, 4.6 | complete | `phases/PHASE_05_01.md` |
| 5.2 | Subtitle engine | 4.6 | complete | `phases/PHASE_05_02.md` |
| 5.3 | Local speech transcription (whisper.cpp) | 5.2, 2.2 | complete | `phases/PHASE_05_03.md` |
| 5.4 | Voiceover and TTS integration | 5.3 | complete | `phases/PHASE_05_04.md` |
| 5.5 | Optional ComfyUI image-generation integration | 5.0, 3.0 | complete | `phases/PHASE_05_05.md` |
| 5.6 | Reusable motion graphics; close Phase 5 | 5.1, 5.5 | complete | `phases/PHASE_05_06.md` |

### Phase 6 — Rendering and export

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 6.0 | FFmpeg architecture and feasibility spikes | 5.6 | complete | `phases/PHASE_06_00.md` |
| 6.1 | Timeline-to-render conversion | 6.0 | complete | `phases/PHASE_06_01.md` |
| 6.2 | Rendering worker and queue | 6.1, 2.2 | complete | `phases/PHASE_06_02.md` |
| 6.3 | Export profiles | 6.2 | complete | `phases/PHASE_06_03.md` |
| 6.4 | Progress and cancellation | 6.2 | complete | `phases/PHASE_06_04.md` |
| 6.5 | Technical quality validation | 6.3, 6.4 | complete | `phases/PHASE_06_05.md` |
| 6.6 | Render history, output interface and recovery; close Phase 6 | 6.5 | complete | `phases/PHASE_06_06.md` |

### Phase 7 — Instagram integration

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 7.0 | Meta developer configuration and API verification | 6.6 | complete | `phases/PHASE_07_00.md` |
| 7.1 | OAuth and account connection | 7.0 | complete | `phases/PHASE_07_01.md` |
| 7.2 | Secure token handling and refresh | 7.1 | complete | `phases/PHASE_07_02.md` |
| 7.3 | Media hosting / upload strategy | 7.2 | complete | `phases/PHASE_07_03.md` |
| 7.4 | Reel publishing | 7.3, 6.6 | complete | `phases/PHASE_07_04.md` |
| 7.5 | Publication tracking and error handling | 7.4 | complete | `phases/PHASE_07_05.md` |
| 7.6 | Manual publishing fallback; close Phase 7 | 7.5 | complete | `phases/PHASE_07_06.md` |

### Phase 8 — Scheduling and approval

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 8.0 | Content approval workflow | 7.6 | pending | `phases/PHASE_08_00.md` |
| 8.1 | Version locking | 8.0 | pending | `phases/PHASE_08_01.md` |
| 8.2 | Calendar interface | 8.1, 3.3 | pending | `phases/PHASE_08_02.md` |
| 8.3 | Local scheduler | 8.2, 7.4 | pending | `phases/PHASE_08_03.md` |
| 8.4 | Persistent publishing queue | 8.3 | pending | `phases/PHASE_08_04.md` |
| 8.5 | Retry and failure recovery | 8.4, 7.5 | pending | `phases/PHASE_08_05.md` |
| 8.6 | Notification system; close Phase 8 | 8.5 | pending | `phases/PHASE_08_06.md` |

### Phase 9 — Analytics and growth intelligence

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 9.0 | Instagram Insights integration | 8.6 | pending | `phases/PHASE_09_00.md` |
| 9.1 | Metric normalization and historical storage | 9.0 | pending | `phases/PHASE_09_01.md` |
| 9.2 | Analytics dashboard | 9.1 | pending | `phases/PHASE_09_02.md` |
| 9.3 | Reel comparison | 9.2 | pending | `phases/PHASE_09_03.md` |
| 9.4 | Hook, pillar and publishing-window analysis | 9.3, 3.4 | pending | `phases/PHASE_09_04.md` |
| 9.5 | Growth recommendations (Growth Advisor) | 9.4, 3.2 | pending | `phases/PHASE_09_05.md` |
| 9.6 | Boost Advisor; close Phase 9 | 9.5 | pending | `phases/PHASE_09_06.md` |

### Phase 10 — Guarded automation

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 10.0 | Automation rules engine | 9.6 | pending | `phases/PHASE_10_00.md` |
| 10.1 | AI-assisted content calendar | 10.0, 8.2 | pending | `phases/PHASE_10_01.md` |
| 10.2 | Automated draft production | 10.1, 5.6, 6.6 | pending | `phases/PHASE_10_02.md` |
| 10.3 | Automated technical validation | 10.2, 6.5 | pending | `phases/PHASE_10_03.md` |
| 10.4 | Approval-gated publishing | 10.3, 8.6 | pending | `phases/PHASE_10_04.md` |
| 10.5 | Optional controlled Autopilot; close Phase 10 | 10.4 | pending | `phases/PHASE_10_05.md` |

### Phase 11 — Quality, performance and production readiness

| Phase | Title | Depends on | Status | Prompt file |
|---|---|---|---|---|
| 11.0 | Full regression testing | 10.5 | pending | `phases/PHASE_11_00.md` |
| 11.1 | Editor performance optimization | 11.0 | pending | `phases/PHASE_11_01.md` |
| 11.2 | Large-file handling | 11.1 | pending | `phases/PHASE_11_02.md` |
| 11.3 | Memory management | 11.1 | pending | `phases/PHASE_11_03.md` |
| 11.4 | Recovery and backup testing | 11.0 | pending | `phases/PHASE_11_04.md` |
| 11.5 | Security review | 11.0 | pending | `phases/PHASE_11_05.md` |
| 11.6 | Windows packaging | 11.2, 11.3, 11.4, 11.5 | pending | `phases/PHASE_11_06.md` |
| 11.7 | Installer and application distribution | 11.6 | pending | `phases/PHASE_11_07.md` |
| 11.8 | Final documentation and project closeout | 11.7 | pending | `phases/PHASE_11_08.md` |

Total planned units: 81 (including Phase 0).
