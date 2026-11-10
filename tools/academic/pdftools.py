"""Helpers for the academic PDF build (run through uv: `uv run --with pypdf python tools/academic/pdftools.py ...`).

  pagemap <pdf>                      prints {marker: 1-based page} for the invisible markers §§id§§ in the text
  merge <cover.pdf> <body.pdf> <out> cover first (no page number), then the body with its bookmarks
"""
import json
import re
import sys

from pypdf import PdfReader, PdfWriter


def pagemap(path: str) -> dict:
    found: dict = {}
    for number, page in enumerate(PdfReader(path).pages, start=1):
        for marker in re.findall(r"§§([A-Za-z0-9-]+)§§", page.extract_text() or ""):
            found.setdefault(marker, number)
    return found


def merge(cover: str, body: str, out: str) -> None:
    writer = PdfWriter()
    writer.append(cover, import_outline=False)
    writer.append(body, import_outline=True)
    writer.add_metadata({"/Title": "DSFAV · Dossier technique", "/Author": "Projet DSFAV", "/Subject": "Dispositif de suivi de la fistule artério-veineuse"})
    with open(out, "wb") as handle:
        writer.write(handle)


if __name__ == "__main__":
    command = sys.argv[1]
    if command == "pagemap":
        print(json.dumps(pagemap(sys.argv[2])))
    elif command == "merge":
        merge(sys.argv[2], sys.argv[3], sys.argv[4])
    else:
        raise SystemExit(f"unknown command {command}")
