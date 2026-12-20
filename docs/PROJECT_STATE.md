# Project State — Biratech Reel Studio

Last updated: 2026-12-20 (end of Phase 3.0)

## Summary

- **Product:** Biratech Reel Studio — local-first Windows desktop app (Electron/React/TypeScript) for AI-assisted Instagram Reel production, editing, rendering, publishing and analysis.
- **Current phase:** none active. **Phase 3.0 complete** (AI provider abstraction).
- **Next command:** `Execute Phase 3.1` (= Phase 3.1 — Local LLM integration (Ollama / llama.cpp)).
- **Code written:** AI provider interfaces (`src/main/ai/types.ts`), structured-output JSON extraction & repair (`src/main/ai/structured.ts`), `AiProviderRegistry` (`src/main/ai/registry.ts`), `FakeLlmProvider` (`src/main/ai/testing/fakeProvider.ts`), `ai_providers`/`ai_models`/`ai_generations` tables (`src/main/db/schema/ai.ts`, `drizzle/0006_wandering_silhouette.sql`), `ai:*` IPC (`src/shared/ipc/ai.ts`), and `AiProvidersPanel` (`src/renderer/features/settings/AiProviders.tsx`).

## Completed phases

| Phase | Result | Date |
|---|---|---|
| 0.0 | Architecture, DB design, roadmap, registry (81 units), risk register, 81 phase prompt files | 2026-12-20 |
| 1.0 | Project initialization: package.json, lockfile, tsconfig refs, electron-vite, ESLint boundaries, Vitest, Tailwind, minimal window | 2026-12-20 |
| 1.1 | Hardened Electron process model, CSP, navigation/permission guards, rrs-media:// deny-all skeleton, Zod-validated IPC, preload bridge, TanStack Query | 2026-12-20 |
| 1.2 | Light theme design tokens, accessible UI primitives, shortcut registry, collapsible Shell, 14 honest routes, ErrorBoundary | 2026-12-20 |
| 1.3 | Rotating JSON-lines logger with redaction, paths/config services, logs IPC, global error handlers, Zustand appStore, DiagnosticsPage | 2026-12-20 |
| 1.4 | `node:sqlite` client (WAL/FK/quick_check), Drizzle core schema + SQL migration, pre-migration backups, Settings/ActivityLog repos, safeStorage SecretsService | 2026-12-20 |
| 1.5 | Project v1 schema, atomic project.json saves, rolling autosave snapshots, dirty-exit & corrupt-file recovery, ProjectsPage UI | 2026-12-20 |
| 1.6 | Typed settings service, FFmpeg/FFprobe detection, 3-step onboarding wizard, real-data DashboardPage, SettingsPage | 2026-12-20 |
| 2.0 | Brand Studio (profile, voice, services, pillars, approved facts, prohibitions), `buildBrandContext`, seeded with "Biratech" name only | 2026-12-20 |
| 2.1 | Brand colors/fonts/logo, WCAG contrast checker, font/image header validation, `BrandTokens`, 9:16 preview | 2026-12-20 |

## Active / blocked

- Active: none.
- Blocked: none. Future owner questions are expected only in Phase 7.0 (Meta developer account/app details) and optionally Phase 5.3–5.5 (preferred local AI tools already installed).

## Environment facts (Phase 0 observation)

- Workspace `/home/claude` was empty (new project).
- Node v22.23.5, npm 10.9.9; ffmpeg/ffprobe 6.1.1 present (Linux). Target platform Windows 10/11 — Windows-specific behaviour is unverified in this environment and must be marked as such in completion reports.
- No Ollama/whisper.cpp/Piper/ComfyUI verified present (not checked; probe in the phases that use them).

## Key decisions so far

See `DECISIONS.md` (D-001 … D-012). Highlights: electron-vite + electron-builder, better-sqlite3 + Drizzle (spike in 1.4), safeStorage for secrets, frames-based timeline time model, ASS-first text rendering, verify-first Instagram strategy, manual publishing fallback, Autopilot opt-in.

## Resume instructions (for a fresh session with no memory)

1. Read this file, `PHASE_REGISTRY.md` (command semantics + statuses), `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `DECISIONS.md`, `TEST_STATUS.md`.
2. Read the prompt file for the phase to execute in `docs/phases/`.
3. Execute only that phase, update docs, report, stop.

## Document map

- `ARCHITECTURE.md` — architecture, stack, folder structure, security, testing strategy
- `DATABASE_DESIGN.md` — SQLite schema plan and conventions
- `DEVELOPMENT_ROADMAP.md` — sequencing, changes from the master prompt, risk register
- `PHASE_REGISTRY.md` — command interpretation, every phase with deps/status/file
- `DECISIONS.md` — decision log
- `TEST_STATUS.md` — recorded test runs (real results only)
- `phases/PHASE_NN_MM.md` — executable prompt per phase

## Known issues / pending

- None in code (none exists). Open verification items are tagged **VERIFY** in ARCHITECTURE.md and phase files.
