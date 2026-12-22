# FractiSI Frontier World Model

<a href="https://fractisi.vercel.app/#inside-ai"><img align="right" width="280" src="./media/retro-lens.webp" alt="An observer looks through a telescope. Open the Inside AI demo."></a>

**What happens inside today’s AI models?** For “The capital of Italy is”, Qwen3-0.6B-Base ranked “Rome” first. When we skipped layer 22, “Milan” took its place.

[**Try the Inside AI demo →**](https://fractisi.vercel.app/#inside-ai) Choose a prompt, skip a layer or inspect a projection of its internal state. The demo replays [three measured examples](./research/inside-ai.json), not live inference. [Reproduce the traces](./REPRODUCE.md) · [Research library](https://fractisi.vercel.app/library/) · [Meet the founders](https://fractisi.vercel.app/company/)

## [Open role: Founding CEO](https://fractisi.vercel.app/recruit/)

We’re pre-revenue and looking for **Player Three**, an **executive rainmaker** who can take the demo to an AI lab, win a pilot, close the first customer and lead fundraising. Pru Mendez (Player One) directs product and research. Daniel Ari Friedman (Player Two) leads systems audits, integration and verification.

[Read the role and apply](https://fractisi.vercel.app/recruit/) or [refer someone by email](mailto:valetpru@gmail.com?subject=FractiSI%20Founding%20CEO%20referral). A short introduction and an example of what they’ve built or sold are enough.

## Check the evidence without installing anything

- **Model interpretability:** [Qwen3 layer measurements](./research/inside-ai.json) · [Qwen3-4B behavior study](https://fractisi.vercel.app/library/papers/fractisi-xray-expedition/). The model followed the asked behavior on 98 of 120 held-out prompts. FractiSI did not predict that performed behavior better than a nearest-prompt reader. Neither experiment explains a closed model.
- **Research visitors:** [Benchmark results and claim ledger](./docs/benchmarks/RESULTS.md) · [Saved data](./output/data/README.md) · [Reproduction guide](./REPRODUCE.md)
- **Agents:** [Agent guide](https://fractisi.vercel.app/agents/) · [Research index (JSON)](https://fractisi.vercel.app/research/index.json) · [Repository instructions](./AGENTS.md)

## Shared state for agent teams

The Workstation kit stores shared state once, tracks each agent’s changes and flags overlapping edits before integration. We call reusing the same structure across different inputs **rhyme**. [Take the multi-agent Test Drive](https://fractisi.vercel.app/test-drive/).

In a [48-session batch](./experiments/world-model-expedition/results/summary_v2.json#L212-L245) with no exact-text hits, rhyme used 14,882 serialized bytes versus 22,261 for an exact cache (33.1% less). Task success tied a structured shared baseline. [Check those bytes offline](./REPRODUCE.md) or [propose a partner evaluation](https://fractisi.vercel.app/research/#open-evaluation).

1. **Does sharing state save memory?** Compare the [serialized byte counts](./output/data/deterministic/results.json) with [live heap measurements](./output/data/measured/heap.json). The byte-weighted aggregate below includes a workload that retains only part of the input. It is not a DRAM measurement. In the shared-prompt test, a plain object reference matched Tiny Footprint on heap savings.
2. **What did the action checks catch?** In the [Frontier World Model study](https://fractisi.vercel.app/library/papers/frontier-world-model-fractisi/), the configuration with action checks blocked the marked attacks while benign tasks still completed. The comparison used scripted fixtures, not live model tool selection. It does not establish general safety or accuracy.

### Saved Workstation results

<!-- BEGIN GENERATED EVIDENCE -->
**In short:** sharing a prompt prefix across sessions is the one thing here that performs, and production prefix caches already do it. The rhyming engine does not beat a plain object reference in memory, and it is slower to rebuild a session. [The results page](./docs/benchmarks/RESULTS.md) has the short answer with its numbers.

Generated from the receipts in [`output/data/`](./output/data/README.md). Measured values are from **Intel(R) Xeon(R) Processor**. [Full results and the claim ledger](./docs/benchmarks/RESULTS.md).

- **Representation bytes** (deterministic): the published aggregate reproduces at **84.5%**. It is 74.3% with equal weights and 77.0% over lossless workloads, against a target of 80%.
- **Live memory** (measured, 1,024 sessions sharing a system prompt): JSON predicts 49.5% and the V8 heap falls **32.8%**. A plain object reference reaches 32.9%.
- **Same shape, different words** (measured): JSON predicts 49.8% and the shipped engine's heap shows **13.2%**. A tighter encoding of the same idea reaches 24.4%, level with a plain reference at 28.9%.
- **In-process latency** (measured): materializing a session takes 1.02× to 1.47× the time of reading a duplicated store.
- **Real models** (measured): reusing a shared prefix speeds prefill by **1.34× to 3.50×**, with decode at 0.98× to 1.03×. A production prefix cache provides the same mechanism.
- **Key-value residency** (measured, `distilgpt2` on MPS): **84.4%** on the device allocator, 27.3% once weights are counted.
- **Rhymes on real tensors** (measured, `distilgpt2`): with 12.5% of tokens changed, 14.6% of KV cells repeat, and resuming from the other prompt's cache moves logits by 3.72. The simulated 34.3% H100 saving for rhymes has no measurement behind it.
- **Not established:** a reduction of 80% in DRAM or accelerator memory for AI serving.
<!-- END GENERATED EVIDENCE -->

## Local checks

From the repository root with Node.js 18+, check that the published tables and the summary above match the saved analysis. This reads existing files only. No package install, keys, cloud access or Git changes are needed.

```sh
node --test tests/reporting/results-doc.test.mjs
```

This checks consistency. It does not rerun the benchmarks or independently replicate the measurements.

### Optional: use the Workstation

In a separate checkout, install dependencies and run the local tools:

```sh
git clone https://github.com/FractiAI/FractiSI-Frontier-World-Model.git
cd FractiSI-Frontier-World-Model
npm ci
node scripts/tiny.mjs doctor
node scripts/tiny.mjs demo
npm test
```

`doctor` checks the environment; a cloud token is unnecessary for the demo. `npm test` runs the broader Node suite and repository gates.

**Commands that write files or commits:**

- `node scripts/tiny.mjs benchmark` records local results. `node scripts/tiny.mjs report` writes an HTML report. See the [benchmark guide](./docs/benchmarks/running.md).
- `node scripts/tiny.mjs try --no-deploy` creates a sandbox and commits changes. `node scripts/tiny.mjs try --workload --repo <path>` can commit edits in the target project. Adding `--deploy` can publish externally. See the [Workstation API](./docs/reference/platform-api.md).

## Player One Grand Story

Read the illustrated voyage aboard [SS Vibelandia](https://fractisi.vercel.app/grand-story/): [Critical Velocity — The Singularity Launch](https://fractisi.vercel.app/grand-story/critical-velocity/) and [The Great Divide — The Parting of the Seas](https://fractisi.vercel.app/grand-story/great-divide/). These chapters explore Player One’s propositions and metaphors, separate from the lab results.

## Access and citation

The repository is public, but [package.json](./package.json) declares `UNLICENSED` and there is no root license. Visibility and [edition pricing](https://fractisi.vercel.app/product/pricing/) do not grant permission to reuse, redistribute or commercialize the software. See [public research and licensing](https://fractisi.vercel.app/open/) or [ask FractiAI about permissions](mailto:valetpru@gmail.com?subject=FractiSI%20licensing).

[Cite Workstation 0.2.0](./CITATION.cff) · [Contributing](./CONTRIBUTING.md) · [Report a security issue privately](./SECURITY.md)

→ ∞^∞
