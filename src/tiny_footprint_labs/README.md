# Python labs

The labs and figures that need Python: PyTorch for real models, ctypes for the NVIDIA driver, Matplotlib for figures. Environment and tools are defined in [`pyproject.toml`](../../pyproject.toml).

## Contents

| Path | What it is |
|---|---|
| [`common/`](common/README.md) | Statistics, receipts, nvidia-smi |
| [`figures/`](figures/README.md) | Manuscript figures and their registry |
| [`gpu_live/`](gpu_live/README.md) | The NVIDIA buffer and copy lab |
| [`h100/`](h100/README.md) | The KV-cache roofline simulation |
| [`hero.py`](hero.py) | Site and web docs brand image, separate from manuscript figures. Run `uv run --group figures python scripts/_make_fwm_hero.py` from the repository root. |
| [`inside_ai.py`](inside_ai.py) | Record the homepage Qwen3 traces. [Rerun instructions](../../REPRODUCE.md). |
| [`llm/`](llm/README.md) | The real-model lab |
| [`__init__.py`](__init__.py) | Python labs and figure generation for the Tiny Footprint Workstation benchmarks. |
