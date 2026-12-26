# Tilawa engine (third-party, two small hooks added)

`tilawa.mjs` is `@tilawa/core` 1.0.0-rc.1 (MIT, github.com/yazinsai/tilawa) bundled with `onnxruntime-web` 1.30.0 (MIT, Microsoft)
by esbuild (`--bundle --format=esm --minify --target=safari16`), plus two hooks added by Fastaqim on 2026-12-26 (search for `FQ_RC_`): each listening step
hands the heard sounds to `globalThis.FQ_RC_HEARD`, and the loaded reference is kept in `globalThis.FQ_RC_REF`. `vowels()` in fq-recite.js uses
them to notice a changed long vowel (ويطوف for ويطاف), which the engine itself does not report. Entry:

```js
export { createTilawa, prepareMicrophone } from "@tilawa/core/web";
export { MODEL_REGISTRY, SDK_VERSION, MicrophoneError } from "@tilawa/core";
```

The model weights (CC BY 4.0), the Qur'an reference data and the onnxruntime .wasm files are NOT stored here. The engine
downloads them once from tilawa.dev/v1/ into the reader's own browser and keeps them there. See THIRD-PARTY-LICENSES.md at the repo root.
