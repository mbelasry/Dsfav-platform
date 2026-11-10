"""Reports pages whose content ends high on the page (visible white area). Usage: uv run --with pymupdf python tools/academic/whitespace.py <pdf> [threshold=0.62]"""
import sys

import fitz  # pymupdf

path = sys.argv[1]
threshold = float(sys.argv[2]) if len(sys.argv) > 2 else 0.62
doc = fitz.open(path)
low = []
for number, page in enumerate(doc, start=1):
    pix = page.get_pixmap(dpi=40)
    width, height = pix.width, pix.height
    samples = pix.samples
    bottom = 0
    # ignore the footer band (last 9% of the page) and find the last row with any non-white pixel
    limit = int(height * 0.91)
    for y in range(limit - 1, -1, -1):
        row = samples[y * width * pix.n:(y + 1) * width * pix.n]
        if any(byte < 245 for byte in row):
            bottom = y
            break
    fill = bottom / limit
    if fill < threshold:
        low.append((number, round(fill, 2)))
print(f"{len(doc)} pages; {len(low)} end above {int(threshold * 100)}% of the page:")
for number, fill in low:
    print(f"  page {number}: content reaches {int(fill * 100)}%")
