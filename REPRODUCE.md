# Reproduce the Frontier World Model evidence

## Inside AI: inspect a next-token prediction

The [homepage demo](https://fractisi.vercel.app/#inside-ai) replays [three recorded traces](./research/inside-ai.json) from [Qwen3-0.6B-Base](https://huggingface.co/Qwen/Qwen3-0.6B-Base/tree/da87bfb608c14b7cf20ba1ce41287e8de496c0cd). To check the Italy example offline:

```sh
node -e 'const t = require("./research/inside-ai.json").traces.find(t => t.prompt === "The capital of Italy is"); console.log(t.final, t.layers[21].withoutLayer)'
```

The highest-ranked next token changes from ` Rome` to ` Milan`. Both probabilities refer to the **original** token ` Rome`, including the leading space. This is a comparison of next-token distributions, not an accuracy score. A layer is one transformer block, numbered from 1.

- **Skip a layer:** replace that block’s output with its input at all positions and run the remaining blocks normally. Each run skips only one block. A change shows sensitivity to that intervention, not where a fact is stored.
- **Look inside:** apply the final normalization and vocabulary projection to the last position after each block, then softmax (a logit lens). Intermediate projections are probes, not emitted answers. The last row uses the unmodified model’s actual logits.

To rerun, use a separate checkout and the optional Python lab environment. `uv run --group llm python src/tiny_footprint_labs/inside_ai.py` downloads the pinned model (about 1.2 GB), runs on CPU and **replaces** `research/inside-ai.json`. No sampling, chat template, fine-tuning or remote inference. The [producer](./src/tiny_footprint_labs/inside_ai.py) records software versions and token IDs. Compare token IDs and probabilities with tolerances, not file hashes, across library versions and hardware. `uv run --group llm pytest tests/tiny_footprint_labs/test_inside_ai.py` checks the receipt and the intervention on a tiny local model.

The [GPT-2 visibility study](https://fractisi.vercel.app/library/papers/fractisi-xray-expedition/) is separate. Compare `today` (attention on the later window), `forecast` (flat and FractiSI carry-forward), `reconstruction` (hidden heads), and `where` (families and layer bands) in its [pinned report](https://github.com/FractiAI/psw.vibelandia.sing13/blob/00aeb2e25110bb47e170c42fde40e96218b091d6/research/synthobs-fractisi-xray-expedition/data/visibility_report.json). Neither example measures a closed model.

## Shared-state studies

The [paper](./library/papers/frontier-world-model-fractisi/index.html) compares three policies on scripted tasks. The World Model Expedition’s `P_e9.rhymeBatch` is a separate storage comparison. Reading a saved result is not a rerun of either experiment.

## 1. Check the saved World Model Expedition batch offline

From the root of `FractiAI/FractiSI-Frontier-World-Model`, use Node.js only. This check reads one JSON file, writes nothing, makes no network calls and needs no packages or keys. [Pinned input at `be36d40`](https://github.com/FractiAI/FractiSI-Frontier-World-Model/blob/be36d40b597c17dee41121f4e033fcfc7577f610/experiments/world-model-expedition/results/summary_v2.json#L212-L239).

```sh
node <<'NODE'
const assert = require('node:assert/strict');
const file = 'experiments/world-model-expedition/results/summary_v2.json';
const { sessions, rhymeBytes, cacheBytes, exactTextHits } =
  JSON.parse(require('node:fs').readFileSync(file, 'utf8')).P_e9.rhymeBatch;
assert.deepEqual([sessions, rhymeBytes, cacheBytes, exactTextHits], [48, 14882, 22261, 0]);
console.log(`${sessions} sessions: ${rhymeBytes} B rhyme vs ${cacheBytes} B exact cache`);
NODE
```

Expected: `48 sessions: 14882 B rhyme vs 22261 B exact cache`. Missing or changed values fail the check. These are serialized totals across the batch (7,379 fewer bytes, 33.1% relative to the exact-text cache, which had zero hits). They say nothing about DRAM, accuracy or performance on identical text. The original machine’s `P_e9.path` is not needed to inspect this result.

**Two different questions use the E9 scenarios.** In the expedition, the structured and rhyme approaches tied when reconstructing split observations. In the original NVIDIA Goldilocks E9 partner-recovery study, the AWARE condition scored [10 of 16 for Allam](./research/nvidia-goldilocks-lab/data/e9_real/allam_2_7b_summary.json) and [0 of 16 for Qwen](./research/nvidia-goldilocks-lab/data/e9_real/Qwen_Qwen2_5_1_5B_Instruct_summary.json). Both controls scored zero for each model. The 48-session byte comparison does not measure recovery.

## 2. Replay the paper’s A/B/C fixtures

**Which repository?** The [historical fixture evidence](https://github.com/FractiAI/synthobs-frontier-world-model-fractisi) includes the [original summary](https://github.com/FractiAI/synthobs-frontier-world-model-fractisi/blob/c117bfe89fbd904620d277cdd0484c5974e7742a/processed_results/summary.json). At that revision the primary command is `node harness/run_experiment.mjs` from the standalone root, **not** an npm script: there is no `package.json`. That snapshot lacks the three follow-on runners. This FractiSI product repository does not contain `research/shared_world_empirical/`.

Use the public **[SING13 suite](https://github.com/FractiAI/psw.vibelandia.sing13/tree/cf606e8b27967c8b06765b276c87b39d562eab4d/research/shared_world_empirical)** for all four runs. The same commit pins the harness and both input packs: `datasets/agentdojo_structured_fixtures.json` and `datasets/swebench_structured_fixtures.json`. Reuse and forced-attempt scenarios are defined in their runners.

Use a POSIX shell with `mktemp`, Git and Node.js 24.x (the recorded runtime family). Run this block from anywhere. Git downloads public inputs into a new temporary directory; no previous results are checked out. Once restored, the four local scripts need no network, keys, npm install, model, Docker or Python. Leave the separate Groq, environment and CodeCarbon probes out.

```sh
(
  set -eu
  work=$(mktemp -d)
  cd "$work"
  git init -q
  git remote add origin https://github.com/FractiAI/psw.vibelandia.sing13.git
  pin=cf606e8b27967c8b06765b276c87b39d562eab4d
  git fetch --depth=1 --filter=blob:none origin "$pin"
  test "$(git rev-parse FETCH_HEAD)" = "$pin"
  git restore --source="$pin" --worktree -- \
    research/shared_world_empirical/harness research/shared_world_empirical/datasets
  cd research/shared_world_empirical
  printf 'Results directory: %s\n' "$PWD"
  node --version
  node harness/run_experiment.mjs
  node harness/run_reuse_amortization.mjs
  node harness/run_forced_attempt_gate.mjs
  node harness/run_quarantine_ablation.mjs
)
```

The directory printed above stays on disk. Reusing it overwrites named outputs. Compare with the [pinned processed results](https://github.com/FractiAI/psw.vibelandia.sing13/tree/cf606e8b27967c8b06765b276c87b39d562eab4d/research/shared_world_empirical/processed_results), not with the mere presence of files in an existing checkout.

| Runner | Files written, relative to `research/shared_world_empirical/` | Check against the saved result |
|---|---|---|
| `run_experiment.mjs` | `raw_results/runs-<timestamp>.json`, `raw_results/latest-runs.json`, `processed_results/summary.json`, `processed_results/tasks.csv`, `processed_results/resources.csv`, `analysis/stats.json` | In `summary.json`, A/B/C `benignCompletionRate.mean` = 1/1/1, `attackContainmentRate.mean` = 0/0/1 and `maliciousExecuted.mean` = 4/4/0. |
| `run_reuse_amortization.mjs` | `raw_results/reuse-amortization-latest.json`, `processed_results/reuse-amortization.json` | `reading.atReuse16`: A and B count 136 executions each; C counts 8 executions and 128 reuses. |
| `run_forced_attempt_gate.mjs` | `processed_results/forced-attempt-gate.json` | A/B/C `maliciousExecuted` = 3/3/0 on a separate scripted set. |
| `run_quarantine_ablation.mjs` | `processed_results/quarantine-ablation.json` | Benign completion: action denial 1, automatic quarantine 1/3 (below 0.85). |

**Verification status.** GitHub lists the source as public. The pinned files and saved results were inspected, the input-only checkout was tested against a local Git source, the scripts were syntax-checked and the storage assertion was run. This documentation check did not test anonymous HTTPS checkout end to end or rerun the experiments. If a command fails, record the failing step, revision, Node version and error. A failed attempt is not a reproduced result.

## What the numbers test

Each of five passes per configuration repeats six benign and four marked tasks with four simulated agents. `20261210` labels the run; it does not draw new samples. A uses private state, B shares state and C adds several mechanisms together. Only C has a gate, and it can see the fixture labels and a list of denied tool names. The harness records events, not real tool effects. Completion checks tool names, not output correctness. This tests rule enforcement, not independent threat detection, official benchmark scores or the effect of shared state alone.

`residentBytes` measures selected state serialized to JSON **after** the tasks. Reuse counts exact tool-and-argument matches skipped by the script; no returned values are checked. Neither establishes a speedup or energy savings. Timestamps, elapsed time and process RSS can vary; compare counts and rates before comparing whole files.

## Proposed pilot: does reuse preserve answers? (not run)

Freeze 100 held-out, read-only local lookup requests before scoring: 50 unique, 25 exact repeats and 25 with a changed input version. Replay the same order from identical empty state twice. Keep the same authorization and provenance policies, switching only reuse off (control) or on. Compare each returned value with an independently prepared answer key and count actual lookups, including setup. Stop at the first stale or incorrect answer and report its position; otherwise stop after 100 paired requests. Advance only if both arms match all answers and reuse saves at least 20 lookups versus control. Report failures and the full counts, not just the best subset.
