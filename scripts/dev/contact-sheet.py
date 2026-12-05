"""Side-by-side sheet per route: en | hi | ta | te (light), at 1x, top N px."""
import sys, os
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
max_h = int(sys.argv[3]) if len(sys.argv) > 3 else 2200
os.makedirs(out, exist_ok=True)
variants = ['en.light', 'hi.light', 'ta.light', 'te.light']
routes = sorted({f.rsplit('.', 3)[0] for f in os.listdir(src) if f.endswith('.png')})
for r in routes:
    tiles = []
    for v in variants:
        p = os.path.join(src, f'{r}.{v}.png')
        if os.path.exists(p):
            im = Image.open(p)
            im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
            tiles.append(im.crop((0, 0, im.width, min(im.height, max_h))))
    if not tiles:
        continue
    gap = 12
    w = sum(t.width for t in tiles) + gap * (len(tiles) - 1)
    h = max(t.height for t in tiles)
    sheet = Image.new('RGB', (w, h), (120, 120, 120))
    x = 0
    for t in tiles:
        sheet.paste(t, (x, 0)); x += t.width + gap
    sheet.save(os.path.join(out, f'{r}.png'))
print(len(routes), 'sheets')
