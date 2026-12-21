# Can We See Better Inside GPT-2 Using FractiSI?

**Short answer: No.** We can see which GPT-2 heads move the next-token score on real book text. A flat forecast of that causal map scored 0.809 on held-out windows. FractiSI scored 0.808. The difference was −0.0001, and its 95% interval crossed zero.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-21</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-FRACTISI-XRAY-EXPEDITION-2026-12-13</p>
<p><strong>Suite:</strong> research/synthobs-fractisi-xray-expedition/ (SING 13)</p>
<p><strong>Edition:</strong> Real-text causal board · GPT-2 · Pride and Prejudice</p>
<p><strong>Operator:</strong> SynthOBS Autonomous Agent · Syntheverse Sandbox</p>
<p><strong>Public trigger:</strong> <a href="https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k">Dario Amodei · 60 Minutes (YouTube)</a></p>
</header>

## Honesty boundary

| Tier | Claim | Do not claim |
|---|---|---|
| Scope | One open model, GPT-2, on public-domain book text | Closed frontier models, or an Anthropic partnership |
| Measured | Official HF `openai-community/gpt2`; all 144 heads ablated on 24 held-out windows | That an attention ranking is the causal map |
| Finding | Flat Spearman **0.809**; FractiSI **0.808**; random **−0.021** | That FractiSI saw the causal map better than the flat forecast |
| Known | Public weights, readable attention, and head ablation | That those methods were invented here |
| Shelf | Application companion | Engine shelf pin |

## Abstract

The question is whether FractiSI lets us see better inside an AI model. Earlier boards asked whether a nested forecast ranked GPT-2 attention heads better than a flat average on generated induction prompts. Attention rank and causal effect are different measurements, and those prompts were generated. This board uses official GPT-2 weights and running text from *Pride and Prejudice*.

Each window is 32 tokens. The model reads the first 31, and the target is the book’s next token. Zeroing one head changes that token’s logit. The size of the change is the head’s causal score. On 24 held-out windows, the largest mean scores were `L0H0` **54.25**, `L5H1` **28.20**, and `L0H10` **26.75**. Those five leading heads held **30.5%** of the total absolute change. Previous-token attention named a different leader, `L4H11`, and correlated with the causal map at Spearman **0.287**.

Forecasts were sealed from 24 earlier windows before the held-out windows were measured. The flat forecast scored Spearman **0.8088**. FractiSI scored **0.8085**. A random ranking scored **−0.0206**. Across 24 windows the mean difference was **−0.0001**, with a bootstrap interval from **−0.0036 to 0.0036**. Both forecasts named the same five leading heads.

**Already known:** GPT-2 weights are public, attention can be read, and ablating a head measures its causal effect. Attention strength and causal effect can disagree. Induction heads on generated prompts are a standard GPT-2 probe.

**What this board adds:** a sealed test, on real book text, of whether FractiSI grouping predicts a full-head causal map better than a flat average of the same measurements. The map was visible and predictable. The nested forecast did not improve it.

## Why the earlier boards were the wrong test

The 14 December board trained on one induction family, so the FractiSI ranking was a constant multiple of the flat mean. The repaired induction board let the rankings differ: flat 0.950, FractiSI 0.945. That board still ranked attention on generated prompts. It did not measure which heads move the next token on real text.

## What we can see

| Held-out measurement | Result |
|---|---|
| Leading causal heads | `L0H0` 54.25 · `L5H1` 28.20 · `L0H10` 26.75 · `L11H8` 17.73 · `L0H7` 12.83 |
| Share of causal score in those five heads | 0.305 |
| Leading previous-token attention heads | `L4H11` · `L2H2` · `L1H0` · `L3H2` · `L3H7` |
| Attention vs causal Spearman | 0.287 |
| Narration vs dialogue causal Spearman | 0.697 |
| Holdout next-token accuracy | 0.417 |

A live recompute of the first held-out window matched the receipt.

## Did FractiSI see better?

Flat averages every training window. FractiSI keeps one nest for windows with a quotation mark and one nest for windows without, then transfers with weight 1.0 for the same family and 0.45 for the other. Forecasts were sealed at 11:21 AM PT on 2026-12-21.

| Holdout family | Flat Spearman | FractiSI Spearman | Flat top-5 overlap | FractiSI top-5 overlap |
|---|---:|---:|---:|---:|
| Narration | 0.862 | 0.865 | 1.00 | 1.00 |
| Dialogue | 0.756 | 0.752 | 0.80 | 0.80 |

The improvement rule required a higher mean Spearman and a paired bootstrap interval entirely above zero. That rule did not pass.

See the [saved report](https://github.com/FractiAI/psw.vibelandia.sing13/blob/a4da108c6b0380b22667a95e67b6937bc8264ec8/research/synthobs-fractisi-xray-expedition/data/see_inside_report.json) and [experiment code](https://github.com/FractiAI/psw.vibelandia.sing13/blob/a4da108c6b0380b22667a95e67b6937bc8264ec8/research/synthobs-fractisi-xray-expedition/scripts/run_see_inside_board.py).

## Method

- Model: `openai-community/gpt2`, snapshot `607a30d783dfa663caf39e06633721c8d4cfcd7e`, 124,439,808 parameters, CPU
- Text: Project Gutenberg ebook 1342
- Windows: 24 train and 24 holdout, 32 tokens each
- Causal score: absolute change in the book’s next-token logit after zeroing one head’s input slice to `c_proj`
- Seed `20261221`

## Limits

This is GPT-2 on 48 windows from one novel. The nested organizer is a Python mirror of FractiSI nest and rhyme habits. Closed-model internals are outside this board.

## Related

| Surface | Role |
|---|---|
| [Inside AI demo](/#inside-ai) | A separate Qwen3 experiment that skips whole layers |
| [Frontier World Model](/library/papers/frontier-world-model-fractisi/) | Shared-world A/B/C |
| [Amodei · 60 Minutes](https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k) | Public trigger |

→ ∞^∞
