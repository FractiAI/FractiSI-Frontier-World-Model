#!/usr/bin/env python3
"""Compose the FractiSI Frontier World Model brand hero."""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from tiny_footprint_labs.hero import write_hero

if __name__ == "__main__":
    for path in write_hero(ROOT):
        print("wrote", path)
