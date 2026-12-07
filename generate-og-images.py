"""Generate 1200x630 share images (Instagram / Discord / WhatsApp / X previews).
Usage: python3 generate-og-images.py            -> og-image.png (homepage)
Add pages to PAGES below to get og/<slug>.png for each."""
import os, base64, html
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
def b64(p): return base64.b64encode(open(os.path.join(HERE,p),'rb').read()).decode()

FONT = b64('marcellus.woff2')
BG = b64('hero-day.jpg')

# slug: (title line 1, accent line 2 or None, subtitle)
PAGES = {
  'index': ('The Church,', 'mapped.', 'Every parish, chapel, cathedral and shrine of the Malankara Orthodox Syrian Church, across 32 dioceses worldwide.'),
}

TEMPLATE = """<html><head><style>
@font-face{font-family:Marcellus;src:url(data:font/woff2;base64,%(font)s)}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;font-family:Marcellus,serif;position:relative;
 background:url(data:image/jpeg;base64,%(bg)s) center 35%%/cover}
.card{position:absolute;left:50%%;top:50%%;transform:translate(-50%%,-50%%);width:860px;padding:54px 60px 50px;
 text-align:center;border-radius:30px;background:rgba(250,248,242,.62);
 backdrop-filter:blur(18px);border:1.5px solid rgba(255,255,255,.75);
 box-shadow:0 20px 60px rgba(16,20,13,.25)}
.eyebrow{font-size:19px;letter-spacing:.32em;color:#9a7a36;margin-bottom:20px;text-transform:uppercase}
h1{font-weight:400;font-size:%(size)spx;line-height:1.04;letter-spacing:-.015em;color:#10140D}
h1 span{color:#4A5D3D}
p{margin-top:26px;font-size:27px;line-height:1.4;color:#333A2D}
.brand{position:absolute;left:0;right:0;bottom:26px;text-align:center;color:#fff;font-size:22px;
 letter-spacing:.3em;text-transform:uppercase;text-shadow:0 2px 12px rgba(0,0,0,.55)}
</style></head><body>
<div class="card">%(eyebrow)s<h1>%(l1)s%(l2)s</h1><p>%(sub)s</p></div>
<div class="brand">malankaramap.com</div></body></html>"""

def render(page, slug, l1, l2, sub, eyebrow, out):
    size = 104 if l2 else (76 if len(l1) < 28 else 62)
    h = TEMPLATE % dict(font=FONT, bg=BG, size=size,
        eyebrow=f'<div class="eyebrow">{html.escape(eyebrow)}</div>' if eyebrow else '',
        l1=html.escape(l1), l2=f'<br><span>{html.escape(l2)}</span>' if l2 else '', sub=html.escape(sub))
    page.set_content(h); page.wait_for_timeout(250)
    page.screenshot(path=out)

if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width':1200,'height':630})
        for slug,(l1,l2,sub) in PAGES.items():
            out = os.path.join(HERE, 'og-image.png' if slug=='index' else f'og/{slug}.png')
            os.makedirs(os.path.dirname(out), exist_ok=True)
            render(pg, slug, l1, l2, sub, None if slug=='index' else 'Malankara Map', out)
        b.close()
