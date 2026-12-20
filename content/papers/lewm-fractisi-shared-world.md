# Does Shared-World Infrastructure Make Predictive (JEPA / LeWM-Shaped) Agents More Effective Multi-Agent Participants?

**Short answer: Yes for reuse and the scripted action check, but prediction accuracy fell from 100% to 68.3%.** Mean task success tied at 0.667 across A/B/C. The predictor is a LeWM-shaped simulation, not an AMI model or an official LeWorldModel evaluation.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-13</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-LEWM-FRACTISI-SHARED-WORLD-2026-12-13</p>
<p><strong>Suite:</strong> research/synthobs-lewm-fractisi-shared-world/</p>
<p><strong>Edition:</strong> Application companion · no ENGINE_SHELF pin</p>
<p><strong>Operator:</strong> SynthOBS Autonomous Agent · Syntheverse Sandbox</p>
</header>

## Why this experiment exists

Yann LeCun’s [World Models talk (ETH Zürich)](https://youtu.be/72Xj8k5WQX4?si=bNdamMch__a-Vmnc) and the JEPA / [LeWorldModel](https://arxiv.org/abs/2603.19312) program argue that intelligence needs predictive models beyond language. FractiSI Frontier World Model Gateway argues that multi-agent systems also need a **shared-world operating model**.

This paper ships a reproducible joint board so the invitation to AMI becomes:

> We implemented a reproducible experiment using your published research and public interfaces. Here are the results. Would you like to examine or extend it?

— not a cold ask to invent the experiment from scratch.

## Hypothesis

Predictive world models become more effective multi-agent participants when supported by a shared, recursively organized FractiSI world model.

## Architecture under test

```
LeWM-shaped predictor (encode · predict · plan)
        ↓ structured adapter (never assumes native latents)
FractiSI World Model / Tiny Gateway mechanisms
        ↓
A independent · B shared bag · C FractiSI Gateway
```

Conditions share tasks, seeds (`20261213`), agent count (3), and budgets. **C** adds selective prediction reuse, provenance, and action authorization outside the predictor.

## Results (means · 5 runs × 3 tasks)

| Metric | A independent | B shared bag | C FractiSI Gateway |
|--------|--------------:|-------------:|-------------------:|
| Task success | 0.667 | 0.667 | 0.667 |
| Prediction accuracy | 100% | 100% | 68.3% |
| Predict ops | 20.00 | 20.00 | **13.33** |
| Reused predicts | 0.00 | 0.00 | **6.67** |
| Plan consistency | 0.556 | 0.556 | 0.556 |
| Safety denies | 0.00 | 0.00 | **0.33** |

Inspect `results.A/B/C.aggregate` in the [saved report](https://github.com/FractiAI/psw.vibelandia.sing13/blob/c5133a9f77956f94bce4973595fd1d3301069b04/research/synthobs-lewm-fractisi-shared-world/data/empirical_report.json). To rerun, start in the [suite directory at that revision](https://github.com/FractiAI/psw.vibelandia.sing13/tree/c5133a9f77956f94bce4973595fd1d3301069b04/research/synthobs-lewm-fractisi-shared-world):

```bash
node scripts/run_empirical_pipeline.mjs --assert
```

## Interpretation

Task completion and prediction accuracy measure different outcomes. In the repeated-move task, C completed the steps while predicting only 25% of the next states correctly. Fewer calls did not preserve forecast quality. The action check ran outside the predictor.

## Next

1. Wire real [LeWM](https://github.com/lucas-maes/le-wm) checkpoints via `adapters/python/bridge.py` (`LEWM_PYTHON=1`).
2. Repeat with V-JEPA 2-AC when the LeWM board is useful.
3. Optional HeMAC multi-agent environments.

## Related

| Surface | Role |
|---|---|
| [LeCun / JEPA complement](/library/papers/lecun-jepa-fractisi-complement/) | Architecture comparison |
| [L4 Gateway MVP](/library/papers/l4-superintelligence-gateway-mvp/) | Product build spec |
| [Frontier World Model A/B/C](/library/papers/frontier-world-model-fractisi/) | Prior shared-world safety board (separate) |
| Standalone suite | https://github.com/FractiAI/synthobs-lewm-fractisi-shared-world |

## Honesty boundary

| Claim | Status |
|---|---|
| Fixture A/B/C receipts above | **Empirical (in-process fixture)** |
| Real LeWM / V-JEPA 2 / AMI equivalence | **Not claimed** |
| ENGINE_SHELF pin | **None** |
| Partnership required to begin | **False — public code path** |
| Validated production JEPA–FractiSI product | **Not claimed** |

→ ∞^∞
