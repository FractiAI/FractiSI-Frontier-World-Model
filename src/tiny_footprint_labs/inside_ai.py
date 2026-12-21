"""Record the homepage logit lens and single-block interventions. No sampling or chat template."""

import json
from pathlib import Path

MODEL = "Qwen/Qwen3-0.6B-Base"
REVISION = "da87bfb608c14b7cf20ba1ce41287e8de496c0cd"
PROMPTS = ("The capital of France is", "The capital of Italy is", "The capital of Japan is")
RECEIPT = Path(__file__).resolve().parents[2] / "research" / "inside-ai.json"


def trace(model, tokenizer, prompt):
    """Use the same final token as the reference for every readout and intervention."""
    import torch

    ids = tokenizer.encode(prompt, add_special_tokens=False, return_tensors="pt")
    outputs = model(input_ids=ids, use_cache=False, output_hidden_states=True)
    final = outputs.logits[0, -1]
    target = int(final.argmax())

    def readout(logits):
        probabilities = logits.softmax(dim=-1)
        top = int(probabilities.argmax())
        return {
            "topId": top,
            "topToken": tokenizer.decode([top]),
            "targetProbability": float(probabilities[target]),
        }

    # hidden_states[0] is the embedding; the final state already has the model's RMSNorm.
    states = outputs.hidden_states[1:]
    assert len(states) == len(model.model.layers)
    torch.testing.assert_close(model.lm_head(states[-1][0, -1]), final, rtol=1e-4, atol=1e-4)
    layers = []
    for number, (block, state) in enumerate(zip(model.model.layers, states, strict=True), 1):
        lens = final if number == len(states) else model.lm_head(model.model.norm(state[0, -1]))
        # Replace this block's output with its input at every position, keeping all other blocks.
        handle = block.register_forward_hook(lambda _block, args, _output: args[0])
        try:
            skipped = model(input_ids=ids, use_cache=False).logits[0, -1]
        finally:
            handle.remove()
        layers.append({"layer": number, "lens": readout(lens), "withoutLayer": readout(skipped)})
    return {"prompt": prompt, "inputIds": ids[0].tolist(), "final": readout(final), "layers": layers}


def main():
    import torch
    import transformers
    from transformers import AutoModelForCausalLM, AutoTokenizer

    torch.set_num_threads(4)
    tokenizer = AutoTokenizer.from_pretrained(MODEL, revision=REVISION)
    model = AutoModelForCausalLM.from_pretrained(
        MODEL, revision=REVISION, dtype=torch.float32, attn_implementation="eager"
    ).eval()
    with torch.inference_mode():
        receipt = {
            "model": MODEL,
            "revision": REVISION,
            "torch": torch.__version__,
            "transformers": transformers.__version__,
            "device": str(model.device),
            "dtype": str(model.dtype),
            "traces": [trace(model, tokenizer, prompt) for prompt in PROMPTS],
        }
    RECEIPT.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
