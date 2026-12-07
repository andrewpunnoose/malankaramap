"""Generate 1200x630 share images for every page and point each page's og:image / twitter:image at its own image.
Run from the site root (needs marcellus.woff2 + hero-day.jpg beside it):  python3 generate-og-images.py
  --no-patch   only make images, don't touch the HTML.
Homepage uses og-image.png; every other page gets og/<page>.jpg. Text comes from each page's og:title / og:description."""
import os, re, sys, html, base64, glob
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = 'https://malankaramap.com'
SKIP = ('header.html', 'footer.html', '404.html')
VER = 'v1'
def b64(p): return base64.b64encode(open(os.path.join(HERE, p), 'rb').read()).decode()
FONT, BG = b64('marcellus.woff2'), b64('hero-day.jpg')

TEMPLATE = """<html><head><style>
@font-face{font-family:Marcellus;src:url(data:font/woff2;base64,%(font)s)}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;font-family:Marcellus,serif;position:relative;
 background:url(data:image/jpeg;base64,%(bg)s) center 35%%/cover}
.card{position:absolute;left:50%%;top:50%%;transform:translate(-50%%,-50%%);width:880px;padding:52px 64px 50px;
 text-align:center;border-radius:30px;background:rgba(250,248,242,.66);backdrop-filter:blur(18px);
 border:1.5px solid rgba(255,255,255,.75);box-shadow:0 20px 60px rgba(16,20,13,.25)}
.eyebrow{font-size:19px;letter-spacing:.32em;color:#9a7a36;margin-bottom:20px;text-transform:uppercase}
h1{font-weight:400;font-size:%(size)spx;line-height:1.08;letter-spacing:-.012em;color:#10140D}
p{margin-top:24px;font-size:26px;line-height:1.4;color:#333A2D}
.brand{position:absolute;left:0;right:0;bottom:26px;text-align:center;color:#fff;font-size:22px;
 letter-spacing:.3em;text-transform:uppercase;text-shadow:0 2px 12px rgba(0,0,0,.55)}
</style></head><body><div class="card"><div class="eyebrow">Malankara Map</div>
<h1>%(title)s</h1><p>%(desc)s</p></div><div class="brand">malankaramap.com</div></body></html>"""

def meta(s, prop):
    m = re.search(r'<meta[^>]+(?:property|name)="%s"[^>]+content="([^"]*)"' % re.escape(prop), s)
    return html.unescape(m.group(1)) if m else ''

def clip(t, n):
    return t if len(t) <= n else t[:n-1].rsplit(' ', 1)[0].rstrip(',;:—- ') + '…'

def main():
    patch = '--no-patch' not in sys.argv
    os.makedirs(os.path.join(HERE, 'og'), exist_ok=True)
    changed = []
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
        for f in sorted(glob.glob(os.path.join(HERE, '*.html'))):
            name = os.path.basename(f)
            if name in SKIP or name.startswith('studio') or name == 'index.html': continue
            s = open(f, encoding='utf-8').read()
            title = re.sub(r'\s*[—|-]\s*Malankara Map\s*$', '', meta(s, 'og:title'))
            desc = clip(meta(s, 'og:description'), 150)
            if not title: print('skip (no og:title):', name); continue
            size = 84 if len(title) <= 22 else 70 if len(title) <= 34 else 58 if len(title) <= 52 else 48
            slug = name[:-5]
            pg.set_content(TEMPLATE % dict(font=FONT, bg=BG, size=size, title=html.escape(title), desc=html.escape(desc)))
            pg.wait_for_timeout(120)
            pg.screenshot(path=os.path.join(HERE, 'og', slug + '.jpg'), type='jpeg', quality=84)
            if patch:
                url = f'{SITE}/og/{slug}.jpg?{VER}'
                n = re.sub(r'(<meta[^>]+(?:property="og:image"|name="twitter:image")[^>]+content=")[^"]*(")',
                           lambda m: m.group(1) + url + m.group(2), s)
                if n != s: open(f, 'w', encoding='utf-8').write(n); changed.append(name)
        b.close()
    print('images:', len(os.listdir(os.path.join(HERE, 'og'))), '| pages patched:', len(changed))

if __name__ == '__main__': main()
