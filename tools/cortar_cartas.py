#!/usr/bin/env python3
"""Recorta la baraja 3x3 del PDF y genera cartas WebP y una hoja de contacto.

Usa PyMuPDF + Pillow. Si PyMuPDF no está instalado, intenta Poppler (pdftoppm)
para renderizar las páginas; el recorte y la exportación siguen usando Pillow.
"""
from __future__ import annotations

import argparse
import math
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
VALUES = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]
SUITS = ["corazones", "diamantes", "treboles", "picas"]
FRONT_PAGES = [1, 3, 5, 7, 9, 11]  # números de página, empezando en 1
FRONT_ORDER = (
    [(v, "corazones") for v in VALUES[:9]]
    + [(v, "corazones") for v in ["10", "J", "Q", "K"]]
    + [(v, "diamantes") for v in ["A", "2", "3", "4", "5"]]
    + [(v, "diamantes") for v in ["6", "7", "8", "9", "10", "J", "Q", "K"]]
    + [("A", "treboles")]
    + [(v, "treboles") for v in ["2", "3", "4", "5", "6", "7", "8", "9", "10"]]
    + [(v, "treboles") for v in ["J", "Q", "K"]]
    + [(v, "picas") for v in ["A", "2", "3", "4", "5", "6"]]
    + [(v, "picas") for v in ["7", "8", "9", "10", "J", "Q", "K"]]
)
TARGET = (400, 594)


def render_page(pdf_path: Path, page_no: int, dpi: int, tmp: Path) -> Image.Image:
    """Renderiza una página con PyMuPDF; usa pdftoppm si fitz no está disponible."""
    try:
        import fitz  # PyMuPDF

        with fitz.open(pdf_path) as doc:
            page = doc[page_no - 1]
            pix = page.get_pixmap(matrix=fitz.Matrix(dpi / 72, dpi / 72), alpha=False)
            return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    except ImportError:
        pdftoppm = shutil.which("pdftoppm")
        if not pdftoppm:
            raise RuntimeError("Falta PyMuPDF y no se encontró pdftoppm de Poppler.")
        prefix = tmp / f"page-{page_no}"
        subprocess.run(
            [pdftoppm, "-f", str(page_no), "-l", str(page_no), "-r", str(dpi),
             "-singlefile", "-png", str(pdf_path), str(prefix)],
            check=True, stdout=subprocess.DEVNULL,
        )
        return Image.open(prefix.with_suffix(".png")).convert("RGB")


def trim_card(cell: Image.Image) -> Image.Image:
    """Recorta al bounding box de píxeles que se apartan del blanco del papel."""
    rgb = cell.convert("RGB")
    # Umbral levemente cálido: incluye la carta blanca con borde dorado y excluye papel.
    mask = Image.eval(ImageOps.grayscale(rgb), lambda p: 255 if p < 247 else 0)
    bbox = mask.getbbox()
    if not bbox:
        raise ValueError("Se encontró una celda vacía donde se esperaba una carta.")
    return rgb.crop(bbox)


def grid_cells(page: Image.Image) -> list[Image.Image]:
    w, h = page.size
    out = []
    for row in range(3):
        for col in range(3):
            # Un solape pequeño evita cortar bordes por redondeo; el trim detecta la carta.
            x0, x1 = round(col * w / 3), round((col + 1) * w / 3)
            y0, y1 = round(row * h / 3), round((row + 1) * h / 3)
            out.append(page.crop((x0, y0, x1, y1)))
    return out


def normalize(image: Image.Image, back: bool = False) -> Image.Image:
    image = ImageOps.fit(image.convert("RGB"), TARGET, method=Image.Resampling.LANCZOS)
    if back:
        # La marca de agua está dentro de la esquina inferior derecha del fondo negro.
        draw = ImageDraw.Draw(image)
        x0, y0 = int(TARGET[0] * .91), int(TARGET[1] * .91)
        draw.polygon([(x0, TARGET[1] - 1), (TARGET[0] - 1, y0),
                      (TARGET[0] - 1, TARGET[1] - 1)], fill=(0, 0, 0))
    rgba = image.convert("RGBA")
    mask = Image.new("L", TARGET, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, TARGET[0] - 1, TARGET[1] - 1), radius=20, fill=255)
    rgba.putalpha(mask)
    return rgba


def save_webp(image: Image.Image, path: Path) -> None:
    """Mantiene calidad alta y reduce un poco las ilustraciones que superen 60 KB."""
    quality = 80
    image.save(path, "WEBP", quality=quality, method=6)
    while path.stat().st_size > 60 * 1024 and quality > 65:
        quality -= 5
        image.save(path, "WEBP", quality=quality, method=6)


def write_contact(cards: list[tuple[str, Path]], out_path: Path) -> None:
    cols, tw, th, gap, label_h = 7, 112, 166, 12, 23
    rows = math.ceil(len(cards) / cols)
    sheet = Image.new("RGB", (cols * (tw + gap) + gap, rows * (th + label_h + gap) + gap), "#eee7d8")
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("arial.ttf", 12)
    except OSError:
        font = ImageFont.load_default()
    for i, (label, path) in enumerate(cards):
        col, row = i % cols, i // cols
        x, y = gap + col * (tw + gap), gap + row * (th + label_h + gap)
        im = Image.open(path).convert("RGBA")
        im.thumbnail((tw, th), Image.Resampling.LANCZOS)
        sheet.paste(im, (x + (tw - im.width) // 2, y), im)
        draw.text((x, y + th + 3), label, fill="#2c2019", font=font)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pdf", type=Path, default=ROOT / "origen" / "baraja.pdf",
                        help="PDF original; por defecto origen/baraja.pdf")
    args = parser.parse_args()
    pdf_path = args.pdf.expanduser().resolve()
    if not pdf_path.is_file():
        raise SystemExit(f"No se encontró el PDF: {pdf_path}")
    cards_dir = ROOT / "cartas"
    cards_dir.mkdir(parents=True, exist_ok=True)
    outputs: list[tuple[str, Path]] = []
    with tempfile.TemporaryDirectory(prefix="cortar-cartas-") as temp:
        tmp = Path(temp)
        # Páginas impares: nueve cartas por página, siguiendo el orden de lectura.
        for p_idx, page_no in enumerate(FRONT_PAGES):
            page = render_page(pdf_path, page_no, 300, tmp)
            for slot, cell in enumerate(grid_cells(page)):
                idx = p_idx * 9 + slot
                if idx >= 52:
                    break  # P11 termina con siete frentes y dos dorsos sobrantes.
                value, suit = FRONT_ORDER[idx]
                name = f"{value}-{suit}.webp"
                out = cards_dir / name
                save_webp(normalize(trim_card(cell)), out)
                outputs.append((name.removesuffix(".webp"), out))

        # El dorso se toma de la esquina superior izquierda de la página 2.
        back_page = render_page(pdf_path, 2, 300, tmp)
        back = normalize(trim_card(grid_cells(back_page)[0]), back=True)
        back_path = cards_dir / "dorso.webp"
        save_webp(back, back_path)
        outputs.append(("dorso", back_path))

    contact_path = ROOT / "tools" / "contacto.png"
    write_contact(outputs, contact_path)
    print(f"Exportadas {len(outputs) - 1} cartas y un dorso en {cards_dir}")
    print(f"Hoja de contacto: {contact_path}")
    for label, path in outputs:
        print(f"{label}: {path.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
