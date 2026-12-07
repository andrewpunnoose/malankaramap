"""Homepage share image: text left, real map of the church locations + search bar right.
Needs marcellus.woff2 and land.txt (coastline path) beside it. Run from the site root:  python3 generate-home-og.py"""
import json,re,base64,html
from playwright.sync_api import sync_playwright
import os
S=os.path.dirname(os.path.abspath(__file__))+'/'
d=json.load(open(S+'malankara.json',encoding='utf-8'))
js=open(S+'site-map.js',encoding='utf-8').read()
rows=re.findall(r'\["([a-z0-9-]+)","(#[0-9a-fA-F]{6})","([^"]+)"',js)
def norm(x): return re.sub(r'[^a-z]','',x.lower())
col={norm(n):c for _,c,n in rows}
col.update({norm(s.replace('-',' ')):c for s,c,_ in rows})
# card geometry
CX,CY,CW,CH=640,40,520,550
LAT0,LAT1,LON0,LON1=8.15,12.95,74.7,77.75
import math
k=330.0
R=18907.0
def _m(lat): return math.log(math.tan(math.pi/4+math.radians(lat)/2))
def proj(lat,lon):
    x=CX+CW*0.5+R*math.radians(lon-76.52)
    y=CY+CH*0.6-R*(_m(lat)-_m(9.594))
    return x,y
dots=[];land=[]
for x in d:
    if not(LAT0<x['lat']<LAT1 and LON0<x['lon']<LON1): continue
    px,py=proj(x['lat'],x['lon'])
    if not(CX<px<CX+CW and CY<py<CY+CH): continue
    c=col.get(norm(x['d']),'#6B8259')
    dots.append((px,py,c));
LAND=open(S+'land.txt').read()
svg_dots=''.join(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="4.4" fill="{c}" stroke="#fff" stroke-width="1.3"/>' for px,py,c in dots)
pin=proj(9.594006,76.5103599)
font=base64.b64encode(open(S+'marcellus.woff2','rb').read()).decode()
H=f'''<html><head><style>
@font-face{{font-family:Marcellus;src:url(data:font/woff2;base64,{font})}}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;overflow:hidden;font-family:Marcellus,serif;position:relative;
 background:linear-gradient(135deg,#FBFAF5 0%,#F1EFE3 100%)}}
.left{{position:absolute;left:68px;top:0;bottom:0;width:530px;display:flex;flex-direction:column;justify-content:center}}
.eyebrow{{font-size:19px;letter-spacing:.32em;color:#9a7a36;text-transform:uppercase;margin-bottom:22px}}
h1{{font-weight:400;font-size:88px;line-height:1.02;letter-spacing:-.015em;color:#10140D}}
h1 span{{color:#4A5D3D}}
.rule{{width:84px;height:2px;background:linear-gradient(90deg,#BA9450,transparent);margin:28px 0 24px}}
p{{font-size:25px;line-height:1.45;color:#333A2D}}
.url{{margin-top:34px;display:inline-flex;align-self:flex-start;align-items:center;gap:12px;font-size:25px;color:#fff;
 background:#4A5D3D;border-radius:999px;padding:13px 30px;letter-spacing:.04em}}
.card{{position:absolute;left:{CX}px;top:{CY}px;width:{CW}px;height:{CH}px;border-radius:30px;overflow:hidden;
 box-shadow:0 24px 60px rgba(16,20,13,.28),0 0 0 1.5px rgba(255,255,255,.9);background:#DCE6E3}}
svg.map{{position:absolute;left:-{CX}px;top:-{CY}px}}
.search{{position:absolute;left:{CX+22}px;top:{CY+22}px;width:{CW-44}px;height:62px;border-radius:999px;background:#fff;
 box-shadow:0 8px 24px rgba(16,20,13,.2);display:flex;align-items:center;padding:0 22px;gap:14px;font-size:25px;color:#10140D}}
.search .btn{{margin-left:auto;background:#4A5D3D;color:#fff;font-size:18px;letter-spacing:.06em;border-radius:999px;padding:9px 20px}}
.pop{{position:absolute;left:{pin[0]-120:.0f}px;top:{pin[1]-97:.0f}px;width:240px;background:#fff;border-radius:16px;padding:12px 16px;
 box-shadow:0 10px 28px rgba(16,20,13,.3);font-size:17px;line-height:1.3;color:#10140D;text-align:center}}
.pop small{{display:block;color:#7E8774;font-size:14px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:4px}}
.pop:after{{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-9px;border:9px solid transparent;border-bottom:0;border-top-color:#fff}}
</style></head><body>
<div class="left"><div class="eyebrow">Malankara Map</div>
<h1>The Church,<br><span>mapped.</span></h1><div class="rule"></div>
<p>A comprehensive reference and database on the Malankara Orthodox Syrian Church: its dioceses, institutions, clergy and history.</p>
<div class="url">malankaramap.com</div></div>
<div class="card">
<svg class="map" width="1200" height="630" viewBox="0 0 1200 630">
<rect x="{CX}" y="{CY}" width="{CW}" height="{CH}" fill="#F7F4EA"/>
<path d="{LAND}" fill-rule="evenodd" fill="#D6E6EC" stroke="#B9C9CF" stroke-width="1.4" stroke-linejoin="round"/>
<g>{svg_dots}</g>
<circle cx="{pin[0]:.1f}" cy="{pin[1]:.1f}" r="12" fill="#4A5D3D" stroke="#fff" stroke-width="4.5"/>
</svg></div>
<div class="search"><svg class="ic" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4A5D3D" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>Kottayam<span class="btn">SEARCH</span></div>
<div class="pop"><small>Nearest church</small>Kottayam Mar Barsauma Orthodox Church</div>
</body></html>'''

with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1200,'height':630});pg.set_content(H);pg.wait_for_timeout(300)
    pg.screenshot(path=S+'og-image.png');b.close()
print(len(dots))
