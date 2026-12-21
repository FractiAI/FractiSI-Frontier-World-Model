import json

import pytest

from tiny_footprint_labs.inside_ai import MODEL, PROMPTS, RECEIPT, REVISION, trace


def test_published_traces_cover_each_block_and_finish_at_actual_output():
    saved = json.loads(RECEIPT.read_text(encoding="utf-8"))
    assert (saved["model"], saved["revision"]) == (MODEL, REVISION)
    assert tuple(t["prompt"] for t in saved["traces"]) == PROMPTS
    for item in saved["traces"]:
        assert [row["layer"] for row in item["layers"]] == list(range(1, 29))
        assert item["layers"][-1]["lens"] == item["final"]
        for row in item["layers"]:
            for key in ("lens", "withoutLayer"):
                assert 0 <= row[key]["targetProbability"] <= 1


@pytest.mark.llm
def test_skipping_a_block_matches_removing_it_and_leaves_the_model_intact():
    torch = pytest.importorskip("torch")
    hf = pytest.importorskip("transformers")
    torch.manual_seed(42)
    model = hf.Qwen3ForCausalLM(hf.Qwen3Config(
        vocab_size=32, hidden_size=16, intermediate_size=32, num_hidden_layers=2,
        num_attention_heads=2, num_key_value_heads=2, head_dim=8,
    )).eval()
    ids = torch.tensor([[1, 2, 3]])

    class Tokenizer:
        def encode(self, *args, **kwargs):
            return ids

        def decode(self, tokens):
            return str(tokens[0])

    with torch.inference_mode():
        original = model(ids, use_cache=False).logits
        result = trace(model, Tokenizer(), "example")
        torch.testing.assert_close(model(ids, use_cache=False).logits, original)
        # Without the last block the first block's projection is the actual output.
        assert result["layers"][1]["withoutLayer"]["targetProbability"] == pytest.approx(
            result["layers"][0]["lens"]["targetProbability"]
        )
        assert result["final"]["topId"] == int(original[0, -1].argmax())
