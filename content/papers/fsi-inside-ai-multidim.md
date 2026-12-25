# Can Current Tools See Four Written Bindings as One Joint State?

**Short answer: No.** The model used four written city-country bindings at once. Current tools saw which binding the question selected. They did not show the four written bindings as one internal joint state. FractiSI did not add a how those tools missed.

<header class="paper-masthead">
<p><strong>Date:</strong> 2026-12-23</p>
<p><strong>Company:</strong> FractiSI</p>
<p><strong>Product:</strong> FractiSI Frontier World Model Gateway</p>
<p><strong>Document ID:</strong> WP-SYNTHOBS-FSI-INSIDE-AI-MULTIDIM-2026-12-23</p>
<p><strong>Suite:</strong> research/synthobs-fsi-inside-ai-multidim/ (SING 13)</p>
<p><strong>Edition:</strong> Binding board · Qwen3-4B</p>
</header>

## Honesty boundary

| Tier | Claim | Do not claim |
|---|---|---|
| Answers | 92 of 96 holdout answers matched the written country. All four answers were correct on 21 of 24 cases. | That answer accuracy is a joint-state reading |
| Swap | Swapping the written countries changed the answer on 22 of 24 cases | That the swap proves a stored joint state |
| Selected binding | After the question, the lens recovered the selected binding on 91 of 96, the probe on 89 of 96, and attention on 90 of 96 | That the selected binding is the four bindings together |
| Joint state | The sealed shared-state probe recovered 31 of 96 bindings, and all four bindings on 0 of 24 cases. A later city-token follow-up followed the real country on 94 of 96 rotated bindings. | That the later follow-up changes the sealed rates |
| Sealed unasked probe | Not a result. Its ceiling was 1/3. | A hidden unasked-country score |

## Abstract

Each of 24 holdout cases states four city-country pairs and asks for one city at a time, for 96 answers. This is a binding case, not a story. The model used the written pairs. Current tools recovered the binding the question selected. The sealed shared-state probe did not show the four written bindings as one internal joint state. A later city-token follow-up still followed each city's real country after the written countries were rotated. That follow-up does not change the sealed rates.

## Limits

One open model and one binding format. The sealed unasked probe is excluded because a guess against three unasked countries has a ceiling of one third.
