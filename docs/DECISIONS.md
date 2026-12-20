# Decision Log

Format: ID — decision — reason — status. "Proposed" decisions are confirmed (or changed) by the phase named; record the verified versions/results there.

| ID | Decision | Reason | Status / confirmed in |
|---|---|---|---|
| D-001 | Toolchain: Electron (`^45.8.2`, MIT) + electron-vite (`^6.0.0`, MIT) + Vite (`^8.4.4`, MIT) + React (`^19.3.1`, MIT) + TypeScript (`^6.0.3`, Apache-2.0) + Tailwind (`^4.3.5`, MIT) + Vitest (`^5.1.2`, MIT) + ESLint (`^9.39.5`, MIT) + Prettier (`^3.10.3`, MIT). | Matches owner stack; electron-vite gives one config for main/preload/renderer. | Confirmed in Phase 1.0 |
| D-002 | SQLite driver: better-sqlite3 + Drizzle ORM (drizzle-kit migrations). Fallback: Node built-in `node:sqlite` if the native module cannot be reliably built/packaged for Electron on Windows. | Synchronous, fast, mature Drizzle support; native module risk is real (R5). | Proposed → spike in Phase 1.4 |
| D-003 | Secrets stored with Electron `safeStorage` (Windows DPAPI). If encryption is unavailable, refuse to store secrets (no plaintext fallback). | Owner requirement: OS-backed secure storage; safe failure mode. | Proposed → Phase 1.4 |
| D-004 | Single package repo (not a monorepo); strict import boundaries via ESLint; `src/shared` holds pure cores. | Simplest maintainable structure for a personal app. | Proposed → Phase 1.0 |
| D-005 | Timeline time model: integer frames at project fps for edit positions; integer microseconds for source media offsets; never floating seconds in saved data. | Frame-accurate edits, deterministic render/preview. | Proposed → Phase 4.0 |
| D-006 | Project JSON file is canonical for timeline content; SQLite stores index/metadata. Atomic writes with rolling snapshots. | Recoverability, easy backup, renderer independence. | Proposed → Phase 1.5 |
| D-007 | Text/animation rendering: ASS (libass) first, FFmpeg overlay/xfade for motion, PNG overlays only as fallback; capability registry gates UI features. | Reliable subtitle/text rendering in FFmpeg; avoids shipping unrenderable features. | Proposed → spikes 4.6, 5.1, 6.0 |
| D-008 | Single `FfmpegRunner` is the only code that spawns ffmpeg/ffprobe; argv arrays only; long graphs via `-filter_complex_script` files. | Safety (no shell injection) and testability. | Proposed → Phase 6.0 |
| D-009 | Preview is an approximation of the render; FFmpeg output is the source of truth; fidelity gaps documented and surfaced. | Honest UX; avoids false WYSIWYG claims. | Proposed → Phases 4.1/6.1 |
| D-010 | Generic persistent job runner (SQLite `jobs`) for render/transcribe/TTS/upload/sync; running jobs become `interrupted` after crash. | One recovery model for all background work. | Proposed → Phase 2.2 |
| D-011 | Instagram: verify current Meta docs before any implementation (7.0); no endpoint/permission is coded without a recorded source; publishing idempotent; manual export fallback always available; no remote-hosting provider enabled by default. | Owner requirement; API volatility (R3/R4). | Proposed → Phase 7.0 |
| D-012 | Scheduler is local, DB-driven (not in-memory timers); overdue posts beyond grace window become `missed` and are never silently published late. | Safety, restart recovery. | Proposed → Phase 8.3 |
| D-013 | AI providers behind interfaces; no model hardcoded; external AI off by default with explicit consent; licences recorded per model/voice/font. | Owner requirements (modularity, free-first, licence awareness). | Proposed → Phase 3.0 |
| D-014 | Autopilot is opt-in, off by default, limited, with kill switch; automation actions are allow-listed; no ad-spend capability exists in the app. | Owner requirements (guarded automation, no automatic spend). | Proposed → Phases 9.6/10.x |
| D-015 | "Execute Phase N" executes only Phase N.0; subphases are never chained. | Owner rule 1 and section 9. | Accepted (Phase 0) |
| D-016 | Phase prompt files and registry are generated from one structured source during Phase 0 to keep them consistent; afterwards the markdown files are edited directly. | Consistency across 81 files. | Accepted (Phase 0) |
