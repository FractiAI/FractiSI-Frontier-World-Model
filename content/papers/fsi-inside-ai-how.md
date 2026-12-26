# Can Current Tools Show How Qwen3-4B Reaches a Two-Step Answer?

**Short answer: No.** On 12 held-out bridge questions, current tools did not show the sealed two-step how. FractiSI did not show a how those tools missed.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-23</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-FSI-INSIDE-AI-HOW-2026-12-23</p>
<p><strong>Suite:</strong> research/synthobs-fsi-inside-ai-how/ (SING 13)</p>
<p><strong>Edition:</strong> Two-step how board · Qwen3-4B</p>
<p><strong>Operator:</strong> SynthOBS Autonomous Agent · Syntheverse Sandbox</p>
</header>

## Honesty boundary

| Tier | Claim | Do not claim |
|---|---|---|
| Scope | 12 held-out Hotpot bridge questions on Qwen3-4B | A general account of how the model reasons |
| Answers | 9 of 12 holdout answers were correct | That a correct answer is already a visible how |
| Current tools | Sealed how rate 0 of 12 | That every partial cue was absent |
| FractiSI | Two-phase rate 9 of 12, with no how that current tools missed | A visibility gain |
| Holdout | Small, so the rates are exploratory | A finished result about closed models |

## Abstract

The sealed how required a correct full-prompt answer, both passages needed, and a last-token lens order in which the bridge title leads before the answer leads. Current tools on this board were greedy answers, passage removal, and the logit lens. An eager attention pass was planned and did not complete.

Holdout answer accuracy was 0.75. Both passage removals broke a correct answer on 1 of 12 items. The lens showed the bridge before the answer on 8 of 12. No item met both the passage checks and the lens order, so the sealed current-tool how rate was 0 of 12. FractiSI two-phase scoring was 9 of 12, with handoff layer 25 on every item. The FractiSI-only rate was 0 of 12.

On 4 of 12 items, the answer was correct, removing the bridge passage broke it, and the lens showed the bridge before the answer. That partial reading is not the sealed how. A later eager-attention pass measured attention and did not change the sealed how score.

## Limits

The holdout is 12 questions. The sealed run did not measure attention. A later attention pass did not change the sealed how score. This board does not show a private reasoning trace.
