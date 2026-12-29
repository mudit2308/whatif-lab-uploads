# Tall Tale 3D sample (WhatIf Lab house style, from 2026-12-29)

Reference for the daily Short runs. Built with the faceless-shorts skill's `tall-tale` style.

- `shots.js`: full shot list for "your mom's voice works like a hug". Reuse its 2D overlay helpers
  (`PROPS.phone`, `panel`, `meter`, `heart`/`hearts`, `phoneScreen`, `callScreen`, `stamp`, `hookBanner`) and its
  set-building patterns (bedroom from `interior` + boxes, lab with panel desk + poster + TV, sunset `meadow` + house).
  Never reuse its scenes or story for a new video.
- `script.json`: the narration format (one line per cut, sources listed).
- In `src/main.js`, replace the fade line with `const fade = 1;` so the Short loops with a hard cut.
- Render without a GPU: `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24 node tools/capture.mjs video ...` (~9 min for 40 s).
