# FractiSI Gateway preview

A local tool that maps a Git repository, points out repeated patterns in its code, gathers context for a coding task, and applies approved changes on a separate branch with a receipt.

You need Node 18 or later and Git. No packages to install.

## Try it

```bash
git clone https://github.com/FractiAI/FractiSI-Frontier-World-Model.git
cd FractiSI-Frontier-World-Model
node scripts/gateway.mjs sample
node scripts/gateway.mjs dashboard
```

Open http://127.0.0.1:4317/ and choose **Start the guided task**. To use your own code, run `node scripts/gateway.mjs connect /path/to/repo`. Run `node scripts/gateway.mjs help` for every command.

## Working with a coding agent

The MCP connection is not built yet. Until then, hand your agent a context file and bring its change back:

```bash
node scripts/gateway.mjs task "Add retry handling to billing" --out context.md
node scripts/gateway.mjs propose task-1 --summary "Retry invoice loads" --author "my agent" --file src/billing.js --from ./billing.new.js
node scripts/gateway.mjs review prop-2
node scripts/gateway.mjs approve prop-2 --by "Your name"
```

## What to know

- JavaScript, TypeScript and Python are mapped. Patterns come from heuristic scans and are candidates for you to review.
- The Gateway calls no model and sends nothing over the network. Docker may pull a base image to run tests.
- Data is stored in `~/.fractisi-gateway`, or `FRACTISI_GATEWAY_HOME`. Connecting does not write to your repository.
- Approved changes go to a new `fractisi/…` branch. Tests run in Docker or Podman without network access or installed dependencies. Without a container they are marked `not_run` unless you pass `--allow-host-tests`. A failing change's branch is removed.
- `compare --tasks tasks.json` takes `[{"objective": "...", "relevant": ["src/a.js"]}]` and measures file retrieval only.
- The free edition connects one repository plus the sample and lists the latest 20 receipts. `export` always includes everything.

## Modules

| File | Role |
|---|---|
| `repo-map.mjs` | Git access and the repository map |
| `patterns.mjs` | Pattern discovery |
| `context.mjs` | Context selection and the retrieval comparison |
| `workspace.mjs` | Stored state, proposals, approval and receipts |
| `runner.mjs` | Test execution |
| `sample.mjs`, `sample-files.json` | The sample repository |
| `render.mjs`, `server.mjs`, `cli.mjs` | Reports, dashboard and commands |
