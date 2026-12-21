# Can We See GPT-2 Head Effects Beyond Today's Attention View?

**Short answer: Yes.** Beyond attention. On later chapters of *Pride and Prejudice*, attention on the window itself matched the causal head map at Spearman 0.140. A causal map from the opening chapters, carried forward, matched at 0.551. FractiSI scored 0.553 and did not beat that carry-forward.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-21</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-FRACTISI-XRAY-EXPEDITION-2026-12-13</p>
<p><strong>Suite:</strong> research/synthobs-fractisi-xray-expedition/ (SING 13)</p>
<p><strong>Edition:</strong> Visibility-beyond-today board · GPT-2 · Pride and Prejudice</p>
<p><strong>Operator:</strong> SynthOBS Autonomous Agent · Syntheverse Sandbox</p>
<p><strong>Public trigger:</strong> <a href="https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k">Dario Amodei · 60 Minutes (YouTube)</a></p>
</header>

## Honesty boundary

| Tier | Claim | Do not claim |
|---|---|---|
| Scope | One open model, GPT-2, on public-domain book text | Closed frontier models, or an Anthropic partnership |
| Today | Attention on the later window; ablation of that window as ground truth | That attention is a causal measurement |
| Beyond attention | Flat carry-forward **0.551** vs attention **0.140**; difference **0.411**, interval **0.382 to 0.439** | That this gain requires FractiSI |
| FractiSI | **0.553** vs flat **0.551**; interval crosses zero | That FractiSI added visibility |
| Known | Public weights, readable attention, and head ablation | That those methods were invented here |
| Shelf | Application companion | Engine shelf pin |

## Abstract

The question is where we can see inside GPT-2 beyond the views already available today. Today's cheap view is the attention pattern on the text in front of the model. Today's full view is to zero each head and measure the change in the next-token score. A further view is a forecast, sealed before the later text is measured, that predicts which heads will move that score.

This board uses official GPT-2 weights and *Pride and Prejudice*. Training windows come from the opening half of the novel. Holdout windows come from the second half. For each later window, the model reads 31 tokens and the target is the book's next token. Zeroing one of the 144 heads changes that token's logit.

Attention read on the later window matched that window's causal map at Spearman **0.140**. In layers 0–3 the match was **−0.114**. In 29 of 32 later windows, attention Spearman was below 0.3. A flat average of causal maps from the opening windows, sealed before the later windows were measured, matched at **0.551**. The gain over attention was **0.411**, with a bootstrap interval from **0.382 to 0.439**. The same carry-forward reconstructed 72 hidden heads on each later window at **0.550**, against **0.166** for filling those heads from attention.

FractiSI nested narration and dialogue and scored **0.553**. The difference from the flat carry-forward was **0.003**, and the interval ran from **−0.005 to 0.010**. On hidden heads FractiSI scored **0.551**, and that difference from the historical mean also crossed zero. FractiSI did not add visibility beyond the flat causal carry-forward.

**Already known:** GPT-2 weights are public. Attention can be read without ablation. Ablating a head measures its causal effect. Attention strength and causal effect can disagree.

**What this board adds:** a sealed chapter-shift test that locates the gain. Visibility beyond today's attention view is the carried-forward causal map, especially in early and middle layers where attention correlates negatively with the causal ranking. FractiSI grouping did not improve that map.

## Why the earlier boards missed this

The induction boards ranked attention on generated prompts. The nearby-window board compared FractiSI with a flat causal average and found 0.8085 versus 0.8088. That comparison never asked whether either forecast saw more than the later window's own attention, and it never hid heads.

## Measured receipt

Forecasts and hidden-head masks were sealed at 11:36 AM PT on 2026-12-21. Later windows were measured after that seal. A live recompute of the first later window matched the saved causal scores and both Spearman values.

| View | Later causal map | Hidden heads |
|---|---:|---:|
| Attention on the later window | 0.140 | 0.166 |
| Flat carry-forward | 0.551 | 0.550 |
| FractiSI | 0.553 | 0.551 |

| Layers | Attention | Flat | FractiSI |
|---|---:|---:|---:|
| 0–3 | −0.114 | 0.505 | 0.505 |
| 4–7 | −0.052 | 0.363 | 0.368 |
| 8–11 | 0.264 | 0.545 | 0.544 |

| Family | Attention | Flat | FractiSI |
|---|---:|---:|---:|
| Narration | 0.170 | 0.557 | 0.579 |
| Dialogue | 0.110 | 0.544 | 0.527 |

The narration split favored FractiSI and the dialogue split favored flat. The predeclared rule used all 32 windows. That overall interval crossed zero.

Holdout next-token accuracy was 0.313. The causal map still records the book's next-token score when the model missed that token.

See the [saved report](https://github.com/FractiAI/psw.vibelandia.sing13/blob/00aeb2e25110bb47e170c42fde40e96218b091d6/research/synthobs-fractisi-xray-expedition/data/visibility_report.json) and [experiment code](https://github.com/FractiAI/psw.vibelandia.sing13/blob/00aeb2e25110bb47e170c42fde40e96218b091d6/research/synthobs-fractisi-xray-expedition/scripts/run_visibility_board.py).

## Method

- Model: `openai-community/gpt2`, snapshot `607a30d783dfa663caf39e06633721c8d4cfcd7e`, 124,439,808 parameters, CPU
- Text: Project Gutenberg ebook 1342
- Train: first 16 narration and first 16 dialogue windows from the opening half
- Hold: first 16 narration and first 16 dialogue windows from the second half
- Hidden heads: 72 of 144, mask sealed per window
- Causal score: absolute change in the book’s next-token logit after zeroing one head’s input slice to `c_proj`
- Improvement rule: higher Spearman and a paired bootstrap interval entirely above zero
- Seed `20261221`

## Limits

This is one open model and 64 windows from one novel. The later windows are still from the same book. The nested organizer is a Python mirror of FractiSI nest and rhyme habits. Closed-model internals are outside this board.

## Related

| Surface | Role |
|---|---|
| [Inside AI demo](/#inside-ai) | A separate Qwen3 experiment that skips whole layers |
| [Frontier World Model](/library/papers/frontier-world-model-fractisi/) | Shared-world A/B/C |
| [Amodei · 60 Minutes](https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k) | Public trigger |

→ ∞^∞
