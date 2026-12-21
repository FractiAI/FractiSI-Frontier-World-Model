# Did FractiSI Beat a Flat Baseline at Ranking GPT-2 Attention Heads?

**Short answer: No.** The two forecasts tied at predicting attention rankings on held-out prompts. Spearman correlation was 0.963 versus 0.071 for random ranking. A separate intervention tested three heads, not the entire ranking.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-14</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-FRACTISI-XRAY-EXPEDITION-2026-12-13</p>
<p><strong>Suite:</strong> research/synthobs-fractisi-xray-expedition/ (SING 13)</p>
<p><strong>Edition:</strong> Real-weight experiment · GPT-2</p>
<p><strong>Operator:</strong> SynthOBS Autonomous Agent · Syntheverse Sandbox</p>
<p><strong>Public trigger:</strong> <a href="https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k">Dario Amodei · 60 Minutes (YouTube)</a></p>
</header>

## Honesty boundary

| Tier | Claim | Do not claim |
|---|---|---|
| Scope | A held-out ranking on a single open model | Results on Anthropic models or an Anthropic partnership |
| Measured | Official HF `openai-community/gpt2`; sealed forecasts; OV-path ablation | Closed frontier MRI |
| P1–P3 | Spearman **0.963** vs random **0.071**; top-5 overlap **1.0**; \|Δ\| seals pass | Gateway *beat* flat (they **tied**) |
| Open | P4–P7 | Already scored |
| Shelf | Application companion | Engine shelf pin |

## Measured receipt (seed 20261214)

We gave GPT-2 a six-token sequence followed by the first five tokens again. Which heads looked back to the missing sixth token? We ranked 144 heads by attention to that position on 24 examples, then checked the ranking on 24 new examples. With just one training family, the FractiSI weighting scaled all scores by the same factor. It could not change their order.

For the first 12 held-out examples, we blocked one head’s contribution to the attention output at a time. The numbers below are the absolute values of the **mean change in the expected token’s logit** (its raw score), not changes in accuracy or probability. See the [saved report](https://github.com/FractiAI/psw.vibelandia.sing13/blob/47e6ee0e03f1bccc7904ff99d6914bda8ef7a2bd/research/synthobs-fractisi-xray-expedition/data/real_xray_empirical_report.json) and [experiment code](https://github.com/FractiAI/psw.vibelandia.sing13/blob/47e6ee0e03f1bccc7904ff99d6914bda8ef7a2bd/research/synthobs-fractisi-xray-expedition/scripts/run_real_xray_board.py).

| Proof | Result | Pass |
|---|---|:---:|
| **P1** | Spearman 0.9628 (random 0.071) · top-5 overlap 1.0 | YES |
| **P2** | \|Δ\| top `L5H5` **12.42** vs bottom `L4H11` **2.72** | YES |
| **P3** | Contested `L5H5` → measured `L5H5` (12.42 vs 0.34) | YES |
| **D0** | Hold induction accuracy **0.958** | YES |

Top heads: `L5H5`, `L7H10`, `L5H1`, `L6H9`, `L10H7`.

## Defining question

Does the shared-world organization itself improve prediction of the ranking?

**No advantage was observed.** A comparison with random ranking alone would miss the tie with the simpler method.

## Related

| Surface | Role |
|---|---|
| [Inside AI demo](/#inside-ai) | A separate Qwen3 experiment that skips whole layers |
| [Frontier World Model](/library/papers/frontier-world-model-fractisi/) | Shared-world A/B/C |
| [LeWM × FractiSI](/library/papers/lewm-fractisi-shared-world/) | Real predictor × Gateway |
| [Amodei · 60 Minutes](https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k) | Public trigger |

→ ∞^∞
