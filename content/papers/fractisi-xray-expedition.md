# Can FractiSI See Inside an Open Model Where Current Tools Miss the Fact?

**Short answer: No.** On Qwen3-4B, every known candidate was already readable by a current tool. A linear probe recovered the input weekday on 21 of 21 holdout prompts. The final lens named the day the model then wrote on 21 of 21 holdout prompts. A linear probe recovered the few-shot task on the holdout. No case remained for a fractal score.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-22</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-FRACTISI-XRAY-EXPEDITION-2026-12-13</p>
<p><strong>Suite:</strong> research/synthobs-fractisi-xray-expedition/ (SING 13)</p>
<p><strong>Edition:</strong> Current-tool screen · Qwen3-4B weekday and few-shot facts</p>
<p><strong>Operator:</strong> SynthOBS Autonomous Agent · Syntheverse Sandbox</p>
<p><strong>Public trigger:</strong> <a href="https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k">Dario Amodei · 60 Minutes (YouTube)</a></p>
</header>

## Honesty boundary

| Tier | Claim | Do not claim |
|---|---|---|
| Scope | Qwen3-4B residuals on weekday prompts and five-shot uppercase or repeat prompts | Closed models, Model 7 weights, or a weight edit |
| Weekday answers | **23/49** correct; holdout durations **5/21** | That this model reliably performs the published weekday computation |
| Input day | Linear probe holdout **1.0** at every layer | That the circular geometry was the fact under test after the day itself was readable |
| Answered day | Final lens matched the day the model wrote on **21/21** holdout prompts | That the true next day was hidden when the model itself missed it |
| Few-shot task | Holdout task accuracy **8/8**; query probe **1.0** | That single-site patching was required after the probe had already read the task |
| Fractal score | **Not scored.** Eligible cases: **0** | That a fractal reading was shown to see farther than the current tools |
| Shelf | Application companion | Engine shelf pin |

## Abstract

The question is whether a fractal reading can see inside an open model where current tools cannot. A fractal reading looks for a relation that repeats across paraphrases, matches between a local layer band and the full depth, predicts the next band, and changes the behavior when that recurring relation is broken. That score is worth running only on a known fact the current tools miss.

The current tools on this screen are the logit lens, attention, a one-dimensional linear probe, and a single-site causal patch or layer skip. A circular probe was scored beside them. The screen used local Qwen3-4B weights, bfloat16, one thread, thinking off, and greedy generation. The receipt was sealed at 8:33 AM PT on 2026-12-22.

Two known cases were screened. Engels and colleagues reported circular weekday and month features that one-dimensional linear structure missed, and causal use of those circles in Mistral 7B and Llama 3 8B. Cheng and Zhang reported that a linear probe could read a few-shot task while a single-position patch failed to transfer it. Those reports are reasons to test the cases. They are not results on this model.

**Weekdays.** The chat form of the published prompt answered 23 of 49 items correctly. Holdout durations 5, 6, and 7 answered 5 of 21 correctly. At the weekday token, a nearest-centroid linear probe recovered the input day on every holdout prompt, at every layer. The circular probe also recovered that day. The input day is visible to a current tool.

At the answer position, a probe for the true next day peaked at 0.190, near the chance rate of 0.143. That low score matches the model's own holdout errors. The final lens named the day the model then wrote on all 21 holdout prompts, including the wrong days. The upcoming answer was visible. The true next day was often not the day this model computed.

**Months.** Six month prompts answered 2 correctly. The month case did not enter the screen.

**Few-shot task.** Five-shot uppercase and repeat prompts were answered correctly on all 8 holdout items. A linear probe at the query position recovered the task on the holdout. A demo-position probe also reached 1.0. The task identity is visible to a current tool.

**Screen result.** Eligible cases: 0. The fractal holdout, the recurring-pattern intervention, and the controls were not scored. Attention and single-site patching were not required to drop either case, because the probe or the lens had already recovered the fact.

**Already known:** circular weekday features on other models, linear probes, logit lenses, and the few-shot probe result.

**What this screen adds:** a refusal to score fractal visibility on a fact the current tools can already read. On this model, the screened facts did not pass that gate.

## Why the earlier boards do not answer this question

The GPT-2 boards scored heads, causal maps, and next tokens. The higher-behavior board asked whether FractiSI could predict the answer Qwen3-4B actually wrote. Predicting an answer is a different question from seeing a fact inside the model.

## Measured receipt

| Test | Result |
|---|---:|
| Weekday answers | 23 / 49 |
| Weekday holdout answers | 5 / 21 |
| Input-day probe, holdout | 1.0 |
| Final lens matches the answered day, holdout | 21 / 21 |
| Answer-position probe for the true next day | 0.190 |
| Month sample | 2 / 6 |
| Few-shot holdout answers | 8 / 8 |
| Few-shot query probe, holdout | 1.0 |
| Eligible cases | 0 |

See the [saved report](https://github.com/FractiAI/psw.vibelandia.sing13/blob/44f4177a86c93d100c948b85c9513bf340220b8a/research/synthobs-fractisi-xray-expedition/data/fractal_visibility_report.json) and [experiment code](https://github.com/FractiAI/psw.vibelandia.sing13/blob/44f4177a86c93d100c948b85c9513bf340220b8a/research/synthobs-fractisi-xray-expedition/scripts/run_fractal_visibility_screen.py).

## Method

- Model: `Qwen/Qwen3-4B`, bfloat16, CPU, one thread, thinking disabled, greedy generation
- Weekday prompt: `Let's do some day of the week math. {One..Seven} days from {day} is`
- Discovery durations: 1 through 4. Holdout durations: 5 through 7
- Input-day reading: residual at the weekday token
- Answer reading: residual and final logits at the last prompt token
- Probe: nearest centroid, trained on discovery, scored on holdout
- Few-shot prompt: five `Input: word -> output` lines, then the query line
- Visibility threshold: holdout recovery at or above 0.70 drops the case
- Fractal score rule: run only on a case the current tools miss

## Limits

This screen uses one open model. The weekday holdout accuracy is 5 of 21, so the published weekday computation is not reliably present here. The month check is a six-prompt sample. The few-shot screen used eight holdout prompts. Because no case survived, this receipt does not measure a fractal pattern inside the model.

## Related

| Surface | Role |
|---|---|
| [Inside AI demo](/#inside-ai) | A separate Qwen3 experiment that skips whole layers |
| [Frontier World Model](/library/papers/frontier-world-model-fractisi/) | Shared-world A/B/C |
| [Amodei · 60 Minutes](https://youtu.be/S3NO9K2mSmU?si=XoABH79EpAdFm--k) | Public trigger |

→ ∞^∞
