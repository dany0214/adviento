#!/usr/bin/env python3
"""Compara las dos imágenes del día 16 y propone coordenadas para config.js."""
import argparse
from array import array
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_A = ROOT / "fotos" / "dia1.jpg"
DEFAULT_B = ROOT / "fotos" / "dif16b.jpg"
DEFAULT_OUT = ROOT / "tools" / "diff.png"


def main():
    parser = argparse.ArgumentParser(description="Busca diferencias entre dos imágenes JPG.")
    parser.add_argument("--a", type=Path, default=DEFAULT_A, help="imagen original (por defecto fotos/dia1.jpg)")
    parser.add_argument("--b", type=Path, default=DEFAULT_B, help="imagen modificada (por defecto fotos/dif16b.jpg)")
    parser.add_argument("--threshold", type=int, default=40, help="umbral de suma RGB, 0–765 (por defecto 40)")
    parser.add_argument("--min-area", type=int, default=30, help="ignora regiones más pequeñas (por defecto 30 px)")
    parser.add_argument("--dilate", type=int, default=3, help="radio de dilatación de la máscara (por defecto 3 px)")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="ruta de salida del mapa (por defecto tools/diff.png)")
    args = parser.parse_args()

    if not args.a.exists() or not args.b.exists():
        missing = args.a if not args.a.exists() else args.b
        raise SystemExit(f"No encuentro {missing}. Coloca las dos imágenes en esas rutas o usa --a y --b.")
    a = Image.open(args.a).convert("RGB")
    b = Image.open(args.b).convert("RGB")
    if a.size != b.size:
        raise SystemExit(f"Las dimensiones no coinciden: A={a.size}, B={b.size}.")
    width, height = a.size
    pixels_a, pixels_b = a.load(), b.load()
    raw = bytearray(width * height)
    for y in range(height):
        row = y * width
        for x in range(width):
            pa, pb = pixels_a[x, y], pixels_b[x, y]
            if abs(pa[0] - pb[0]) + abs(pa[1] - pb[1]) + abs(pa[2] - pb[2]) >= args.threshold:
                raw[row + x] = 255

    mask = Image.frombytes("L", (width, height), bytes(raw))
    radius = max(0, args.dilate)
    if radius:
        size = radius * 2 + 1
        mask = mask.filter(ImageFilter.MaxFilter(size))
    data = bytearray(mask.tobytes())
    seen = bytearray(width * height)
    regions = []
    for seed, value in enumerate(data):
        if value == 0 or seen[seed]:
            continue
        seen[seed] = 1
        queue = array("I", [seed])
        head = 0
        min_x = max_x = seed % width
        min_y = max_y = seed // width
        sum_x = sum_y = area = 0
        while head < len(queue):
            index = queue[head]
            head += 1
            x, y = index % width, index // width
            area += 1
            sum_x += x
            sum_y += y
            min_x, max_x = min(min_x, x), max(max_x, x)
            min_y, max_y = min(min_y, y), max(max_y, y)
            y0, y1 = max(0, y - 1), min(height - 1, y + 1)
            x0, x1 = max(0, x - 1), min(width - 1, x + 1)
            for ny in range(y0, y1 + 1):
                base = ny * width
                for nx in range(x0, x1 + 1):
                    ni = base + nx
                    if data[ni] and not seen[ni]:
                        seen[ni] = 1
                        queue.append(ni)
        if area < args.min_area:
            continue
        cx, cy = sum_x / area, sum_y / area
        x_pct, y_pct = cx * 100 / width, cy * 100 / height
        radius_pct = max(4.0, ((max_x - min_x + max_y - min_y) / 4) * 100 / width)
        regions.append({"area": area, "x": x_pct, "y": y_pct, "r": radius_pct,
                        "box": (min_x, min_y, max_x, max_y)})

    regions.sort(key=lambda r: (r["y"], r["x"]))
    print(f"Regiones detectadas: {len(regions)}")
    print("diferencias: [")
    for i, region in enumerate(regions, 1):
        print(f'  {{ x: {region["x"]:.1f}, y: {region["y"]:.1f}, r: {region["r"]:.1f}, nota: "Diferencia {i}" }},')
    print("]")
    if len(regions) != 10:
        print(f"AVISO: se esperaban 10 regiones y se encontraron {len(regions)}. Ajusta --threshold, --dilate o --min-area.")

    preview = b.copy()
    draw = ImageDraw.Draw(preview, "RGBA")
    for i, region in enumerate(regions, 1):
        x0, y0, x1, y1 = region["box"]
        draw.rectangle((x0, y0, x1, y1), outline=(210, 20, 55, 240), width=max(3, width // 700))
        cx, cy = int(region["x"] * width / 100), int(region["y"] * height / 100)
        radius = max(14, int(region["r"] * width / 100))
        draw.ellipse((cx-radius, cy-radius, cx+radius, cy+radius), outline=(255, 180, 20, 255), width=max(3, width // 700))
        draw.text((cx + 5, cy + 5), str(i), fill=(190, 0, 35, 255), stroke_width=2, stroke_fill=(255, 255, 255, 240))
    args.out.parent.mkdir(parents=True, exist_ok=True)
    preview.save(args.out)
    print(f"Mapa guardado en: {args.out}")


if __name__ == "__main__":
    main()
