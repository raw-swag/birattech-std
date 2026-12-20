# Biratech Reel Studio

Local-first Windows desktop application (Electron + React + TypeScript) for AI-assisted Instagram Reel production, editing, rendering, publishing and analysis, built for personal use at Biratech.

**Status: Phase 1.0 complete — project skeleton initialized (Electron + electron-vite + React + TypeScript + Tailwind + Vitest + ESLint).**

## Development commands

- `npm run dev` — start Electron in development mode with hot reload
- `npm run build` — build main, preload, and renderer bundles into `out/`
- `npm run typecheck` — run TypeScript project-reference typecheck (`tsc -b`)
- `npm run lint` — run ESLint (including import-boundary rules)
- `npm run test` — run Vitest unit tests
- `npm run format` — format source and test files with Prettier
- `npm run check` — run `typecheck`, `lint`, and `test`

## Troubleshooting (Windows)

- If `npm install` or Electron postinstall fails on Windows due to network or permissions, retry in an elevated or non-sandboxed shell.

Nothing described in `docs/` is implemented until the corresponding phase is marked complete in `docs/PHASE_REGISTRY.md`.

## How development works

Development proceeds one phase at a time using the phase prompts in `docs/phases/`.

Commands: `Execute Phase N`, `Execute Phase N.M`, `Execute next phase`, `Continue`, `Fix all Phase N issues`, `Audit the project`, `Show project status`, `Prepare next phase`. See `docs/PHASE_REGISTRY.md` for exact semantics.

**Next command:** `Execute Phase 1`

## Documentation

- `docs/PROJECT_STATE.md` — current state and resume instructions
- `docs/ARCHITECTURE.md` — architecture and stack
- `docs/DATABASE_DESIGN.md` — database plan
- `docs/DEVELOPMENT_ROADMAP.md` — roadmap and risks
- `docs/PHASE_REGISTRY.md` — phases, dependencies, statuses
- `docs/DECISIONS.md` — decision log
- `docs/TEST_STATUS.md` — recorded test results

Installation, development, build, local AI, FFmpeg, Instagram setup and troubleshooting sections will be added by the phases that introduce them (Phase 1.0 adds dev commands; 3.1/5.3/5.4/5.5 add local AI setup; 7.0 adds Instagram setup; 11.8 completes everything).
