"""Contact sheet: python3 sheet.py <out.png> <cols> <scale> <a.png> ..."""
import sys
from PIL import Image
out, cols, scale, files = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4:]
ims = [Image.open(f).convert("RGB") for f in files]
ims = [i.resize((round(i.size[0] * scale), round(i.size[1] * scale)), Image.LANCZOS) for i in ims]
w, h = ims[0].size
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w + (cols - 1) * 8, rows * h + (rows - 1) * 8), (2, 6, 23))
for n, im in enumerate(ims):
    sheet.paste(im, ((n % cols) * (w + 8), (n // cols) * (h + 8)))
sheet.save(out)
