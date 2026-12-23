"""Recorta las cinco poses del ratón y normaliza la imagen Lego. Requiere Pillow."""
from pathlib import Path
from statistics import median
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PHOTOS = ROOT / "fotos"
OUT = PHOTOS / "raton23"
NAMES = ("estandar", "delantal", "feliz", "saludando", "flores")


def quitar_fondo_blanco(im):
    im = im.convert("RGBA")
    if im.getchannel("A").histogram()[0] > im.width * im.height * .01:
        return im
    rgb = im.convert("RGB")
    minimo = ImageChops.darker(ImageChops.darker(rgb.getchannel("R"), rgb.getchannel("G")), rgb.getchannel("B"))
    blanco = minimo.point(lambda v: 255 if v >= 240 else 0)
    borde = ImageOps.expand(blanco, border=1, fill=255)
    ImageDraw.floodfill(borde, (0, 0), 128)
    exterior = borde.crop((1, 1, im.width + 1, im.height + 1)).point(lambda v: 0 if v == 128 else 255)
    im.putalpha(ImageChops.darker(im.getchannel("A"), exterior))
    return im


def es_azul(p):
    r, g, b, a = p
    return a > 32 and b > r * 1.12 and g > r * 1.08


def es_sombra(p):
    r, g, b, a = p
    saturacion = (max(r, g, b) - min(r, g, b)) / max(1, max(r, g, b))
    return a > 32 and r > b * 1.13 and r > g * 1.025 and saturacion < .38 and r > 105


def recortar_poses(im):
    w, h = im.size
    pix = list(im.getdata())
    filas = [y for y in range(h) if sum(es_azul(pix[y*w+x]) for x in range(w)) >= max(8, w//85)]
    if not filas:
        raise ValueError("No encontré la franja de las figuras azules.")
    arriba, abajo = max(0, min(filas)-3), min(h, max(filas)+4)
    fin_patas = arriba + (abajo-arriba)*.75
    mascara = bytearray(w*h)
    for y in range(arriba, abajo):
        for x in range(w):
            p = pix[y*w+x]
            if p[3] > 32 and not (y > fin_patas and es_sombra(p)):
                mascara[y*w+x] = 1
    componentes = []
    for inicio in range(w*arriba, w*abajo):
        if not mascara[inicio]:
            continue
        mascara[inicio] = 0
        pila, celdas = [inicio], []
        while pila:
            i = pila.pop()
            celdas.append(i)
            x, y = i % w, i // w
            for yy in range(max(arriba,y-1), min(abajo,y+2)):
                for xx in range(max(0,x-1), min(w,x+2)):
                    j = yy*w+xx
                    if mascara[j]:
                        mascara[j] = 0
                        pila.append(j)
        if len(celdas) > w*h*.008:
            componentes.append(celdas)
    if len(componentes) != 5:
        raise ValueError(f"Detecté {len(componentes)} figuras, esperaba cinco.")
    componentes.sort(key=lambda c: sum(i % w for i in c)/len(c))
    resultado = []
    for celdas in componentes:
        xs = [i % w for i in celdas]
        ys = [i // w for i in celdas]
        caja = (max(0,min(xs)-1), max(0,min(ys)-1), min(w,max(xs)+2), min(h,max(ys)+2))
        datos = bytearray(w*h)
        for i in celdas:
            datos[i] = 255
        mascara_img = Image.frombytes("L", im.size, bytes(datos)).filter(ImageFilter.MaxFilter(3))
        limpio = im.copy()
        limpio.putalpha(ImageChops.darker(im.getchannel("A"), mascara_img))
        cabeza = [i % w for i in celdas if i // w < caja[1] + (caja[3]-caja[1])*.45]
        cx = (min(cabeza)+max(cabeza))/2
        resultado.append((limpio.crop(caja), caja, cx))
    return resultado


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    if not all((OUT/(n+".png")).exists() for n in NAMES):
        with Image.open(PHOTOS/"tatifeliz.png") as source:
            poses = recortar_poses(quitar_fondo_blanco(source))
        alturas = [box[3]-box[1] for i,(_,box,_) in enumerate(poses) if i != 2]
        escala, suelo = 600/median(alturas), median(box[3] for i,(_,box,_) in enumerate(poses) if i != 2)
        for name,(im,box,cx) in zip(NAMES,poses):
            im = im.resize((round(im.width*escala),round(im.height*escala)),Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA",(560,660))
            canvas.alpha_composite(im,(round(280-(cx-box[0])*escala),round(620-(suelo-box[1])*escala)))
            canvas.save(OUT/(name+".png"),optimize=True)
        print("Cinco sprites guardados en fotos/raton23/.")
    else:
        print("Las cinco poses ya existen en fotos/raton23/.")
    destination = PHOTOS/"teatro23"
    destination.mkdir(exist_ok=True)
    with Image.open(PHOTOS/"lego15.png") as source:
        im = quitar_fondo_blanco(source)
    box = im.getchannel("A").point(lambda v:255 if v>32 else 0).getbbox()
    if not box:
        raise ValueError("La imagen Lego no tiene contenido visible.")
    im = im.crop(box)
    scale = min(600/im.height,640/im.width)
    im = im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS)
    canvas=Image.new("RGBA",(660,660))
    canvas.alpha_composite(im,((660-im.width)//2,620-im.height))
    canvas.save(destination/"lego.png",optimize=True)
    print("Pareja normalizada en fotos/teatro23/lego.png.")


if __name__ == "__main__":
    main()
