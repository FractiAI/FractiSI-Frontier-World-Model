# Game startup

`bootProject` in `boot.js` migrates and validates the project, loads its world, binds available atlas images and applies the starting party. It returns the project and simulation state. `mapNames` and `atlasNames` tell the caller what to load.
