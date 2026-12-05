"""Regenerates every logo and icon from resources/brand/shreeniwas-logo-1600.png.

The source is the vector logo published on shreeniwas.com ("SN Logo.svg"), rasterised at 1600px wide.
Run from the project root: python3 scripts/dev/brand-icons.py
Writes: public/brand/{logo,emblem}.png, public/{favicon.ico,favicon-32.png,apple-touch-icon.png,
icon-192.png,icon-512.png,icon-maskable-512.png} and the Android launcher mipmaps.
"""
from PIL import Image, ImageDraw

SOURCE = 'resources/brand/shreeniwas-logo-1600.png'
EMBLEM_RIGHT_EDGE = 312  # first empty column between the circular mark and the wordmark
RES = 'android/app/src/main/res'
DENSITIES = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}

full = Image.open(SOURCE).convert('RGBA')
emblem = full.crop((0, 0, EMBLEM_RIGHT_EDGE, full.height))
emblem = emblem.crop(emblem.getbbox())


def to_width(im, w):
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


def to_height(im, h):
    return im.resize((round(im.width * h / im.height), h), Image.LANCZOS)


def tile(size, pad, bg=(255, 255, 255, 255)):
    canvas = Image.new('RGBA', (size, size), bg)
    mark = emblem.copy()
    inner = round(size * (1 - 2 * pad))
    mark.thumbnail((inner, inner), Image.LANCZOS)
    canvas.alpha_composite(mark, ((size - mark.width) // 2, (size - mark.height) // 2))
    return canvas


to_width(full, 690).save('public/brand/logo.png', optimize=True)
to_height(emblem, 240).save('public/brand/emblem.png', optimize=True)
tile(512, 0.10).save('public/icon-512.png', optimize=True)
tile(192, 0.10).save('public/icon-192.png', optimize=True)
tile(512, 0.20).save('public/icon-maskable-512.png', optimize=True)  # maskable: mark inside the 80% safe zone
tile(180, 0.10).convert('RGB').save('public/apple-touch-icon.png', optimize=True)
favicon = tile(64, 0.02, bg=(0, 0, 0, 0))
favicon.resize((32, 32), Image.LANCZOS).save('public/favicon-32.png')
favicon.resize((48, 48), Image.LANCZOS).save('public/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])

for density, k in DENSITIES.items():
    legacy, adaptive = round(48 * k), round(108 * k)
    tile(legacy, 0.12).convert('RGB').save(f'{RES}/mipmap-{density}/ic_launcher.png')
    mask = Image.new('L', (legacy, legacy), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, legacy - 1, legacy - 1), fill=255)
    round_icon = Image.new('RGBA', (legacy, legacy), (0, 0, 0, 0))
    round_icon.paste(tile(legacy, 0.14), (0, 0), mask)
    round_icon.save(f'{RES}/mipmap-{density}/ic_launcher_round.png')
    # Adaptive icon: the launcher crops to a 66dp circle/squircle, so the mark fills ~56% of 108dp.
    foreground = Image.new('RGBA', (adaptive, adaptive), (0, 0, 0, 0))
    mark = emblem.copy()
    mark.thumbnail((round(adaptive * 0.56),) * 2, Image.LANCZOS)
    foreground.alpha_composite(mark, ((adaptive - mark.width) // 2, (adaptive - mark.height) // 2))
    foreground.save(f'{RES}/mipmap-{density}/ic_launcher_foreground.png')
    Image.new('RGBA', (adaptive, adaptive), (255, 255, 255, 255)).save(f'{RES}/mipmap-{density}/ic_launcher_background.png')

print('icons written')
