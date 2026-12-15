"""Rebuild local WebP assets. Requires Inkscape and Pillow."""
import concurrent.futures, pathlib, subprocess, tempfile, sys
from PIL import Image
root = pathlib.Path(__file__).resolve().parents[1]
out = root / 'assets'
out.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    tmp = pathlib.Path(tmp)
    subprocess.run(['node', str(root/'scripts/generate-art.cjs'), str(tmp)], check=True)
    def render(svg):
        name = svg.stem
        width = 945 if name.startswith('body-') else 1440 if name in ('wash','landscape') else 160 if name.startswith('wheel-') else 96
        png = svg.with_suffix('.png')
        subprocess.run(['inkscape', str(svg), '--export-filename='+str(png), '--export-width='+str(width)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(render, tmp.glob('*.svg')))
    for t in range(4):
        atlas = Image.new('RGBA',(945*3,398*2))
        for c in range(6):
            im = Image.open(tmp/f'body-{t}-{c}.png').convert('RGBA')
            atlas.paste(im,((c%3)*945,(c//3)*398))
        atlas.save(out/f'bodies-{t}.webp',lossless=True,method=6)
    for png in tmp.glob('*.png'):
        if png.stem.startswith('body-'): continue
        Image.open(png).convert('RGBA').save(out/(png.stem+'.webp'),lossless=True,method=6)
