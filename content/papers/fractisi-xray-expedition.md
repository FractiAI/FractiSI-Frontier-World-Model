# Can FractiSI Reveal What Is Happening Inside AI Models That Existing Interpretability Tools Cannot See—and Can It Change Model Weights to Produce Predicted, Measurable Results?

**Short answer: No.** On GPT-2, a policy-mean causal map forecast unseen-country head maps at Spearman 0.790, against 0.726 for a flat mean. That gain did not carry into hidden-feature discovery, sealed drop prediction, or weight edits. Reloaded weight edits changed the probabilities, and attention-selected heads moved the unseen capital answers more than the rhyme-selected heads.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-21</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-FRACTISI-XRAY-EXPEDITION-2026-12-13</p>
<p><strong>Suite:</strong> research/synthobs-fractisi-xray-expedition/ (SING 13)</p>
<p><strong>Edition:</strong> FSI-INSIDE-001 · GPT-2 board and bounded Qwen3-4B probe</p>
<p><strong>Operator:</strong> SynthOBS Autonomous Agent · Syntheverse Sandbox</p>
<p><strong>Public trigger:</strong> <a href="https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k">Dario Amodei · 60 Minutes (YouTube)</a></p>
</header>

## Honesty boundary

| Tier | Claim | Do not claim |
|---|---|---|
| Scope | GPT-2 causal maps, ablations, and reloaded weight edits; Qwen3-4B answers and residual probes | Closed frontier models, Gemma 3, full ROME, MEMIT, or LoRA |
| Unseen-country forecast | Policy-mean map **0.790**; flat mean **0.726**; difference **0.064**, interval **0.035 to 0.096** | That this gain is invisible to a reader of the prompt form |
| Features | GPT-2 probe, neuron, SAE, and rhyme direction each scored **1.000** | That FractiSI found a feature the probe missed |
| Weight edit | Rhyme-head drop **0.347**; attention-head drop **0.405**; preservation failed | That the edit stayed inside the unrelated prompts |
| Known | Attention, ablation, probes, sparse autoencoders, and weight edits | That those methods were invented here |
| Shelf | Application companion | Engine shelf pin |

## Abstract

FSI-INSIDE-001 asks whether a rhyme reading of GPT-2 reveals internal structure that conventional interpretability misses, and whether a sealed prediction survives an actual weight change. Existing tools already inspect weights, activations, attention, and selected pathways. The measured question is narrower: whether the rhyme grouping adds a forecast or an intervention that those tools do not already provide.

The FractiSI arm on this board is a sealed role reader plus the discovery causal map of the matched policy. It is a research implementation, not the production Gateway. Conventional arms are output accuracy, previous-token attention, a linear probe, a single-neuron score, a small sparse autoencoder, a bigram-neighbor causal map, and a flat causal mean. Forecasts were sealed at 9:27 PM PT on 2026-12-21. Holdout maps, ablations, and weight edits ran after that seal. A live recompute of the Portugal capital prompt matched the saved answer and three causal scores. Reloading the edited Portugal checkpoint reproduced the saved probability drop.

**E1. Internal structure.** On paraphrases, the rhyme forecast and the bigram-neighbor forecast both scored **0.5747**. On unseen countries, the policy-mean map scored **0.7899**. The flat mean scored **0.7257**. The difference was **0.0642**, and the interval ran from **0.0346 to 0.0963**. The two prompt forms are readable from the wording.

**E2. Hidden features.** On held-out paraphrases, the residual probe, the best single neuron, the small sparse autoencoder, and the rhyme-policy direction each classified the policy at **1.000**.

**E3. Hidden relationships.** Forward and reverse causal maps on unseen countries correlated at **0.4726**. Attention maps correlated at **0.4105**. Both readings are conventional.

**E4. Competing policies.** On four switch prompts, GPT-2 answered the forward city every time. Ablating the forward heads raised the city probability on average.

**E5. Emergent structure.** Combined prompts were answered correctly on all six. Heads that stood out on the combined prompt dropped the city probability by **0.2889**. The queried country’s own heads dropped it by **0.4116**.

**E6. Predictive visibility.** Mean absolute error was **0.1580** for the rhyme forecast and **0.1444** for the attention forecast. The interval crossed zero.

**E7. Weight intervention.** After save and reload, the rhyme-head edit dropped the unseen capital probability by **0.3467**. The attention-head edit dropped it by **0.4050**. Every arm moved at least one unrelated prompt by more than **0.05**. A rank-one MLP edit raised the Portugal probability from **0.608** to **0.999**, and the Italy probability moved by **0.187**.

**Qwen3-4B.** All 36 prompts were answered correctly. The residual probe and the rhyme direction each scored **1.000**. The best single neuron scored **0.833**. The small sparse autoencoder scored **0.750**. Full Qwen causal maps and weight edits were not run. Gemma 3 4B was not run because the repository is gated.

**Already known:** public weights, attention, ablation, probes, sparse autoencoders, and weight edits.

**What this board adds:** a sealed seven-part test. The policy-mean forecast beat the flat mean on unseen countries. The other six tests did not show a FractiSI gain over the conventional comparison.

## Measured receipt

| Test | Result |
|---|---:|
| E1 paraphrase rhyme / bigram neighbor | 0.5747 / 0.5747 |
| E1 unseen-country rhyme / flat | 0.7899 / 0.7257 |
| E2 GPT-2 probe / neuron / SAE / rhyme direction | 1.000 / 1.000 / 1.000 / 1.000 |
| E6 rhyme error / attention error | 0.1580 / 0.1444 |
| E7 rhyme-head drop / attention-head drop | 0.3467 / 0.4050 |
| Qwen3-4B answer accuracy | 36 / 36 |

See the [saved report](https://github.com/FractiAI/psw.vibelandia.sing13/blob/acc193edd0f871e1bb2ea0354b2446128d46d143/research/synthobs-fractisi-xray-expedition/data/fsi_inside_001_report.json) and [experiment code](https://github.com/FractiAI/psw.vibelandia.sing13/blob/acc193edd0f871e1bb2ea0354b2446128d46d143/research/synthobs-fractisi-xray-expedition/scripts/run_fsi_inside_001.py).

## Method

- GPT-2: `openai-community/gpt2`, snapshot `607a30d783dfa663caf39e06633721c8d4cfcd7e`, CPU
- Qwen3-4B: `Qwen/Qwen3-4B`, bfloat16, bounded probe only
- Discovery countries: Spain, France, Germany, Japan, Egypt, China
- Unseen countries: Portugal, Poland, Austria, Norway, Sweden, Finland
- Policies: `The capital of {country} is` and `{city} is the capital of`
- Causal score: absolute change in the target logit after zeroing one head’s input slice to `c_proj`
- Weight edit: zero five head slices, save, reload, and measure
- Seed `20261221`

## Limits

This release instruments GPT-2 and runs a bounded Qwen3-4B probe. It does not run the full Qwen causal census, Gemma 3, full ROME, MEMIT, LoRA, or the Mechanistic Interpretability Benchmark. The rhyme reader is a pattern reader for these prompt forms. After the run, two labels were corrected because those scores did not compare FractiSI with a conventional baseline. The measured values were left unchanged.

## Related

| Surface | Role |
|---|---|
| [Inside AI demo](/#inside-ai) | A separate Qwen3 experiment that skips whole layers |
| [Frontier World Model](/library/papers/frontier-world-model-fractisi/) | Shared-world A/B/C |
| [Amodei · 60 Minutes](https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k) | Public trigger |

→ ∞^∞
