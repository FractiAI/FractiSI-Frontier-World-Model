# Browser atlas loader

`loadAtlases` in `atlasLoader.js` fetches the optional images named by project tilesets under `art/`. It decodes them with `createImageBitmap` and `OffscreenCanvas`, returning dimensions and RGBA data keyed by filename.
