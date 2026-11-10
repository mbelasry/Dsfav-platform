"""Crops the card screenshots out of assets/capture-page.png using assets/boxes.json (CSS px boxes, device scale in the file)."""
import json
import sys
from pathlib import Path

from PIL import Image

assets = Path(sys.argv[1])
meta = json.loads((assets / "boxes.json").read_text(encoding="utf-8"))
scale = meta["scale"]
for name, box in meta["boxes"].items():
    source = Image.open(assets / box["source"])
    left, top = round(box["x"] * scale), round(box["y"] * scale)
    right, bottom = round((box["x"] + box["width"]) * scale), round((box["y"] + box["height"]) * scale)
    source.crop((left, top, right, bottom)).save(assets / f"{name}.png")
    print(f"{name}.png {right - left}x{bottom - top}")
