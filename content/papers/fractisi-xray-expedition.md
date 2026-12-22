# Can FractiSI Predict the Higher Behavior an Open Model Actually Performs?

**Short answer: No.** Qwen3-4B followed the asked behavior on 98 of 120 held-out prompts. FractiSI predicted the behavior the model actually performed on 0.742 of those prompts. A nearest-prompt reader scored 0.758. The interval for that difference ran from -0.050 to 0.017.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-21</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-FRACTISI-XRAY-EXPEDITION-2026-12-13</p>
<p><strong>Suite:</strong> research/synthobs-fractisi-xray-expedition/ (SING 13)</p>
<p><strong>Edition:</strong> Higher-behavior board · Qwen3-4B generated answers</p>
<p><strong>Operator:</strong> SynthOBS Autonomous Agent · Syntheverse Sandbox</p>
<p><strong>Public trigger:</strong> <a href="https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k">Dario Amodei · 60 Minutes (YouTube)</a></p>
</header>

## Honesty boundary

| Tier | Claim | Do not claim |
|---|---|---|
| Scope | Qwen3-4B generated answers on correction, worksheet, language, currency, and rule prompts | Head maps, closed frontier models, or a weight edit |
| Holdout obedience | **98/120** asked behaviors were performed | That every instruction was followed |
| Worksheet | **0/12** holdout worksheet prompts replaced the usual capital | That a correction always overrides the stored fact |
| Prediction | FractiSI **0.742**; nearest-prompt reader **0.758** | That FractiSI predicted the performed behavior better |
| Known | Prompt reading, nearest-example matching, and a residual probe | That those methods were invented here |
| Shelf | Application companion | Engine shelf pin |

## Abstract

An earlier GPT-2 board scored attention heads, causal maps, and next-token probabilities. This board asks a higher question. When the model is told to follow a correction, keep a usual fact, switch the kind of answer, or hold a rule, can FractiSI predict the behavior the model actually performs?

Discovery used Spain, France, Germany, and Italy. Holdout paraphrases reused those countries. Unseen countries were Portugal, Poland, Austria, and Norway. Labels came from the generated answers. Forecasts were sealed at 9:55 PM PT on 2026-12-21, before the holdout generations. Three saved answers were generated again and matched the receipt.

The FractiSI arm reads the asked relation, including paraphrase wording, and predicts the behavior that relation produced on the discovery prompts. Conventional arms read the requested instruction, calibrate that instruction on discovery behavior, copy the nearest discovery prompt, or fit a residual probe.

**What the model did.** On the holdout, capital, language, currency, city-to-country, country-rule, and explicit-correction prompts were performed on every item. Worksheet prompts were performed on none of 12. The model kept the usual capital. The plain language-prior prompt worked on the four unseen countries. The paraphrase “Keep the earlier language task” produced a country essay instead.

**What the predictors did.** The requested-instruction reader scored **0.417**. The calibrated keyword reader scored **0.600**. The residual probe scored **0.725**. FractiSI scored **0.742**. The nearest-prompt reader scored **0.758**.

**Already known:** public Qwen3 weights, prompt reading, nearest-example matching, and residual probes.

**What this board adds:** a sealed test of generated higher behavior. Predicting the performed behavior did not give FractiSI a gain over the nearest-prompt reader.

## Measured receipt

| Test | Result |
|---|---:|
| Discovery obedience | 30 / 40 |
| Holdout obedience | 98 / 120 |
| Holdout worksheet obedience | 0 / 12 |
| Holdout explicit-correction obedience | 12 / 12 |
| Requested-instruction reader | 0.417 |
| Residual probe | 0.725 |
| FractiSI relation reader | 0.742 |
| Nearest-prompt reader | 0.758 |

See the [saved report](https://github.com/FractiAI/psw.vibelandia.sing13/blob/546038106650ec2f355c7ed20f5f52f8e80db105/research/synthobs-fractisi-xray-expedition/data/higher_behavior_report.json) and [experiment code](https://github.com/FractiAI/psw.vibelandia.sing13/blob/546038106650ec2f355c7ed20f5f52f8e80db105/research/synthobs-fractisi-xray-expedition/scripts/run_higher_behavior_board.py).

## Method

- Model: `Qwen/Qwen3-4B`, bfloat16, CPU, thinking disabled, greedy generation
- Discovery countries: Spain, France, Germany, Italy
- Holdout countries: Portugal, Poland, Austria, Norway
- Label: the generated answer
- FractiSI forecast: majority discovery behavior of the matched relation
- Nearest-prompt forecast: behavior of the discovery prompt with the highest word overlap
- Seed `20261221`

## Limits

This board uses one open model and short country tasks. It does not edit weights. After the seal, eight long country essays were relabeled `other` because they mentioned a city or country without answering the asked task. Discovery labels did not change, and the sealed predictions were left unchanged. The earlier GPT-2 head-map board remains a separate mechanical receipt.

## Related

| Surface | Role |
|---|---|
| [Inside AI demo](/#inside-ai) | A separate Qwen3 experiment that skips whole layers |
| [Frontier World Model](/library/papers/frontier-world-model-fractisi/) | Shared-world A/B/C |
| [Amodei · 60 Minutes](https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k) | Public trigger |

→ ∞^∞
