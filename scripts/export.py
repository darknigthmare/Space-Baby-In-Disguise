"""Construit le HTML autonome et restaure le PDF original de l’édition 01."""
from argparse import ArgumentParser
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
NAME = "Space-Baby-in-Disguise"
ORIGINALS = {
    "html": "52037948f644ad06c57bbbdd85bb86c27f739163426eb98853febea2ee7e3d6a",
    "pdf": "0e4855125558415a7bac087f1c3e7f18a2b379309b95c8c27e9de43daa9f9d39",
}


def inline_source(match):
    css, js = match.groups()
    path = ROOT / (css or js)
    code = path.read_text(encoding="utf-8")
    if js:
        return "<script>" + code + "</script>"
    return "<style>" + code.replace("url(../assets/", "url(assets/") + "</style>"


def inline_asset(match):
    path = ROOT / match.group(0)
    mime = {".png": "image/png", ".ttf": "font/ttf"}[path.suffix]
    return "data:" + mime + ";base64," + b64encode(path.read_bytes()).decode("ascii")


def standalone_html():
    markup = (ROOT / "bible.html").read_text(encoding="utf-8")
    # Retirer les seuls sauts de ligne éditoriaux ajoutés lors du découpage.
    markup = markup.replace("\n    <", "<")
    markup = re.sub(
        r'<link rel="stylesheet" href="(src/[^"]+)">|<script src="(src/[^"]+)"></script>',
        inline_source, markup
    )
    markup = re.sub(r"assets/(?:art|fonts)/[\w/.-]+\.(?:png|ttf)", inline_asset, markup)
    return markup.encode("utf-8")


def original_pdf():
    folder = ROOT / "archives/pdf"
    return b"".join((folder / f"{NAME}.pdf.{i:02}.part").read_bytes() for i in range(10))


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="Exiger les empreintes exactes de l’édition 01.")
    parser.add_argument("--out", type=Path, default=ROOT / "dist", help="Répertoire de destination.")
    args = parser.parse_args()
    outputs = {"html": standalone_html(), "pdf": original_pdf()}
    for ext, data in outputs.items():
        key = sha256(data).hexdigest()
        if (ext == "pdf" or args.verify) and key != ORIGINALS[ext]:
            raise SystemExit(f"Édition 01 différente pour {ext} ({key})")
        print(f"{key}  {NAME}.{ext}")
    args.out.mkdir(exist_ok=True, parents=True)
    for ext, data in outputs.items():
        (args.out / f"{NAME}.{ext}").write_bytes(data)


if __name__ == "__main__":
    main()
