#!/usr/bin/env python3
"""Prepara sprites transparentes y geometría para el juego de la puerta 24.

Uso desde la raíz del proyecto:
    python tools/preparar_katana24.py

Requiere Pillow (PIL). No modifica los PNG originales de fotos/.
"""

from collections import deque
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "fotos"
OUTPUT = SOURCE / "katana24" / "listo"


def es_fondo(pixel):
    r, g, b, a = pixel
    if a < 12:
        return True
    # Fondos claros poco saturados: blanco, círculo azul pálido y sombra gris.
    return min(r, g, b) >= 184 and max(r, g, b) - min(r, g, b) <= 68


def flood_fondo(image):
    """Hace flood fill desde el borde y conserva las zonas claras encerradas."""
    image = image.convert("RGBA")
    pixels = image.load()
    width, height = image.size
    seen = bytearray(width * height)
    queue = deque()

    def add(x, y):
        index = y * width + x
        if not seen[index] and es_fondo(pixels[x, y]):
            seen[index] = 1
            queue.append((x, y))

    for x in range(width):
        add(x, 0)
        add(x, height - 1)
    for y in range(height):
        add(0, y)
        add(width - 1, y)

    while queue:
        x, y = queue.popleft()
        if x and not seen[y * width + x - 1]:
            add(x - 1, y)
        if x + 1 < width and not seen[y * width + x + 1]:
            add(x + 1, y)
        if y and not seen[(y - 1) * width + x]:
            add(x, y - 1)
        if y + 1 < height and not seen[(y + 1) * width + x]:
            add(x, y + 1)

    out = image.copy()
    out_pixels = out.load()
    for y in range(height):
        for x in range(width):
            if seen[y * width + x]:
                r, g, b, _ = out_pixels[x, y]
                out_pixels[x, y] = (r, g, b, 0)

    # Quita el borde claro residual de un píxel sin borrar las zonas claras
    # interiores: solo se suavizan píxeles pegados al fondo ya eliminado.
    source_pixels = image.load()
    for y in range(1, height - 1):
        for x in range(1, width - 1):
            if seen[y * width + x]:
                continue
            touches_bg = (seen[y * width + x - 1] or seen[y * width + x + 1]
                          or seen[(y - 1) * width + x] or seen[(y + 1) * width + x])
            if not touches_bg:
                continue
            r, g, b, a = source_pixels[x, y]
            brightness = (r + g + b) / 3
            saturation = max(r, g, b) - min(r, g, b)
            if brightness > 168 and saturation < 78:
                # Un alfa gradual equivale a un anti-alias de un píxel.
                alpha = max(0, min(a, round((224 - brightness) * 4.5)))
                # Descontamina el RGB blanco de origen con el color del borde
                # real para que el alfa parcial no produzca un halo claro.
                inner = []
                for ny in range(max(0, y - 1), min(height, y + 2)):
                    for nx in range(max(0, x - 1), min(width, x + 2)):
                        if nx == x and ny == y or seen[ny * width + nx]:
                            continue
                        nr, ng, nb, na = source_pixels[nx, ny]
                        nl = (nr + ng + nb) / 3
                        if na >= 96 and (nl < brightness - 4 or max(nr, ng, nb) - min(nr, ng, nb) > 24):
                            inner.append((nr, ng, nb))
                if inner:
                    color = tuple(round(sum(p[i] for p in inner) / len(inner)) for i in range(3))
                    out_pixels[x, y] = (*color, alpha)
                else:
                    out_pixels[x, y] = (r, g, b, alpha)
    return out


def components(mask_image):
    """Componentes 8-conexos de píxeles opacos; retorna área, caja y brillo."""
    image = mask_image.convert("RGBA")
    px = image.load()
    width, height = image.size
    seen = bytearray(width * height)
    found = []
    for y in range(height):
        for x in range(width):
            index = y * width + x
            if seen[index] or px[x, y][3] < 96:
                continue
            seen[index] = 1
            q = deque([(x, y)])
            area = lum = sx = sy = 0
            points = []
            min_x = max_x = x
            min_y = max_y = y
            while q:
                cx, cy = q.popleft()
                r, g, b, _ = px[cx, cy]
                lum += (r * 299 + g * 587 + b * 114) / 1000
                area += 1
                points.append((cx, cy))
                sx += cx
                sy += cy
                min_x, max_x = min(min_x, cx), max(max_x, cx)
                min_y, max_y = min(min_y, cy), max(max_y, cy)
                for ny in range(max(0, cy - 1), min(height, cy + 2)):
                    for nx in range(max(0, cx - 1), min(width, cx + 2)):
                        ni = ny * width + nx
                        if not seen[ni] and px[nx, ny][3] >= 96:
                            seen[ni] = 1
                            q.append((nx, ny))
            found.append({"area": area, "box": (min_x, min_y, max_x + 1, max_y + 1),
                          "center": (sx / area, sy / area), "luma": lum / area,
                          "points": points})
    return found


def trim_transparent(image, padding=2):
    bbox = image.getchannel("A").getbbox()
    if not bbox:
        return image
    l, t, r, b = bbox
    return image.crop((max(0, l - padding), max(0, t - padding),
                       min(image.width, r + padding), min(image.height, b + padding)))


def save_beverage(name, circles):
    image = flood_fondo(Image.open(SOURCE / f"{name}.png"))
    image = trim_transparent(image)
    path = OUTPUT / f"{name}.png"
    image.save(path, optimize=True)
    return {"imagen": f"fotos/katana24/listo/{name}.png", "ancho": image.width,
            "alto": image.height, "circulos": circles}


def prepare_katana():
    image = flood_fondo(Image.open(SOURCE / "katana.png"))
    comps = components(image)
    candidates = [c for c in comps if c["area"] > 900 and c["box"][2] - c["box"][0] > image.width * .5]
    # La espada coloreada tiene el mango más abajo y una luminosidad media menor.
    # Si se tocan en la punta, el centro vertical desempata a favor de la de abajo.
    print("Componentes de katana:", [
        {"area": c["area"], "caja": c["box"], "centro": tuple(round(v, 1) for v in c["center"]),
         "luminosidad": round(c["luma"], 1)} for c in sorted(candidates, key=lambda item: item["center"][1])
    ])
    if not candidates:
        raise RuntimeError("No se encontró la espada coloreada en fotos/katana.png")
    # Prioriza región de menor luminosidad y, en empate, su mango inferior.
    chosen = min(candidates, key=lambda c: (c["luma"], -c["center"][1]))
    mask = Image.new("RGBA", image.size, (0, 0, 0, 0))
    src, dst = image.load(), mask.load()
    for x, y in chosen["points"]:
        if src[x, y][3] >= 96:
            dst[x, y] = src[x, y]
    mask = trim_transparent(mask, 4)
    # Los anclajes se estiman desde los extremos visibles del mango y la punta.
    alpha = mask.getchannel("A")
    pts = [(x, y) for y in range(mask.height) for x in range(mask.width) if alpha.getpixel((x, y)) >= 96]
    # El eje del dibujo va de la zona inferior izquierda a la superior derecha.
    mango = min(pts, key=lambda p: p[0] + (mask.height - p[1]) * .10)
    punta = max(pts, key=lambda p: p[0] - p[1] * .20)
    dx, dy = punta[0] - mango[0], punta[1] - mango[1]
    meta = {"mango": {"x": round(mango[0] / mask.width, 5), "y": round(mango[1] / mask.height, 5)},
            "punta": {"x": round(punta[0] / mask.width, 5), "y": round(punta[1] / mask.height, 5)},
            "angulo": round(__import__("math").atan2(dy, dx), 6),
            "distancia": round((dx * dx + dy * dy) ** .5, 2),
            "ancho": mask.width, "alto": mask.height}
    mask.save(OUTPUT / "katana.png", optimize=True)
    (OUTPUT / "katana.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    return meta


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    katana = prepare_katana()
    # Círculos relativos a ancho/alto del sprite; con mayor cobertura en hombros/cuerpo.
    drinks = {
        "michelada": [(0.50, 0.21, 0.25), (0.50, 0.51, 0.34), (0.50, 0.79, 0.25)],
        "azulito": [(0.50, 0.18, 0.19), (0.50, 0.49, 0.22), (0.50, 0.82, 0.19)],
        "cerveza": [(0.50, 0.17, 0.10), (0.50, 0.49, 0.15), (0.50, 0.82, 0.15)],
    }
    prepared = {name: save_beverage(name, circles) for name, circles in drinks.items()}
    (OUTPUT / "bebidas.json").write_text(json.dumps(prepared, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Listo: sprites y JSON guardados en {OUTPUT}")
    print("Eje de catana:", json.dumps(katana, ensure_ascii=False))


if __name__ == "__main__":
    main()
