"""Prepara los PNG del osito. Requiere Pillow y conserva los originales."""
from pathlib import Path
import math
from PIL import Image, ImageChops, ImageDraw, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
FOTOS = RAIZ / "fotos"
DESTINO = FOTOS / "oso21"
TAMANO = (480, 660)
RESAMPLING = Image.Resampling.LANCZOS


def limpiar(im):
    im = im.convert("RGBA")
    alfa = im.getchannel("A")
    # Los PNG transparentes conservan su alfa, incluidos guantes y camisa.
    if alfa.histogram()[0] < im.width * im.height * .01:
        r, g, b = im.convert("RGB").split()
        minimo = ImageChops.darker(ImageChops.darker(r, g), b)
        blanco = minimo.point(lambda v: 255 if v >= 240 else 0)
        # Solo se elimina el blanco conectado con el borde exterior.
        borde = ImageOps.expand(blanco, border=1, fill=255)
        ImageDraw.floodfill(borde, (0, 0), 128)
        conectado = borde.crop((1, 1, im.width + 1, im.height + 1))
        mascara = conectado.point(lambda v: 0 if v == 128 else 255)
        im.putalpha(ImageChops.darker(alfa, mascara))
    return im


def limites(im):
    return im.getchannel("A").point(lambda v: 255 if v > 32 else 0).getbbox()


def separar_tres(im):
    caja = limites(im)
    if not caja:
        return []
    recorte = im.crop(caja)
    mascara = recorte.getchannel("A").point(lambda v: 255 if v > 32 else 0)
    columnas = mascara.getprojection()[0]
    huecos = []
    inicio = None
    for x, ocupado in enumerate(columnas):
        if not ocupado and inicio is None:
            inicio = x
        elif ocupado and inicio is not None:
            if inicio > 0 and x < recorte.width and x - inicio >= max(8, recorte.width * .015):
                huecos.append((inicio, x))
            inicio = None
    for a in sorted(huecos, key=lambda h: h[1] - h[0], reverse=True):
        for b in sorted(huecos, key=lambda h: h[1] - h[0], reverse=True):
            if a == b:
                continue
            p, q = sorted((a, b))
            partes = [recorte.crop((0, 0, p[0], recorte.height)),
                      recorte.crop((p[1], 0, q[0], recorte.height)),
                      recorte.crop((q[1], 0, recorte.width, recorte.height))]
            cajas = [limites(parte) for parte in partes]
            if all(c and c[2]-c[0] > recorte.width*.12 and
                   c[3]-c[1] > recorte.height*.55 for c in cajas):
                return partes
    return []


def normalizar(im):
    caja = limites(im)
    if not caja:
        raise ValueError("Se encontró una pose vacía")
    im = im.crop(caja)
    # Las fuentes disponibles tienen sombrero y pies a la misma altura.
    # Se escala por altura, nunca por el ancho de los brazos u objetos.
    escala = min(600 / im.height, 464 / im.width)
    im = im.resize((round(im.width * escala), round(im.height * escala)), RESAMPLING)
    lienzo = Image.new("RGBA", TAMANO)
    lienzo.alpha_composite(im, ((TAMANO[0]-im.width)//2, 620-im.height))
    return lienzo


def decoracion(base, pose):
    # Las poses ausentes se derivan del oso original con detalles dibujados.
    s = 3
    capa = Image.new("RGBA", (TAMANO[0]*s, TAMANO[1]*s))
    d = ImageDraw.Draw(capa)
    def caja(x):
        return tuple(round(v*s) for v in x)
    def linea(puntos, color, ancho=2):
        d.line([(round(x*s), round(y*s)) for x, y in puntos],
               fill=color, width=round(ancho*s), joint="curve")
    def elipse(coords, color, borde=None, ancho=1):
        d.ellipse(caja(coords), fill=color, outline=borde, width=round(ancho*s))
    if pose == "feliz":
        # Ramo junto a la mano izquierda.
        for x, y in [(55, 378), (72, 367), (89, 380), (65, 394), (92, 399)]:
            linea([(78, 441), (x, y)], "#446b37", 2.5)
            elipse((x-4, y+14, x+5, y+20), "#60944c")
            for i in range(5):
                a = i*2*math.pi/5
                px, py = x+5*math.cos(a), y+5*math.sin(a)
                elipse((px-4, py-4, px+4, py+4), "#ed6984", "#9e3851", .7)
            elipse((x-3, y-3, x+3, y+3), "#f6d371")
        linea([(73, 428), (84, 430)], "#b72a43", 4)
    elif pose == "enojado":
        linea([(193, 133), (213, 139)], "#362015", 4)
        linea([(246, 140), (265, 133)], "#362015", 4)
        piel = base.getpixel((223, 182))[:3] + (255,)
        elipse((222, 180, 260, 202), piel)
        linea([(228, 195), (235, 190), (243, 189), (251, 193)], "#4c271a", 2.5)
    elif pose == "impaciente":
        # Reloj de bolsillo y gotita junto a la cara.
        linea([(282, 371), (306, 390), (335, 404), (358, 405)], "#d5a94f", 2)
        elipse((350, 395, 380, 425), "#b48638", "#543a1b", 2)
        elipse((353, 398, 377, 422), "#fff3d0", "#6b4828", 1)
        for i in range(12):
            a = i*math.pi/6
            linea([(365+8*math.sin(a), 410+8*math.cos(a)),
                   (365+10*math.sin(a), 410+10*math.cos(a))], "#69492b", 1)
        linea([(365, 402), (365, 410), (370, 412)], "#48301f", 1.5)
        elipse((360, 391, 370, 398), "#d8b36d", "#69492b", 1)
        d.polygon([tuple(round(v*s) for v in p) for p in
                   [(276, 153), (270, 164), (270, 170), (274, 173), (279, 171), (280, 165)]],
                  fill="#79c5df", outline="#4089aa")
    return Image.alpha_composite(base, capa.resize(TAMANO, RESAMPLING))


def main():
    DESTINO.mkdir(parents=True, exist_ok=True)
    def cargar(nombre):
        ruta = FOTOS / nombre
        if not ruta.exists():
            return None
        with Image.open(ruta) as imagen:
            return limpiar(imagen)
    hoja = cargar("osooso.png")
    partes = separar_tres(hoja) if hoja else []
    base = cargar("oso21_base.png") or cargar("osofeliz.png") or (partes[0] if partes else hoja)
    if base is None:
        raise SystemExit("Falta fotos/osooso.png o una imagen base del oso.")
    base = normalizar(base)
    poses = {"base": base}
    for i, nombre in enumerate(("feliz", "enojado", "impaciente")):
        fuente = partes[i] if partes else cargar("oso21_" + nombre + ".png")
        poses[nombre] = normalizar(fuente) if fuente is not None else decoracion(base, nombre)
    for nombre in ("dormido", "comiendo", "riendo", "abrazo", "carta", "enamorado", "sorprendido", "triste"):
        fuente = cargar("oso21_" + nombre + ".png")
        poses[nombre] = normalizar(fuente) if fuente else base.copy()
    for nombre, imagen in poses.items():
        imagen.save(DESTINO / (nombre + ".png"), optimize=True)
    print("Sprites guardados en fotos/oso21/.")
    if not partes:
        print("osooso.png no contiene tres figuras separadas. Se usaron poses derivadas cuando faltaban originales.")


if __name__ == "__main__":
    main()
