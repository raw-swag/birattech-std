# Transition Compatibility Matrix

This matrix documents transitions supported by **both** the live Canvas2D preview compositor (`src/renderer/features/editor/engine/compositor.ts`) and the FFmpeg `xfade` render plan.

| Engine Type (`TRANSITION_TYPES`) | Preview Support | FFmpeg `xfade` Name | Notes |
| --- | --- | --- | --- |
| `crossfade` | Supported (`transitionAlpha`) | `fade` | Linear/ease-in-out alpha blend |
| `fadeblack` | Supported (`transitionAlpha`) | `fadeblack` | Fades through black background |
| `slideleft` | Supported (`transitionOffsetX`) | `slideleft` | Horizontal slide left |
| `slideright` | Supported (`transitionOffsetX`) | `slideright` | Horizontal slide right |
| `zoomin` | Supported (`transitionScale` + `transitionAlpha`) | `zoomin` | Scale-up + fade |

> **Environment note:** `ffmpeg` was not installed on `PATH` in the build/test environment, so `ffmpeg -h filter=xfade` could not be executed locally; FFmpeg `xfade` names above follow standard FFmpeg `xfade` filter definitions and will be verified at render time in Phase 5.
