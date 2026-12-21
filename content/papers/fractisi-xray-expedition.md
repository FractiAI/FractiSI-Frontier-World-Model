# Did FractiSI Beat a Flat Baseline at Ranking GPT-2 Attention Heads?

**Short answer: No.** After the ranking test was repaired, the flat forecast scored 0.950 and FractiSI scored 0.945. The prompt-level difference was 0.001, and its 95% interval crossed zero.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-21</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-FRACTISI-XRAY-EXPEDITION-2026-12-13</p>
<p><strong>Suite:</strong> research/synthobs-fractisi-xray-expedition/ (SING 13)</p>
<p><strong>Edition:</strong> Real-weight experiment · GPT-2 · multi-family rerun</p>
<p><strong>Operator:</strong> SynthOBS Autonomous Agent · Syntheverse Sandbox</p>
<p><strong>Public trigger:</strong> <a href="https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k">Dario Amodei · 60 Minutes (YouTube)</a></p>
</header>

## Honesty boundary

| Tier | Claim | Do not claim |
|---|---|---|
| Scope | A held-out ranking on a single open model | Results on Anthropic models or an Anthropic partnership |
| Measured | Official HF `openai-community/gpt2`; sealed forecasts; OV-path ablation | Closed frontier MRI |
| P1 | Flat mean Spearman **0.950**; FractiSI **0.945**; random **0.091** | That FractiSI beat the flat ranking |
| P2–P3 | Top-head \|Δ\| **12.42** vs bottom **8.15**; contested pair **12.42** vs **0.34** | That attention rank and causal effect are the same measurement |
| Open | P4–P7 | Already scored |
| Shelf | Application companion | Engine shelf pin |

## What was wrong with the first board

The 14 December board trained on one prompt family. FractiSI then multiplied every head’s score by the same rhyme weight. A constant scale cannot change a ranking, so the two forecasts tied at Spearman 0.963 by construction. That receipt is kept as `real_xray_empirical_report.2026-12-14.json`.

## Measured receipt (seed 20261214)

The repaired board trains on four induction families: lowercase lengths 4, 6, and 8, and digit length 6, with 24 prompts each. It seals a FractiSI forecast for two holdout families, mixed capitals and digits at length 6, and uppercase length 6, before those prompts are scored. The flat forecast is the mean head score across every training prompt. FractiSI nests each training family and transfers by a rhyme weight: 1.0 for the same token class and length, 0.45 for a shared class or length, and 0.1 otherwise.

Each head is scored by attention from the last position to the earlier token the repeated pattern should copy. See the [saved report](https://github.com/FractiAI/psw.vibelandia.sing13/blob/3a35a5b02a61a1fda1b1736463c1d296d228d21d/research/synthobs-fractisi-xray-expedition/data/real_xray_empirical_report.json) and [experiment code](https://github.com/FractiAI/psw.vibelandia.sing13/blob/3a35a5b02a61a1fda1b1736463c1d296d228d21d/research/synthobs-fractisi-xray-expedition/scripts/run_real_xray_board.py).

| Holdout family | Flat Spearman | FractiSI Spearman | Flat top-5 overlap | FractiSI top-5 overlap |
|---|---:|---:|---:|---:|
| Mixed capitals and digits, length 6 | 0.963 | 0.961 | 1.0 | 0.8 |
| Uppercase, length 6 | 0.937 | 0.928 | 0.8 | 1.0 |

Mean Spearman was 0.9496 for the flat forecast and 0.9448 for FractiSI. Across 48 holdout prompts, the mean prompt-level difference was 0.0010. A 2,000-sample paired bootstrap interval was −0.0011 to 0.0032. The predeclared improvement rule required a higher mean Spearman and an interval entirely above zero. That rule did not pass.

For the first 12 mixed holdout examples, we blocked one head’s contribution to the attention output at a time. The numbers are the absolute values of the mean change in the expected token’s logit, not changes in accuracy or probability.

| Proof | Result | Pass |
|---|---|:---:|
| **P1** | Flat 0.9496 · FractiSI 0.9448 · random 0.0912 | NO |
| **P2** | \|Δ\| top `L5H5` **12.42** vs bottom `L0H5` **8.15** | YES |
| **P3** | Contested `L5H5` → measured `L5H5` (12.42 vs 0.34) | YES |
| **D0** | Hold induction accuracy **0.917** | YES |

## Defining question

Does the shared-world organization itself improve prediction of the ranking?

**No advantage was observed.** The repaired forecasts can differ, and on this GPT-2 board the flat mean remained slightly higher. Both rankings still sit far above a random ranking.

## Related

| Surface | Role |
|---|---|
| [Inside AI demo](/#inside-ai) | A separate Qwen3 experiment that skips whole layers |
| [Frontier World Model](/library/papers/frontier-world-model-fractisi/) | Shared-world A/B/C |
| [LeWM × FractiSI](/library/papers/lewm-fractisi-shared-world/) | Real predictor × Gateway |
| [Amodei · 60 Minutes](https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k) | Public trigger |

→ ∞^∞
