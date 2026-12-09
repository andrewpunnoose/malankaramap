/* site-map.js - Malankara Map's own interactive map (replaces the Google My Maps embeds).
 *
 * Data:   malankara.json (every place) + map-extra.json (symbol, Malayalam name, type;
 *         built by generate-map-extra.py).  1906-map.json uses the same shape.
 * Usage:  MalankaraMap.init({ el:'#malankaraMap', data:'malankara.json', extra:'map-extra.json',
 *                              search:true, nearest:true, loader:'#mapLoader' });
 * Option:  only:["exact place name" or {n:"exact place name", s:"diocese-slug"}, ...] shows just those places (used by the Liberation page); omit it for the full map.
 *          diocese:"kollam" shows only that diocese (diocese pages); link:"ol li[data-en]" makes matching list items on the page
 *          click through to their pin. Both read malankara.json live, so Directory Studio edits show up with no page changes.
 * Needs:  Leaflet + leaflet.markercluster (loaded from cdnjs automatically if the page lacks them).
 * Imagery: Esri World Imagery (+ Esri place labels); Light/Dark use Esri Light/Dark Gray Canvas (no API key needed).
 */
(function () {
  "use strict";
  var T = {"dio":[["thiruvananthapuram","#006140","Thiruvananthapuram","തിരുവനന്തപുരം",1],["kollam","#e281b8","Kollam","കൊല്ലം",1],["kottarakkara-punalur","#ce9551","Kottarakkara–Punalur","കൊട്ടാരക്കര-പുനലൂർ",1],["adoor-kadampanad","#17aaf0","Adoor–Kadampanad","അടൂർ-കടമ്പനാട്",1],["thumpamon","#953239","Thumpamon","തുമ്പമൺ",1],["mavelikara","#53507a","Mavelikara","മാവേലിക്കര",1],["chengannur","#82ad5d","Chengannur","ചെങ്ങന്നൂർ",1],["niranam","#21b2b5","Niranam","നിരണം",1],["nilackal","#63532a","Nilackal","നിലയ്ക്കൽ",1],["kottayam","#b98fde","Kottayam","കോട്ടയം",1],["kottayam-central","#e8866d","Kottayam Central","കോട്ടയം-സെൻട്രൽ",1],["idukki","#913060","Idukki","ഇടുക്കി",1],["kandanad-east","#0e5b7b","Kandanad East","കണ്ടനാട്-ഈസ്റ്റ്",1],["kandanad-west","#a7a44e","Kandanad West","കണ്ടനാട്-വെസ്റ്റ്",1],["angamaly","#31a373","Angamaly","അങ്കമാലി",1],["kochi","#465b33","Kochi","കൊച്ചി",1],["thrissur","#899cef","Thrissur","തൃശ്ശൂർ",1],["kunnamkulam","#975124","Kunnamkulam","കുന്നംകുളം",1],["malabar","#ca5e78","Malabar","മലബാർ",1],["sulthan-bathery","#5499b8","Sulthan Bathery","സുൽത്താൻ ബത്തേരി",1],["brahmavar","#5b4992","Brahmavar","ബ്രഹ്മവാർ",1],["madras","#a6a273","Madras","ചെന്നൈ",1],["bangalore","#415d09","Bangalore","ബാംഗ്ലൂർ",1],["bombay","#764561","Bombay","മുംബൈ",1],["calcutta","#714f00","Calcutta","കൽക്കട്ട",1],["delhi","#be817f","Delhi","ഡൽഹി",1],["ahmedabad","#0a6e71","Ahmedabad","അഹമ്മദാബാദ്",1],["asia-pacific","#3f72be","Asia–Pacific","ഏഷ്യ-പസഫിക്",1],["northeast-america","#648a66","Northeast America","നോർത്ത്-ഈസ്റ്റ് അമേരിക്ക",1],["southwest-america","#908cba","Southwest America","സൗത്ത്-വെസ്റ്റ് അമേരിക്ക",1],["canada","#9f599c","Canada","കാനഡ",1],["uk-europe-africa","#80721e","UK–Europe–Africa","യു.കെ-യൂറോപ്പ്",1],["knanaya","#7a483b","Knanaya","ക്നാനായ",1],["evangelistic-association-of-the-east","#c791ae","Evangelistic Assoc. of the East","പൗരസ്ത്യ സുവിശേഷ സമാജം",1],["proprietary-churches","#467f39","Proprietary Churches","കുടുംബപള്ളികൾ",1],["monasteries-general","#a17955","Monasteries & General","ആശ്രമങ്ങളും പൊതുവായവയും",1]],"leg":{"b":["Episcopal palace","അരമന"],"m":["Monastery or convent","ദയറാ അല്ലെങ്കിൽ മഠം"],"a":["Archcathedral","വലിയ ഭദ്രാസനപള്ളി"],"s":["Cathedral","ഭദ്രാസനപള്ളി"],"z":["Church in a secret location (Saudi Arabia)","രഹസ്യ സ്ഥാനത്തുള്ള പള്ളി (സൗദി അറേബ്യ)"],"p":["Church, congregation, community, Catholicate centre, retreat centre, or chapel","പള്ളി, കോൺഗ്രിഗേഷൻ, കമ്യൂണിറ്റി, കാതോലിക്കേറ്റ് കേന്ദ്രം, ധ്യാന കേന്ദ്രം, അല്ലെങ്കിൽ കുരിശുപള്ളി"],"x":["Dormant/closed","പ്രവർത്തനരഹിതം/അടച്ചത്"],"c":["Schismatic-occupied","വിഘടിത വിഭാഗം കൈവശം"],"k":["Semi-autonomous (Knanaya)","അർധ സ്വയംഭരണം (ക്നാനായ)"],"h":["Church of undetermined specific location","കൃത്യമായ സ്ഥാനം നിർണ്ണയിക്കപ്പെടാത്ത പള്ളി"],"e":["Seminary or educational centre","സെമിനാരി അല്ലെങ്കിൽ വിദ്യാഭ്യാസ കേന്ദ്രം"],"o":["Online prayer group","ഓൺലൈൻ പ്രാർത്ഥനാ കൂട്ടം"]}};           // dio: [slug, colour, en, ml, hasPage]  leg: symbol labels
  var CDN = "https://cdnjs.cloudflare.com/ajax/libs/";
  var DIO = {}; T.dio.forEach(function (d) { DIO[d[0]] = d; });
  var ISML = function () { return document.documentElement.getAttribute("lang") === "ml"; };
  var UI = {
    sat: ["Satellite", "ഉപഗ്രഹം"], light: ["Light", "ലൈറ്റ്"], dark: ["Dark", "ഡാർക്ക്"],
    layers: ["Layers", "ലെയറുകൾ"], dioceses: ["Dioceses", "ഭദ്രാസനങ്ങൾ"], symbols: ["Symbols", "ചിഹ്നങ്ങൾ"],
    all: ["Show all", "എല്ലാം കാണിക്കുക"], none: ["Hide all", "എല്ലാം മറയ്ക്കുക"],
    shrines: ["Wayside shrines", "കുരിശടികൾ"], directions: ["Directions", "വഴി കാണിക്കുക"],
    dpage: ["Diocese page", "ഭദ്രാസന പേജ്"], near: ["Near me", "എന്റെ അടുത്ത്"],
    nearhere: ["Nearest parishes here", "ഇവിടെ അടുത്തുള്ള ഇടവകകൾ"], nearTitle: ["Nearest parishes", "അടുത്തുള്ള ഇടവകകൾ"],
    nodesc: ["No written history has yet been recorded for this entry.", "ഈ എൻട്രിയുടെ ചരിത്രം ഇതുവരെ രേഖപ്പെടുത്തിയിട്ടില്ല."],
    endesc: ["Description is in English.", "വിവരണം ഇംഗ്ലീഷിൽ മാത്രം."],
    finding: ["Finding", "തിരയുന്നു"], nf: ["Couldn’t find that place — try adding the country or district.", "ആ സ്ഥലം കണ്ടെത്താനായില്ല; രാജ്യമോ ജില്ലയോ കൂടി ചേർത്ത് ശ്രമിക്കുക."],
    err: ["Something went wrong — please try again.", "എന്തോ പിഴവ് സംഭവിച്ചു; വീണ്ടും ശ്രമിക്കുക."], showing: ["Showing", "കാണിക്കുന്നത്"],
    reset: ["Show the whole map", "മുഴുവൻ മാപ്പും കാണിക്കുക"], whole: ["Showing the whole map.", "മുഴുവൻ മാപ്പും കാണിക്കുന്നു."],
    next: ["Next", "അടുത്തത്"], of: ["of", "/"], matches: ["matches", "ഫലങ്ങൾ"], loc: ["Getting your location…", "നിങ്ങളുടെ സ്ഥാനം കണ്ടെത്തുന്നു…"],
    locDenied: ["Location access was denied — enable it in your browser settings to use this.", "സ്ഥാനം ഉപയോഗിക്കാനുള്ള അനുമതി നിരസിക്കപ്പെട്ടു; ഇത് ഉപയോഗിക്കാൻ ബ്രൗസർ ക്രമീകരണത്തിൽ അനുവദിക്കുക."],
    locFail: ["Couldn’t get your location. Please try again.", "നിങ്ങളുടെ സ്ഥാനം ലഭ്യമായില്ല. വീണ്ടും ശ്രമിക്കുക."],
    you: ["Your location", "നിങ്ങളുടെ സ്ഥാനം"], loading: ["Map could not be loaded.", "ഭൂപടം ലോഡ് ചെയ്യാനായില്ല."],
    trails: ["Pilgrim trails", "തീർത്ഥാടന പാതകൾ"], stops: ["stops", "സ്ഥലങ്ങൾ"], stop: ["Stop", "സ്ഥലം"], km: ["km", "കി.മീ"], total: ["Total", "ആകെ"],
    sacred: ["Sacred sites", "വിശുദ്ധ സ്ഥലങ്ങൾ"], tombs: ["Saints’ tombs", "വിശുദ്ധരുടെ കബറിടങ്ങൾ"], martyrs: ["Martyrs’ parishes", "രക്തസാക്ഷികളുടെ ഇടവകകൾ"],
    occ: ["Held by the separated faction", "വിഘടിത വിഭാഗത്തിന്റെ കൈവശം"], part: ["Part", "ഭാഗം"],
    pinsHidden: ["Other pins are hidden while a trail is open.", "പാത തുറന്നിരിക്കുമ്പോൾ മറ്റ് പിന്നുകൾ മറച്ചിരിക്കും."], viewOnMap: ["Open this place in Google Maps", "ഗൂഗിൾ മാപ്സിൽ ഈ സ്ഥലം തുറക്കുക"],
    tombLbl: ["Tomb", "കബറിടം"], martyrParish: ["Martyrs’ parish", "രക്തസാക്ഷികളുടെ ഇടവക"], entombed: ["Entombed at", "കബറടക്കം"], readStory: ["Read the story", "കഥ വായിക്കുക"],
    approxLoc: ["Location approximate", "സ്ഥാനം ഏകദേശം"], navigate: ["Open in Google Maps", "ഗൂഗിൾ മാപ്സിൽ തുറക്കുക"], printRoute: ["Print route", "പ്രിന്റ് ചെയ്യുക"],
    endTrail: ["Close trail", "പാത അടയ്ക്കുക"], collapse: ["Show or hide stops", "സ്ഥലങ്ങൾ കാണിക്കുക/മറയ്ക്കുക"], routing: ["Working out the road route…", "വഴി കണക്കാക്കുന്നു…"],
    byRoad: ["Distances are by road.", "ദൂരം റോഡ് വഴിയാണ്."], straight: ["Straight-line estimate (road route unavailable).", "നേർരേഖാ ദൂരം (റോഡ് റൂട്ട് ലഭ്യമല്ല)."]
  };
  var TYPE = { P: ["Episcopal palace", "അരമന"], V: ["Convent", "മഠം"], M: ["Monastery", "ദയറ"], C: ["Cathedral", "ഭദ്രാസനപള്ളി"],
    S: ["Seminary", "സെമിനാരി"], T: ["Student centre", "വിദ്യാർത്ഥി കേന്ദ്രം"], N: ["Sunday school", "ഞായർ പള്ളിക്കൂടം"],
    G: ["Prayer group", "പ്രാർത്ഥന യോഗം"], H: ["Wayside shrine", "കുരിശടി"], L: ["Chapel", "കുരിശുപള്ളി"],
    K: ["Catholicate centre", "കാതോലിക്കേറ്റ് കേന്ദ്രം"], Q: ["Qurbana centre", "പ്രാർത്ഥനാലയം"], O: ["Congregation", "കോൺഗ്രിഗേഷൻ"],
    Y: ["Community", "കമ്മ്യൂണിറ്റി"], X: ["Institution", "സ്ഥാപനം"], F: ["Church", "പള്ളി"] };
  var STATUS = { x: ["Dormant/closed", "പ്രവർത്തനരഹിതം/അടച്ചത്"], c: ["Schismatic-occupied", "വിഘടിത വിഭാഗം കൈവശം"], k: ["Semi-autonomous (Knanaya)", "അർധ സ്വയംഭരണം (ക്നാനായ)"],
    h: ["Exact location not fixed", "കൃത്യമായ സ്ഥാനം നിർണ്ണയിച്ചിട്ടില്ല"], a: ["Archcathedral", "വലിയ ഭദ്രാസനപള്ളി"], z: ["Secret location", "രഹസ്യ സ്ഥാനം"] };
  function t(k) { return UI[k][ISML() ? 1 : 0]; }
  function two(a) { return a[ISML() ? 1 : 0]; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s || "").normalize("NFKC").replace(/\u00a0/g, " ").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9\u0d00-\u0d7f]+/g, " ").trim(); }
  function slugOf(d) { return String(d || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function lum(hex) { var h = hex.replace("#", ""); if (h.length === 3) h = h.replace(/(.)/g, "$1$1"); var r = parseInt(h.substr(0, 2), 16) / 255, g = parseInt(h.substr(2, 2), 16) / 255, b = parseInt(h.substr(4, 2), 16) / 255; return 0.2126 * r + 0.7152 * g + 0.0722 * b; }

  /* ---------- loading ---------- */
  function loadCSS(h) { return new Promise(function (ok) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = h; l.onload = l.onerror = ok; document.head.appendChild(l); }); }
  function loadJS(s) { return new Promise(function (ok, no) { var e = document.createElement("script"); e.src = s; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  function ensureLib(cfg) {
    var p = Promise.resolve();
    if (!window.L) p = p.then(function () { return Promise.all([loadCSS(CDN + "leaflet/1.9.4/leaflet.min.css"), loadJS(CDN + "leaflet/1.9.4/leaflet.min.js")]); });
    return p.then(function () {
      if ((cfg && cfg.cluster === false) || window.L.markerClusterGroup) return;
      return Promise.all([loadCSS(CDN + "leaflet.markercluster/1.5.3/MarkerCluster.min.css"), loadJS(CDN + "leaflet.markercluster/1.5.3/leaflet.markercluster.min.js")]);
    });
  }

  /* ---------- symbols (same glyphs as the legend on the home page) ---------- */
  var GLYPH = {
    p: '<circle cx="12" cy="12" r="4.4" fill="F" stroke="none"/>',
    b: '<path d="M5 10 L12 5 L19 10"/><path d="M6 10 V19 M18 10 V19 M10 19 V14 H14 V19"/><path d="M4 19 H20"/>',
    m: '<path d="M12 4.5 C12 8 9.8 8.8 9.8 11.8 a2.2 2.2 0 0 0 4.4 0 c0 -3 -2.2 -3.8 -2.2 -7.3Z"/><path d="M7.5 19.5 V15.5 a4.5 4.5 0 0 1 9 0 v4"/>',
    a: '<path d="M12 4.5 L19 12 L12 19.5 L5 12 Z"/>',
    s: '<path d="M12 4.5 L14 9.8 L19.5 10.2 L15.3 13.7 L16.6 19 L12 16 L7.4 19 L8.7 13.7 L4.5 10.2 L10 9.8 Z"/>',
    z: '<rect x="6.5" y="11" width="11" height="8" rx="1.6"/><path d="M8.8 11 V8.7 a3.2 3.2 0 0 1 6.4 0 V11"/><circle cx="12" cy="15" r="0.9" fill="F" stroke="none"/>',
    x: '<path d="M6 18.5 L18 6.5 M18 18.5 L6 6.5"/><circle cx="12" cy="11" r="5.2"/>',
    c: '<path d="M12 4.5 L20 19 H4 Z"/><path d="M12 10.2 V14.5"/><circle cx="12" cy="16.7" r="0.7" fill="F" stroke="none"/>',
    h: '<circle cx="12" cy="12" r="7.5"/><path d="M10.1 10.2 a2 2 0 1 1 3 1.8 c-0.8 0.5 -1.1 0.9 -1.1 1.7"/><circle cx="12" cy="16.3" r="0.7" fill="F" stroke="none"/>',
    e: '<path d="M4 9.5 L12 5.5 L20 9.5 L12 13.5 Z"/><path d="M7.5 11.3 V15.3 C7.5 16.6 9.5 17.8 12 17.8 C14.5 17.8 16.5 16.6 16.5 15.3 V11.3"/><path d="M20 9.5 V14.5"/>',
    o: '<path d="M4 5.5 H20 V15 H4 Z"/><path d="M9 19 H15 M12 15 V19"/>'
  };
  GLYPH.k = GLYPH.c; /* Knanaya keep the same triangle symbol on the map */
  var ICON_CACHE = {};
  function pinSVG(col, ic, w, glyph) {
    var h = Math.round(w * 1.31), fg = lum(col) > 0.55 ? "#1b2117" : "#ffffff";
    var g = glyph ? '<g transform="translate(7.6 6.6) scale(.7)" fill="none" stroke="' + fg + '" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">' + GLYPH[ic].replace(/fill="F"/g, 'fill="' + fg + '"') + "</g>" : "";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 42" width="' + w + '" height="' + h + '"><path d="M16 40.5C16 40.5 29.4 26.6 29.4 15.4A13.4 13.4 0 0 0 2.6 15.4C2.6 26.6 16 40.5 16 40.5Z" fill="' + col + '" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>' + g + "</svg>";
  }
  /* Pin width follows what the place IS (its type), never its status: a closed or schismatic-occupied chapel is still chapel-sized.
     Cathedral > Church > Chapel > Other institution > Sunday school = Prayer group > Wayside shrine.
     The status symbol (closed, occupied, unfixed location...) stays on the pin and simply scales down with it. */
  var PIN_W = { C: 30, F: 25, L: 21, X: 19.6, N: 18.2, G: 18.2, H: 17 };
  var OWN_ICON = { a: 1, s: 1, b: 1, m: 1, e: 1 }; /* types whose symbol is the type itself (monastery, palace, seminary...) keep full size */
  function pinWidth(e) { return PIN_W[e.t] || (OWN_ICON[e.icon] ? 30 : 25); }
  function iconFor(e) {
    var w = pinWidth(e), glyph = e.icon !== "p" || w >= 21;
    var key = e.col + "|" + e.icon + "|" + w;
    if (!ICON_CACHE[key]) {
      var h = Math.round(w * 1.31);
      ICON_CACHE[key] = L.divIcon({ className: "mm-pin", html: pinSVG(e.col, e.icon === "p" ? "p" : e.icon, w, glyph), iconSize: [w, h], iconAnchor: [w / 2, h - 1], popupAnchor: [0, -h + 6] });
    }
    return ICON_CACHE[key];
  }


  /* ---------- canvas pins (used when the map runs unclustered) ---------- */
  var PIN_BMP = {};
  function pinBitmap(e) {
    var w = pinWidth(e), h = Math.round(w * 1.31), glyph = e.icon !== "p" || w >= 21, key = e.col + "|" + e.icon + "|" + w;
    if (PIN_BMP[key]) return PIN_BMP[key];
    var o = { c: null, w: w, h: h, pad: 4 };
    PIN_BMP[key] = o;
    var img = new Image(), sc = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    img.onload = function () {
      var c = document.createElement("canvas"), x = c.getContext("2d");
      c.width = Math.ceil((w + 8) * sc); c.height = Math.ceil((h + 8) * sc);
      x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 3 * sc; x.shadowOffsetY = 1.5 * sc;
      x.drawImage(img, 4 * sc, 4 * sc, w * sc, h * sc);
      o.c = c;
      if (pinRedraw) pinRedraw();
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(pinSVG(e.col, e.icon, w, glyph));
    return o;
  }
  var PinCanvas, PinMarker, pinRedraw = null;
  function makePinClasses() {
    if (PinCanvas) return;
    PinCanvas = L.Canvas.extend({
    _updateCircle: function (layer) {
      if (!this._drawing || layer._empty()) return;
      var pb = layer.options.pin, p = layer._point;
      if (pb && pb.c) this._ctx.drawImage(pb.c, p.x - pb.w / 2 - pb.pad, p.y - (pb.h - 1) - pb.pad, pb.w + 2 * pb.pad, pb.h + 2 * pb.pad);
    }
    });
    PinMarker = L.CircleMarker.extend({
      _containsPoint: function (p) {
        var q = this._point, pb = this.options.pin, hw = pb.w / 2 + 2;
        return p.x >= q.x - hw && p.x <= q.x + hw && p.y >= q.y - pb.h - 2 && p.y <= q.y + 3;
      }
    });
  }

  /* ---------- styles ---------- */
  var CSS = '.mm{position:absolute;inset:0;z-index:0;background:#d9dfd2;font-family:inherit}.dark .mm{background:#111827}' +
    '.mm .leaflet-control-zoom{border:0;box-shadow:0 6px 18px -6px rgba(16,20,13,.5);border-radius:12px;overflow:hidden}.mm .leaflet-control-zoom a{width:34px;height:34px;line-height:34px;background:rgba(247,245,238,.92);color:#2b3326;border:0;backdrop-filter:blur(10px)}.mm .leaflet-control-zoom a:hover{background:#fff}' +
    '.dark .mm .leaflet-control-zoom a{background:rgba(31,41,55,.92);color:#f7f5ee}.dark .mm .leaflet-control-zoom a:hover{background:#374151}' +
    '.mm .leaflet-control-attribution{background:rgba(255,255,255,.65);font-size:9.5px;padding:0 6px;border-radius:8px 0 0 0}.dark .mm .leaflet-control-attribution{background:rgba(17,24,39,.7);color:#cbd5e1}.dark .mm .leaflet-control-attribution a{color:#a5bd92}' +
    '.mm-pin{background:none;border:0}.mm-pin svg{display:block;filter:drop-shadow(0 2px 2.5px rgba(0,0,0,.5));transition:transform .15s}.mm-pin:hover svg{transform:translateY(-2px) scale(1.12)}' +
    '.mm-cl{display:flex;align-items:center;justify-content:center;border-radius:50%;background:#4a5d3d;color:#fff;font:600 13px Inter,system-ui,sans-serif;border:2.5px solid rgba(255,255,255,.92);box-shadow:0 4px 12px rgba(0,0,0,.4),0 0 0 6px rgba(74,93,61,.28)}.dark .mm-cl{background:#6b8259}' +
    '.mm-hl{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:#ba9450;color:#10140d;font:700 14px Inter,system-ui,sans-serif;border:3px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.5)}' +
    '.mm-you{width:18px;height:18px;border-radius:50%;background:#2563eb;border:3px solid #fff;box-shadow:0 0 0 8px rgba(37,99,235,.28)}' +
    '.mm-linked{cursor:pointer;transition:color .15s}.mm-linked:hover,.mm-linked:focus-visible{color:#4a5d3d}.dark .mm-linked:hover,.dark .mm-linked:focus-visible{color:#a5bd92}.mm-linked:focus-visible{outline:2px solid #ba9450;outline-offset:2px}' +
    '.mm-linked::after{content:"";display:inline-block;width:.8em;height:.8em;margin-left:.4em;vertical-align:-.06em;background:currentColor;opacity:0;transition:opacity .15s;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath fill-rule=%27evenodd%27 d=%27M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 7.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath fill-rule=%27evenodd%27 d=%27M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 7.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z%27/%3E%3C/svg%3E") center/contain no-repeat}.mm-linked:hover::after,.mm-linked:focus-visible::after{opacity:.75}' +
    '.mm-ctl{position:absolute;top:12px;right:12px;z-index:800;display:flex;gap:8px;align-items:flex-start;pointer-events:none}.mm-ctl>*{pointer-events:auto}' +
    '@media(max-width:560px){.mm-ctl{left:52px;right:8px;flex-wrap:wrap;justify-content:flex-end;gap:6px}.mm-seg button,.mm-btn{padding:6px 9px;font-size:11px}.mm-btn{padding:7px 10px}}' +
    'html[lang=ml] .mm-seg button,html[lang=ml] .mm-btn{font-size:12.5px;font-weight:600;padding:6px 9px;letter-spacing:0;line-height:1.35;font-family:MMNum,Arima,serif}' +
    '.mm .mm-inv{filter:invert(1) hue-rotate(180deg) brightness(.82) contrast(.92)}.mm .mm-tl{filter:url(#mmf-light)}.mm .mm-td{filter:url(#mmf-dark)}' +
    '.mm-lbl{position:relative;white-space:nowrap;transform:translate(-50%,-50%);font-family:Arima,serif;font-weight:500;font-size:12px;line-height:1.15;letter-spacing:0;pointer-events:none;color:var(--lc);text-shadow:-1px 0 var(--lh),1px 0 var(--lh),0 -1px var(--lh),0 1px var(--lh),-1px -1px var(--lh),1px 1px var(--lh),-1px 1px var(--lh),1px -1px var(--lh),0 0 4px var(--lh)}' +
    '.mm[data-mode=light]{--lc:#37412f;--lh:rgba(255,255,255,.92)}.mm[data-mode=dark]{--lc:#d9dee5;--lh:rgba(17,24,39,.92)}.mm[data-mode=sat]{--lc:#fff;--lh:rgba(0,0,0,.78)}' +
    '.mm-lbl.mm-kc{font-size:13.5px;font-weight:600;opacity:.8}.mm-lbl.mm-ks{font-size:12.5px;font-weight:500;opacity:.85}.mm-lbl.mm-kt{font-weight:600}.mm-lbl.mm-kv{font-size:11px;font-weight:400;opacity:.9}' +
    '.mm-lbl.mm-kt,.mm-lbl.mm-kp,.mm-lbl.mm-kv{transform:translate(-50%,5px)}.mm-lbl.mm-kt::before,.mm-lbl.mm-kp::before,.mm-lbl.mm-kv::before{content:"";position:absolute;left:50%;top:-8px;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:var(--lc);box-shadow:0 0 0 1px var(--lh)}' +
    '.mm-seg{display:flex;padding:3px;border-radius:999px;background:rgba(247,245,238,.9);backdrop-filter:blur(12px);box-shadow:0 6px 18px -6px rgba(16,20,13,.5);border:1px solid rgba(255,255,255,.6)}' +
    '.mm-seg button,.mm-btn{font:600 12px Inter,system-ui,sans-serif;color:#3a4333;background:transparent;border:0;border-radius:999px;padding:7px 12px;cursor:pointer;white-space:nowrap;transition:background .2s,color .2s}' +
    '.mm-seg button[aria-pressed=true]{background:#4a5d3d;color:#fff}.mm-seg button:not([aria-pressed=true]):hover{background:rgba(74,93,61,.12)}' +
    '.mm-btn{background:rgba(247,245,238,.9);backdrop-filter:blur(12px);box-shadow:0 6px 18px -6px rgba(16,20,13,.5);border:1px solid rgba(255,255,255,.6);padding:9px 14px}.mm-btn:hover{background:#fff}' +
    '.dark .mm-seg,.dark .mm-btn{background:rgba(31,41,55,.9);border-color:rgba(247,245,238,.12);color:#e5e7eb}.dark .mm-seg button,.dark .mm-btn{color:#e5e7eb}.dark .mm-seg button[aria-pressed=true]{background:#6b8259;color:#fff}.dark .mm-btn:hover{background:#374151}' +
    '.mm-panel{position:absolute;top:58px;right:12px;z-index:800;width:268px;max-height:calc(100% - 150px);overflow:auto;padding:12px 12px 10px;border-radius:16px;background:rgba(250,248,242,.96);backdrop-filter:blur(16px);box-shadow:0 18px 44px -14px rgba(16,20,13,.6);border:1px solid rgba(255,255,255,.7);font:13px/1.35 Inter,system-ui,sans-serif;color:#2b3326}' +
    '.dark .mm-panel{background:rgba(31,41,55,.96);color:#e5e7eb;border-color:rgba(247,245,238,.12)}.mm-panel[hidden]{display:none}' +
    '.mm-panel h4{margin:10px 0 6px;font:700 10.5px Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8a7a5c}.mm-panel h4:first-child{margin-top:2px}html[lang=ml] .mm-panel h4{letter-spacing:normal}' +
    '.mm-row{display:flex;align-items:center;gap:8px;padding:4px 2px;cursor:pointer;border-radius:8px}.mm-row:hover{background:rgba(74,93,61,.1)}.mm-row input{accent-color:#4a5d3d;margin:0}.mm-row i{width:11px;height:11px;border-radius:50%;flex:none;border:1px solid rgba(0,0,0,.2)}.mm-row svg{flex:none}.mm-row span{flex:1;min-width:0}' +
    '.mm-acts{display:flex;gap:6px;margin:2px 0 4px}.mm-acts button{font:600 11px Inter,system-ui,sans-serif;color:#4a5d3d;background:rgba(74,93,61,.1);border:0;border-radius:999px;padding:5px 10px;cursor:pointer}.dark .mm-acts button{color:#a5bd92;background:rgba(165,189,146,.14)}' +
    '.mm-popup .leaflet-popup-content-wrapper{border-radius:16px;padding:0;background:#fffdf8;color:#2b3326;box-shadow:0 18px 44px -12px rgba(16,20,13,.65)}.mm-popup .leaflet-popup-content{margin:0;width:min(320px,calc(100vw - 96px))!important;font:13.5px/1.55 Inter,system-ui,sans-serif}.mm-popup .leaflet-popup-tip{background:#fffdf8}' +
    '.dark .mm-popup .leaflet-popup-content-wrapper,.dark .mm-popup .leaflet-popup-tip{background:#1f2937;color:#e5e7eb}.mm-popup a.leaflet-popup-close-button{top:8px;right:8px;color:#8a8f84}' +
    '.mm-ph{display:flex;gap:10px;align-items:flex-start;padding:16px 36px 8px 16px}.mm-dot{width:12px;height:12px;border-radius:50%;margin-top:6px;flex:none;border:1.5px solid rgba(0,0,0,.18)}.mm-ph h3{margin:0;font:400 19px/1.25 Marcellus,Georgia,serif;color:#10140d}.dark .mm-ph h3{color:#f7f5ee}' +
    '.mm .mm-sub{margin:2px 0 0!important;font:italic 13px/1.4 Marcellus,Georgia,serif;color:#8a7a5c}.mm .mm-ph h3{margin:0!important}.mm .mm-note,.mm .mm-flag{max-width:none}.mm-body .mm-flag{display:inline-block;margin:6px 0 0!important;text-align:left}.mm-flag{margin:0 16px 6px;padding:5px 10px;border-radius:8px;background:rgba(186,148,80,.16);color:#7a5c1c;font:600 11.5px Inter,system-ui,sans-serif}.dark .mm-flag{color:#e6c987}' +
    '.mm-body{padding:2px 16px 4px;max-height:230px;overflow:auto;overscroll-behavior:contain;color:#3b4435}.dark .mm-body{color:#cbd5e1}.mm-body img{display:block;width:100%;height:auto;border-radius:10px;margin:8px 0}.mm .mm-body a{color:#4a5d3d;text-decoration:underline}.dark .mm .mm-body a{color:#a5bd92}' +
    '.mm-none{font-style:italic;opacity:.65}.mm-note{font-size:11.5px;opacity:.6;font-style:italic;margin:6px 0 0}' +
    '.mm-pf{display:flex;flex-wrap:wrap;gap:8px;padding:10px 16px 14px}.mm .mm-pf a,.mm .mm-pf button{font:600 12px Inter,system-ui,sans-serif;text-decoration:none;color:#fff;background:#4a5d3d;border:0;border-radius:999px;padding:7px 14px;cursor:pointer}.mm .mm-pf a.o{background:transparent;color:#4a5d3d;border:1px solid #4a5d3d}.dark .mm .mm-pf a.o{color:#a5bd92;border-color:#a5bd92;background:transparent}.dark .mm .mm-pf a:not(.o),.dark .mm .mm-pf button{background:#6b8259;color:#fff}' +
    '.mm-nl{margin:0;padding:6px 8px 12px;list-style:none;max-width:300px}.mm-nl li{display:flex;gap:10px;align-items:baseline;padding:8px;border-radius:10px;cursor:pointer}.mm-nl li:hover{background:rgba(74,93,61,.1)}.mm-nl b{flex:none;width:20px;height:20px;border-radius:50%;background:#ba9450;color:#10140d;font:700 11px/20px Inter,sans-serif;text-align:center}.mm-nl span{flex:1;min-width:0}.mm-nl em{display:block;font:italic 12px Marcellus,Georgia,serif;opacity:.65}.mm-nl small{flex:none;font:12px Inter,sans-serif;opacity:.7}' +
    'html[lang=ml] .mm-popup,html[lang=ml] .mm-panel,html[lang=ml] .mm-ctl{font-family:MMNum,Arima,serif}html[lang=ml] .mm-ph h3,html[lang=ml] .mm-sub{font-family:MMNum,Arima,serif}html[lang=ml] .mm-popup *,html[lang=ml] .mm-panel *,html[lang=ml] .mm-ctl *{font-family:MMNum,Inter,Arima,serif;letter-spacing:normal}html[lang=ml] .mm-ph h3,html[lang=ml] .mm-sub,html[lang=ml] .mm-nl em{font-family:MMNum,Marcellus,Arima,serif}' +
    '.mm-brk{display:none}.mm-ctl.mm-two{flex-wrap:wrap;justify-content:flex-end}.mm-ctl.mm-two .mm-brk{display:block;flex:0 0 100%;width:100%;height:0}' +
    '.mm .mm-body p{margin:0 0 8px}' +
    '.mm-trail-row{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;margin:4px 0 0;padding:8px 11px;border:0;border-radius:11px;background:rgba(74,93,61,.09);color:inherit;font:600 12.5px/1.3 Inter,system-ui,sans-serif;text-align:left;cursor:pointer;transition:background .15s}' +
    '.mm-trail-row:hover{background:rgba(74,93,61,.18)}.mm-trail-row small{flex:none;font:500 11px Inter,system-ui,sans-serif;opacity:.6}.mm-trail-row.is-on{background:#4a5d3d;color:#fff}.mm-trail-row.is-on small{opacity:.85}' +
    '.dark .mm-trail-row{background:rgba(165,189,146,.12)}.dark .mm-trail-row:hover{background:rgba(165,189,146,.22)}.dark .mm-trail-row.is-on{background:#6b8259}' +
    '.mm-sac{background:none;border:0}.mm-sac b{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.5);color:#fff;cursor:pointer}.mm-sac-tomb b{background:#ba9450}.mm-sac-martyr b{background:#8a2b2b}' +
    '.mm-tn{background:none;border:0}.mm-tn b{display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;background:#10140d;color:#f4e3b8;border:2px solid #ba9450;font:700 12px Inter,system-ui,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.55)}' +
    '.mm-trail{position:absolute;z-index:810;left:12px;bottom:12px;width:min(372px,calc(100% - 24px));max-height:52%;display:flex;flex-direction:column;border-radius:18px;background:rgba(250,248,242,.97);backdrop-filter:blur(16px);box-shadow:0 18px 44px -14px rgba(16,20,13,.65);border:1px solid rgba(255,255,255,.7);font:13px/1.4 Inter,system-ui,sans-serif;color:#2b3326;overflow:hidden}' +
    '.dark .mm-trail{background:rgba(31,41,55,.97);color:#e5e7eb;border-color:rgba(247,245,238,.12)}.mm-trail[hidden]{display:none}' +
    '.mm-trail-h{display:flex;align-items:flex-start;gap:6px;padding:12px 10px 8px 14px}.mm-trail-h h3{flex:1;margin:0;font:400 18px/1.25 Marcellus,Georgia,serif}' +
    '.mm-trail-h button{flex:none;width:30px;height:30px;border:0;border-radius:50%;background:rgba(74,93,61,.12);color:inherit;cursor:pointer;font-size:17px;line-height:1}' +
    '.mm-trail-b{overflow:auto;padding:0 14px 6px;overscroll-behavior:contain}.mm-trail.is-min .mm-trail-b,.mm-trail.is-min .mm-trail-f{display:none}' +
    '.mm-trail-p{margin:0 0 8px;opacity:.78;font-size:12.5px}' +
    '.mm-ts{display:flex;gap:10px;align-items:flex-start;padding:6px 4px;border-radius:10px;cursor:pointer}.mm-ts:hover,.mm-ts:focus-visible{background:rgba(74,93,61,.1);outline:0}' +
    '.mm-ts i{flex:none;width:22px;height:22px;border-radius:50%;background:#10140d;color:#f4e3b8;border:1.5px solid #ba9450;font:700 11px/19px Inter,sans-serif;text-align:center;font-style:normal}' +
    '.mm-ts span{flex:1;min-width:0;font-weight:600}.mm-ts em{display:block;font:italic 12px Marcellus,Georgia,serif;opacity:.7;font-weight:400}' +
    '.mm-leg{margin:0 0 0 14px;padding:0 0 0 18px;border-left:2px dotted rgba(186,148,80,.75);font:600 11.5px Inter,sans-serif;color:#7c6a4a;min-height:18px}.dark .mm-leg{color:#d4b06a}' +
    '.mm-trail-t{margin:8px 0 2px;font:600 12.5px Inter,sans-serif}.mm-trail-n{margin:4px 0 0;font-size:11.5px;opacity:.6;font-style:italic}' +
    '.mm-trail-f{display:flex;flex-wrap:wrap;gap:8px;padding:8px 14px 14px}' +
    '.mm-trail-f a,.mm-trail-f button{font:600 12px Inter,system-ui,sans-serif;text-decoration:none;border-radius:999px;padding:8px 14px;cursor:pointer;border:1px solid #4a5d3d;color:#4a5d3d;background:transparent}.mm-trail-f a.p{background:#4a5d3d;color:#fff}' +
    '.dark .mm-trail-f a,.dark .mm-trail-f button{border-color:#a5bd92;color:#a5bd92}.dark .mm-trail-f a.p{background:#6b8259;color:#fff;border-color:#6b8259}' +
    'html[lang=ml] .mm-trail *,html[lang=ml] .mm-trail-row{font-family:MMNum,Inter,Arima,serif;letter-spacing:normal}' +
    'html[lang=ml] body .mm-tn b:not(.x1):not(.x2):not(.x3),html[lang=ml] body .mm-ts i:not(.x1):not(.x2):not(.x3){font-family:Inter,system-ui,sans-serif!important;letter-spacing:normal}' +
    '#mapWrap .mm-trail .mm-trail-p{font-size:12.5px;line-height:1.45}#mapWrap .mm-trail .mm-trail-t{font-size:12.5px;line-height:1.4}#mapWrap .mm-trail .mm-trail-n{font-size:11.5px;line-height:1.4}' +
    '#mapWrap .mm-popup .mm-body p{font-size:13.5px;line-height:1.5}#mapWrap .mm-popup .mm-body p.mm-note{font-size:11.5px}#mapWrap .mm-popup .mm-body p.mm-none{font-size:12px}' +
    '.mm-acc{border-top:1px solid rgba(124,106,74,.22)}.mm-acc:first-child{border-top:0}.mm-acc summary{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 2px;cursor:pointer;list-style:none;font:700 10.5px Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8a7a5c;user-select:none}.mm-acc summary::-webkit-details-marker{display:none}.mm-acc summary small{margin-left:auto;font:500 11px Inter,system-ui,sans-serif;letter-spacing:0;text-transform:none;opacity:.75}.mm-acc summary::after{content:"";flex:none;width:7px;height:7px;border-right:1.6px solid currentColor;border-bottom:1.6px solid currentColor;transform:rotate(45deg) translate(-2px,-2px);transition:transform .18s}.mm-acc[open] summary::after{transform:rotate(225deg) translate(-2px,-2px)}html[lang=ml] .mm-acc summary{letter-spacing:normal}.mm-acc-b{padding:0 0 8px}.mm-acc-b .mm-acts{margin:0 0 4px}.mm-panel h5{margin:10px 0 2px;font:600 11px Inter,system-ui,sans-serif;color:#7c6a4a}.mm-panel h5:first-child{margin-top:2px}.dark .mm-panel h5{color:#d4b06a}html[lang=ml] .mm-panel h5{letter-spacing:normal}.mm-story{margin:4px 0 10px;padding:9px 11px;border-radius:11px;background:rgba(186,148,80,.12)}.mm-story h4{margin:0 0 3px;font:400 14px/1.3 Marcellus,Georgia,serif;color:#7c6a4a}.dark .mm-story h4{color:#d4b06a}.mm-story p{margin:0;font-size:12.5px;line-height:1.5}.mm-occ{display:inline-block;margin-top:3px;padding:2px 8px;border-radius:999px;background:rgba(138,43,43,.12);color:#8a2b2b;font:600 10.5px Inter,sans-serif}.dark .mm-occ{background:rgba(230,150,150,.16);color:#f0b4b4}.mm-trail-f a.p{white-space:normal}.mm-panel{max-height:calc(100% - 120px)}@media(max-width:560px){.mm-trail{left:8px;bottom:8px;width:calc(100% - 16px);max-height:46%}}' +
    '@media(max-width:640px){.mm-ctl{top:8px;right:8px;gap:6px}.mm-seg button{padding:6px 9px;font-size:11.5px}.mm-btn{padding:8px 11px;font-size:11.5px}.mm-panel{top:50px;right:8px;width:min(268px,calc(100% - 16px))}.mm-body{max-height:170px}}';

  /* ---------- sanitise a My Maps description ---------- */
  function cleanDesc(html) {
    var tpl = document.createElement("template"); tpl.innerHTML = html || "";
    var out = document.createElement("div");
    (function walk(src, dst) {
      Array.prototype.forEach.call(src.childNodes, function (n) {
        if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); return; }
        if (n.nodeType !== 1) return;
        var tag = n.tagName.toLowerCase();
        if (tag === "br") dst.appendChild(document.createElement("br"));
        else if (tag === "img") {
          var s = n.getAttribute("src") || "";
          if (/^https:\/\//i.test(s)) { var im = document.createElement("img"); im.src = s; im.loading = "lazy"; im.alt = ""; im.referrerPolicy = "no-referrer"; im.onerror = function () { im.remove(); }; dst.appendChild(im); }
        } else if (tag === "a") {
          var h = n.getAttribute("href") || "";
          if (/^https?:\/\//i.test(h)) { var a = document.createElement("a"); a.href = h; a.target = "_blank"; a.rel = "noopener"; walk(n, a); dst.appendChild(a); } else walk(n, dst);
        } else if (/^(b|strong|i|em|u)$/.test(tag)) { var e = document.createElement(tag); walk(n, e); dst.appendChild(e); }
        else walk(n, dst);
      });
    })(tpl.content, out);
    return out.innerHTML.replace(/^(\s|<br>)+|(\s|<br>)+$/g, "");
  }

  /* satellite / light / dark are symbols: the sun and moon are the header's own theme icons */
  var MM_ICON = { sat: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><g transform="rotate(-45 12 12)" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><rect x="9" y="9.6" width="6" height="4.8" rx="1.1"/><rect x="1.8" y="8.4" width="5.2" height="7.2" rx=".6"/><rect x="17" y="8.4" width="5.2" height="7.2" rx=".6"/><path d="M7 12h2M15 12h2M4.4 8.4v7.2M19.6 8.4v7.2"/></g></svg>', light: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.5"/><path d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>', dark: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' };

  /* ---------- the map ---------- */
  function init(cfg) {
    var root = typeof cfg.el === "string" ? document.querySelector(cfg.el) : cfg.el;
    if (!root) return Promise.resolve(null);
    var style = document.createElement("style"); style.textContent = CSS + "html[lang=ml] .mm-ctl{align-items:center!important}html[lang=ml] .mm-ctl>.mm-seg,html[lang=ml] .mm-ctl>.mm-btn{height:38px!important;box-sizing:border-box!important;margin:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}html[lang=ml] .mm-ctl>.mm-seg{padding:3px!important}html[lang=ml] .mm-ctl .mm-seg button{height:100%!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;padding:0 11px!important;margin:0!important;font-family:MMNum,Arima,serif!important;font-size:12.5px!important;font-weight:600!important;line-height:1!important;letter-spacing:0!important}html[lang=ml] .mm-ctl>.mm-btn{padding:0 15px!important;font-family:MMNum,Arima,serif!important;font-size:12.5px!important;font-weight:600!important;line-height:1!important;letter-spacing:0!important}html[lang=ml] .mm-ctl>.mm-search-toggle{width:38px!important;padding:0!important;border-radius:50%!important}@media(max-width:640px){html[lang=ml] .mm-ctl{gap:4px!important}html[lang=ml] .mm-ctl>.mm-seg,html[lang=ml] .mm-ctl>.mm-btn{height:34px!important}html[lang=ml] .mm-ctl>.mm-seg{padding:2px!important}html[lang=ml] .mm-ctl .mm-seg button{padding:0 8px!important;font-size:11.5px!important}html[lang=ml] .mm-ctl>.mm-btn{padding:0 10px!important;font-size:11.5px!important}html[lang=ml] .mm-ctl>.mm-search-toggle{width:34px!important;padding:0!important}}html[lang] .mm-ctl{align-items:center!important}html[lang] .mm-ctl>.mm-seg,html[lang] .mm-ctl>.mm-btn{height:38px!important;box-sizing:border-box!important;margin:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important}html[lang] .mm-ctl>.mm-seg{padding:2px!important;gap:2px!important}html[lang] .mm-ctl .mm-seg button{width:32px!important;height:32px!important;padding:0!important;margin:0!important;border-radius:50%!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;line-height:0!important}html[lang] .mm-ctl .mm-seg button svg{width:17px;height:17px;display:block;pointer-events:none}html[lang] .mm-ctl>.mm-btn{padding:0 15px!important}html[lang] .mm-ctl>.mm-search-toggle{width:38px!important;padding:0!important;border-radius:50%!important}@media(max-width:640px){html[lang] .mm-ctl>.mm-seg,html[lang] .mm-ctl>.mm-btn{height:34px!important}html[lang] .mm-ctl .mm-seg button{width:28px!important;height:28px!important}html[lang] .mm-ctl .mm-seg button svg{width:15px;height:15px}html[lang] .mm-ctl>.mm-btn{padding:0 11px!important}html[lang] .mm-ctl>.mm-search-toggle{width:34px!important;padding:0!important}}"; document.head.appendChild(style);
    var loader = cfg.loader ? document.querySelector(cfg.loader) : null;
    function hideLoader() { if (!loader) return; loader.style.opacity = "0"; setTimeout(function () { loader.style.display = "none"; }, 700); }
    var req = [fetch(cfg.data).then(function (r) { return r.json(); }), cfg.extra ? fetch(cfg.extra).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }) : Promise.resolve({})];
    return Promise.all([ensureLib(cfg), Promise.all(req)]).then(function (res) { return start(root, cfg, res[1][0], res[1][1], hideLoader); })
      .catch(function () { hideLoader(); root.innerHTML = '<p style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;opacity:.7">' + esc(t("loading")) + "</p>"; });
  }

  function start(root, cfg, data, extra, hideLoader) {
    var LBL = cfg.labels || {};
    function dioName(slug) { var l = LBL[slug] || (DIO[slug] && [DIO[slug][2], DIO[slug][3]]); return l ? two(l) : ""; }
    var entries = [], ONLY = null, DIOCESE = cfg.diocese ? slugOf(cfg.diocese) : "";
    if (cfg.only) { ONLY = {}; cfg.only.forEach(function (o) { var n = typeof o === "string" ? o : o.n; (ONLY[n] = ONLY[n] || []).push(typeof o === "string" ? "" : (o.s || "")); }); }
    data.forEach(function (p) {
      if (DIOCESE && slugOf(p.d) !== DIOCESE) return;
      if (ONLY) { var w = ONLY[p.n]; if (!w || (w.indexOf("") < 0 && w.indexOf(slugOf(p.d)) < 0)) return; }
      var x = extra[p.n] || [], slug = slugOf(p.d), dd = DIO[slug];
      var icon = x[0] || (p.status === "caution" || p.status === "semi" ? "c" : p.status === "death" ? "x" : "p");
      entries.push({ i: entries.length, n: p.n, ml: x[1] || "", t: x[2] || "", icon: icon, slug: slug, col: dd ? dd[1] : "#4a5d3d", ds: p.ds || "", lat: p.lat, lon: p.lon, status: p.status || "",
        shr: x[2] === "H" && icon === "p", k: norm(p.n), kml: x[1] || "" });
    });

    root.classList.add("mm");
    var map = L.map(root, { zoomControl: false, minZoom: 2, maxZoom: 19, worldCopyJump: true, zoomSnap: 0.5, attributionControl: false, preferCanvas: false });
    if (cfg.zoomControl !== false) L.control.zoom({ position: "topleft" }).addTo(map);
    map.createPane("mmLabels").style.zIndex = 250; map.getPane("mmLabels").style.pointerEvents = "none";

    /* base layers */
    var ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/";
    var BASES = {
      sat: function () { return [L.tileLayer(ESRI + "World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" }),
        L.tileLayer(ESRI + "Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, pane: "mmLabels" })]; },
      light: function () { return hybrid(false); },
      dark: function () { return hybrid(true); }
    };
    /* Light / Dark: Esri Terrain (the soft layered-blue ocean, no text of its own) for the overview. Past its detail limit, sharp Esri imagery fades in but is recoloured by an SVG filter (water -> ocean
       colour, land -> near-white / near-black with a faint texture) so the colours match the Terrain map. The last layer in each list is the English place-name layer, which Malayalam mode drops. */
    function hybrid(dk) {
      var terr = L.tileLayer(ESRI + "World_Terrain_Base/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, maxNativeZoom: 8, className: dk ? "mm-inv" : "", attribution: "Terrain © Esri, USGS, NOAA" });
      /* iPhone / iPad / Safari ignore the SVG recolour filter on map tiles, which left raw satellite imagery showing when zoomed in.
         There the zoomed-in layer is Esri's plain Light / Dark Gray map instead, which needs no filter. */
      var ua = navigator.userAgent || "", noSvgFilter = window.MM_FORCE_GRAY === true || /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) || /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(ua);
      var deep = noSvgFilter
        ? L.tileLayer(ESRI + "Canvas/World_" + (dk ? "Dark" : "Light") + "_Gray_Base/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, maxNativeZoom: 16, opacity: 0, attribution: "Basemap © Esri" })
        : L.tileLayer(ESRI + "World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, maxNativeZoom: 18, className: dk ? "mm-td" : "mm-tl", opacity: 0, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" });
      deep._mmDeep = true;
      var ref = L.tileLayer(ESRI + "Canvas/World_" + (dk ? "Dark" : "Light") + "_Gray_Reference/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, maxNativeZoom: 16, pane: "mmLabels" });
      return [terr, deep, ref];
    }
    function fadeDeep() { var o = Math.max(0, Math.min(1, (map.getZoom() - 8.5) / 1)); layers.forEach(function (l) { if (l._mmDeep) l.setOpacity(o); }); }
    /* Recolours satellite tiles to match the Terrain base: pixels that are bluer than they are red are water (flat ocean colour),
       everything else is land (a faint grayscale texture on near-white in Light, near-black in Dark). */
    if (!document.getElementById("mm-filters")) {
      var fx = document.createElement("div"); fx.id = "mm-filters"; fx.setAttribute("aria-hidden", "true"); fx.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
      function mf(id, land, ocean) {
        return '<filter id="' + id + '" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">' +
          '<feColorMatrix in="SourceGraphic" type="matrix" values="' + land + '" result="land"/>' +
          '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -14 0 14 0 -0.45" result="mask"/>' +
          '<feFlood flood-color="' + ocean + '" result="oc"/><feComposite in="oc" in2="mask" operator="in" result="water"/>' +
          '<feMerge><feMergeNode in="land"/><feMergeNode in="water"/></feMerge></filter>';
      }
      fx.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>' +
        mf("mmf-light", "0.164 0.323 0.063 0 0.74 0.164 0.323 0.063 0 0.74 0.164 0.323 0.063 0 0.74 0 0 0 1 0", "#cfe2f3") +
        mf("mmf-dark", "0.06 0.118 0.023 0 0.1 0.06 0.118 0.023 0 0.1 0.06 0.118 0.023 0 0.1 0 0 0 1 0", "#14202c") + "</defs></svg>";
      document.body.appendChild(fx);
    }
    var isDarkSite = function () { return document.documentElement.classList.contains("dark"); };
    var mode = isDarkSite() ? "dark" : "light", layers = [];
    /* Malayalam place labels: in Malayalam the English Esri reference labels are dropped and these are drawn instead */
    var lblGroup = L.layerGroup(), lblData = null, lblLoading = false, lblT = null;
    var LFONT = { c: "600 13.5px", s: "500 12.5px", t: "600 12px", p: "500 12px", v: "400 11px" }, LFAM = ' Arima, serif', lblCtx = document.createElement("canvas").getContext("2d"), lblW = {};
    function textW(txt, ty) { var k = ty + txt, w = lblW[k]; if (w == null) { lblCtx.font = (LFONT[ty] || LFONT.p) + LFAM; w = lblW[k] = lblCtx.measureText(txt).width; } return w; }
    function drawLabels() {
      lblGroup.clearLayers();
      if (!ISML()) { if (map.hasLayer(lblGroup)) map.removeLayer(lblGroup); return; }
      if (!lblData) {
        if (!lblLoading) { lblLoading = true; fetch("map-labels.json?v=4").then(function (r) { return r.json(); }).then(function (d) { lblData = d; drawLabels(); }).catch(function () { lblData = []; }); }
        return;
      }
      if (!map.hasLayer(lblGroup)) lblGroup.addTo(map);
      /* Labels come from map-labels.json, already ordered by importance (country, state, city, town, village).
         The first label to claim a spot wins; anything that would overlap an earlier one is skipped, so
         zooming in reveals smaller places and the map never turns into a pile of text. */
      var z = map.getZoom(), bd = map.getBounds().pad(0.15), boxes = [], shown = 0, pinCells = {}, PC = 48;
      /* Pins currently on the map (whatever the layer filters leave visible, so pins added or removed later are picked up automatically).
         A place name is only drawn where it has clear space: if it would sit on a pin, it waits until the visitor zooms in far enough to clear it. */
      try {
        var sz = map.getSize();
        entries.forEach(function (e) {
          if (!visible(e)) return;
          var q = map.latLngToContainerPoint([e.lat, e.lon]);
          if (q.x < -60 || q.y < -80 || q.x > sz.x + 60 || q.y > sz.y + 80) return;
          var pw = pinWidth(e), pb = [q.x - pw / 2 - 3, q.y - Math.round(pw * 1.31) - 3, q.x + pw / 2 + 3, q.y + 3], cx, cy;
          for (cx = Math.floor(pb[0] / PC); cx <= Math.floor(pb[2] / PC); cx++) for (cy = Math.floor(pb[1] / PC); cy <= Math.floor(pb[3] / PC); cy++) { var ck = cx + "," + cy; (pinCells[ck] = pinCells[ck] || []).push(pb); }
        });
      } catch (err) { pinCells = {}; }
      function pinHit(x1, y1, x2, y2) {
        for (var cx = Math.floor(x1 / PC); cx <= Math.floor(x2 / PC); cx++) for (var cy = Math.floor(y1 / PC); cy <= Math.floor(y2 / PC); cy++) {
          var l = pinCells[cx + "," + cy]; if (!l) continue;
          for (var k = 0; k < l.length; k++) { var q = l[k]; if (x1 < q[2] && x2 > q[0] && y1 < q[3] && y2 > q[1]) return true; }
        }
        return false;
      }
      for (var i = 0; i < lblData.length && shown < 260; i++) {
        var d = lblData[i], ty = d[5];
        if (d[4] > z || !bd.contains([d[0], d[1]])) continue;
        if ((ty === "c" && z > 6.5) || (ty === "s" && z > 9)) continue;
        var p = map.latLngToContainerPoint([d[0], d[1]]), w = textW(d[3], ty), below = ty !== "c" && ty !== "s",
          x1 = p.x - w / 2 - 6, x2 = p.x + w / 2 + 6, y1 = below ? p.y - 8 : p.y - 10, y2 = below ? p.y + 22 : p.y + 10, hit = false;
        for (var k = 0; k < boxes.length; k++) { var q = boxes[k]; if (x1 < q[2] && x2 > q[0] && y1 < q[3] && y2 > q[1]) { hit = true; break; } }
        if (hit) continue;
        if (ty !== "c" && ty !== "s" && pinHit(p.x - w / 2 - 3, below ? p.y - 6 : p.y - 9, p.x + w / 2 + 3, below ? p.y + 21 : p.y + 9)) continue;
        boxes.push([x1, y1, x2, y2]); shown++;
        L.marker([d[0], d[1]], { pane: "mmLabels", interactive: false, keyboard: false, icon: L.divIcon({ className: "mm-lbl mm-k" + ty, html: esc(d[3]), iconSize: [0, 0] }) }).addTo(lblGroup);
      }
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { lblW = {}; drawLabels(); });
    map.on("zoom zoomend", fadeDeep);
    map.on("moveend zoomend", function () { clearTimeout(lblT); lblT = setTimeout(drawLabels, 90); });
    new MutationObserver(function () { setMode(mode); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    function setMode(m, persist) {
      layers.forEach(function (l) { map.removeLayer(l); });
      layers = BASES[m](); if (ISML()) layers = layers.slice(0, layers.length - 1); layers.forEach(function (l) { l.addTo(map); }); fadeDeep();
      root.setAttribute("data-mode", m); drawLabels();
      mode = m; segBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-s") === m ? "true" : "false"); });
    }

    /* cluster + markers */
    var canvasPins = cfg.cluster === false && !cfg.domPins, cg, pinRenderer = null, PIN_PAD = 4;
    if (canvasPins) {
      /* No clustering: every place is its own pin, but all pins are painted on ONE canvas instead of
         thousands of separate page elements, which keeps the map fast. Pins are drawn from north to
         south, so a pin further south always sits on top of the pins to its north, and a click lands
         on the topmost pin. */
      map.createPane("mmPins").style.zIndex = 590;
      makePinClasses();
      pinRenderer = new PinCanvas({ pane: "mmPins", padding: 0.35 });
      var redrawT = null;
      pinRedraw = function () { clearTimeout(redrawT); redrawT = setTimeout(function () { if (pinRenderer && pinRenderer._map) pinRenderer._update(); }, 60); };
      var pinLayer = L.layerGroup().addTo(map);
      cg = {
        clearLayers: function () { pinLayer.clearLayers(); },
        addLayers: function (ms) {
          ms.slice().sort(function (p, q) { return q.getLatLng().lat - p.getLatLng().lat; }).forEach(function (m) { pinLayer.addLayer(m); });
        },
        zoomToShowLayer: function (m, cb) { cb && cb(); }
      };
    } else if (cfg.cluster === false) {
      /* Few pins (e.g. the 1906 map): plain page markers, no clustering. Leaflet stacks them by screen position, so southern pins sit above northern ones, and they stay sharp while zooming. */
      var domLayer = L.layerGroup().addTo(map);
      cg = {
        clearLayers: function () { domLayer.clearLayers(); },
        addLayers: function (ms) { ms.slice().sort(function (p, q) { return q.getLatLng().lat - p.getLatLng().lat; }).forEach(function (m) { domLayer.addLayer(m); }); },
        zoomToShowLayer: function (m, cb) { cb && cb(); }
      };
    } else {
      cg = L.markerClusterGroup({ chunkedLoading: true, showCoverageOnHover: false, maxClusterRadius: 40, spiderfyOnMaxZoom: true, disableClusteringAtZoom: 16,
        iconCreateFunction: function (c) { var n = c.getChildCount(), s = n < 20 ? 36 : n < 150 ? 44 : 54; return L.divIcon({ html: '<div class="mm-cl" style="width:' + s + "px;height:" + s + 'px">' + n + "</div>", className: "", iconSize: [s, s] }); } });
      map.addLayer(cg);
    }
    var openEntry = null;
    function typeLabel(e) { return e.icon === "a" ? two(STATUS.a) : (TYPE[e.t] ? two(TYPE[e.t]) : ""); }
    function entryName(e) { return ISML() && e.ml ? e.ml : e.n; }
    function popupHTML(e) {
      var dd = DIO[e.slug], dn = dioName(e.slug);
      var sub = [typeLabel(e), dn].filter(Boolean).join(" · ");
      var fk = e.g === "k" ? "k" : e.icon, flag = (fk === "x" || fk === "c" || fk === "k" || fk === "h" || fk === "z") ? '<div class="mm-flag">' + esc(two(STATUS[fk])) + "</div>" : "";
      var d = cleanDesc(e.ds), hasText = d.replace(/<[^>]+>/g, "").trim().length > 0;
      var body = d ? d : '<span class="mm-none">' + esc(t("nodesc")) + "</span>";
      var note = ISML() && hasText && !/[\u0d00-\u0d7f]/.test(d) ? '<p class="mm-note">' + esc(t("endesc")) + "</p>" : "";
      var acts = (e.icon === "z" ? "" : '<a href="https://www.google.com/maps/dir/?api=1&destination=' + e.lat + "," + e.lon + '" target="_blank" rel="noopener">' + esc(t("directions")) + "</a>") +
        (dd && dd[4] && cfg.dioceseLinks !== false ? '<a class="o" href="' + esc(dd[0]) + '">' + esc(t("dpage")) + "</a>" : "");
      return '<div class="mm-ph"><span class="mm-dot" style="background:' + e.col + '"></span><div><h3>' + esc(entryName(e)) + '</h3><p class="mm-sub">' + esc(sub) + "</p></div></div>" + flag +
        '<div class="mm-body">' + body + note + '</div><div class="mm-pf">' + acts + "</div>";
    }
    entries.forEach(function (e) {
      if (canvasPins) {
        var pb = pinBitmap(e);
        e.m = new PinMarker([e.lat, e.lon], { renderer: pinRenderer, pane: "mmPins", radius: pb.h + 2, stroke: false, fill: false, interactive: true, bubblingMouseEvents: false, pin: pb });
        e.m.bindTooltip(function () { return entryName(e); }, { direction: "top", offset: [0, -pb.h], opacity: 0.95 });
      } else e.m = L.marker([e.lat, e.lon], { icon: iconFor(e), title: e.n, riseOnHover: true });
      e.m.bindPopup(function () { return popupHTML(e); }, { maxWidth: 340, minWidth: 230, className: "mm-popup", autoPanPaddingTopLeft: [20, 70], autoPanPaddingBottomRight: [20, 120], offset: canvasPins ? [0, -(e.m.options.pin.h - 6)] : [0, 7] });
      if (canvasPins) { e.m.off("click", e.m._openPopup, e.m); e.m.on("click", function () { e.m.openPopup(e.m.getLatLng()); }); }
      e.m.on("popupopen", function () { openEntry = e; }); e.m.on("popupclose", function () { if (openEntry === e) openEntry = null; });
    });

    /* filters */
    var onDio = {}, onIcon = {}, shrinesOn = true, trailFocus = false;
    var SAC = cfg.sacred ? { data: null, on: { tombs: false, martyrs: false }, layers: {}, tok: 0, stopMarkers: [], legs: null, road: false } : null;
    /* Closed and schismatic-occupied places are not held by the Church, so they start switched off.
       They appear only when ticked under Layers, or when a search or "nearest parish" result jumps to one.
       e.g groups them by status too, so a place marked occupied but drawn with another symbol is covered as well.
       Knanaya places (semi-autonomous, not schismatic) form their own group "k", also off at first; e.fi is the symbol
       checkbox that governs a pin, so a Knanaya triangle follows "k" rather than the schismatic-occupied "c". */
    entries.forEach(function (e) {
      var occ = e.icon === "c" || e.status === "caution" || e.status === "semi", kn = e.slug === "knanaya" || e.status === "semi";
      e.g = (e.icon === "x" || e.status === "death") ? "x" : (occ && kn) ? "k" : occ ? "c" : "";
      e.fi = (kn && e.icon === "c") ? "k" : e.icon;
    });
    var usedDio = {}, usedIcon = {}; entries.forEach(function (e) { usedDio[e.slug] = (usedDio[e.slug] || 0) + 1; usedIcon[e.fi] = (usedIcon[e.fi] || 0) + 1; if (e.g === "k") usedIcon.k = usedIcon.k || 1; });
    Object.keys(usedDio).forEach(function (k) { onDio[k] = true; }); Object.keys(usedIcon).forEach(function (k) { onIcon[k] = true; });
    onIcon.c = false; onIcon.x = false; onIcon.k = false;
    if (DIOCESE === "knanaya") onIcon.k = true;
    var applyT = null;
    function applyFilters() { clearTimeout(applyT); applyT = setTimeout(function () { cg.clearLayers(); cg.addLayers(entries.filter(visible).map(function (e) { return e.m; })); clearTimeout(lblT); lblT = setTimeout(drawLabels, 60); }, 30); }
    function visible(e) { return onDio[e.slug] !== false && onIcon[e.fi] !== false && (!e.g || onIcon[e.g] !== false) && (shrinesOn || !e.shr) && !trailFocus; }
    cg.addLayers(entries.filter(visible).map(function (e) { return e.m; }));

    /* controls */
    var ctl = document.createElement("div"); ctl.className = "mm-ctl";
    ctl.innerHTML = '<div class="mm-seg" role="group" aria-label="Map style">' + ["sat", "light", "dark"].map(function (k) { return '<button type="button" data-s="' + k + '"></button>'; }).join("") + '</div><button type="button" class="mm-btn" aria-expanded="false"></button>';
    root.appendChild(ctl);
    var segBtns = Array.prototype.slice.call(ctl.querySelectorAll(".mm-seg button")), layersBtn = ctl.querySelector(".mm-btn");
    segBtns.forEach(function (b) { b.addEventListener("click", function () { setMode(b.getAttribute("data-s"), true); }); });
    var panel = document.createElement("div"); panel.className = "mm-panel"; panel.hidden = true; root.appendChild(panel);
    ["mousedown", "dblclick", "wheel", "touchstart"].forEach(function (ev) { L.DomEvent.on(panel, ev, L.DomEvent.stopPropagation); L.DomEvent.on(ctl, ev, L.DomEvent.stopPropagation); });
    layersBtn.addEventListener("click", function () { panel.hidden = !panel.hidden; layersBtn.setAttribute("aria-expanded", String(!panel.hidden)); if (!panel.hidden && typeof setMeta === "function") setMeta(""); });
    function glyphSVG(ic) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#6b7a5c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + GLYPH[ic].replace(/fill="F"/g, 'fill="#6b7a5c"') + "</svg>"; }
    var ACC = { trails: false, sacred: false, dio: !SAC, sym: !SAC };
    function accHTML(id, title, count, body) {
      return '<details class="mm-acc" data-acc="' + id + '"' + (ACC[id] ? " open" : "") + '><summary><span>' + esc(title) + "</span>" + (count ? "<small>" + esc(count) + "</small>" : "") + '</summary><div class="mm-acc-b">' + body + "</div></details>";
    }
    function accCount(sel, total) { var n = panel.querySelectorAll(sel + ":checked").length; return n + " / " + total; }
    function accCounts() {
      var a = panel.querySelector('[data-acc="dio"] small'), b = panel.querySelector('[data-acc="sym"] small');
      if (a) a.textContent = accCount("[data-d]", panel.querySelectorAll("[data-d]").length);
      if (b) b.textContent = accCount("[data-i],[data-shr]", panel.querySelectorAll("[data-i],[data-shr]").length);
    }
    function renderPanel() {
      var h = "", dioN = 0, dioOn = 0, symN = 0, symOn = 0;
      if (!DIOCESE) {
        var b = '<div class="mm-acts"><button type="button" data-a="all">' + esc(t("all")) + '</button><button type="button" data-a="none">' + esc(t("none")) + "</button></div>";
        T.dio.forEach(function (d) { if (!usedDio[d[0]]) return; dioN++; if (onDio[d[0]] !== false) dioOn++; b += '<label class="mm-row"><input type="checkbox" data-d="' + d[0] + '"' + (onDio[d[0]] !== false ? " checked" : "") + '><i style="background:' + d[1] + '"></i><span>' + esc(dioName(d[0])) + "</span></label>"; });
        h += accHTML("dio", t("dioceses"), dioOn + " / " + dioN, b);
      }
      if (cfg.symbols !== false) {
        var c = "";
        ["p", "b", "m", "a", "s", "z", "e", "o", "h", "c", "k", "x"].forEach(function (k) { if (!usedIcon[k]) return; symN++; if (onIcon[k] !== false) symOn++; c += '<label class="mm-row"><input type="checkbox" data-i="' + k + '"' + (onIcon[k] !== false ? " checked" : "") + ">" + glyphSVG(k) + "<span>" + esc(two(T.leg[k])) + "</span></label>"; });
        if (entries.some(function (e) { return e.shr; })) { symN++; if (shrinesOn) symOn++; c += '<label class="mm-row"><input type="checkbox" data-shr="1"' + (shrinesOn ? " checked" : "") + '><svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="4" fill="#6b7a5c"/></svg><span>' + esc(t("shrines")) + "</span></label>"; }
        h += accHTML("sym", t("symbols"), symOn + " / " + symN, c);
      }
      if (SAC) h = sacredPanelHTML() + h;
      panel.innerHTML = h;
    }
    panel.addEventListener("toggle", function (ev) {
      var d = ev.target; if (!d || !d.getAttribute || !d.getAttribute("data-acc")) return;
      ACC[d.getAttribute("data-acc")] = d.open;
      if (SAC && d.open) Array.prototype.forEach.call(panel.querySelectorAll("details.mm-acc"), function (o) { if (o !== d && o.open) o.open = false; });
    }, true);
    panel.addEventListener("change", function (ev) {
      var i = ev.target; if (i.hasAttribute("data-d")) { onDio[i.getAttribute("data-d")] = i.checked;
        if (i.getAttribute("data-d") === "knanaya" && usedIcon.k) { onIcon.k = i.checked; var kb = panel.querySelector('[data-i="k"]'); if (kb) kb.checked = i.checked; } } else if (i.hasAttribute("data-i")) onIcon[i.getAttribute("data-i")] = i.checked; else if (i.hasAttribute("data-shr")) shrinesOn = i.checked; else if (i.hasAttribute("data-sac")) { sacToggle(i.getAttribute("data-sac"), i.checked); return; }
      accCounts(); applyFilters();
    });
    panel.addEventListener("click", function (ev) {
      var a = ev.target.getAttribute && ev.target.getAttribute("data-a"); if (!a) return;
      Object.keys(onDio).forEach(function (k) { onDio[k] = a === "all"; }); Array.prototype.forEach.call(panel.querySelectorAll("[data-d]"), function (c) { c.checked = a === "all"; }); accCounts(); applyFilters();
    });
    function renderUI() {
      segBtns.forEach(function (b) { var k = b.getAttribute("data-s"), lb = t(k); b.innerHTML = MM_ICON[k]; b.setAttribute("aria-label", lb); b.title = lb; }); layersBtn.textContent = t("layers"); renderPanel(); if (SAC) sacCard();
      if (openEntry && openEntry.m.isPopupOpen()) openEntry.m.setPopupContent(popupHTML(openEntry));
      if (nearBtn) nearBtn.textContent = t("near");
    }

    /* views */
    var all = L.latLngBounds(entries.map(function (e) { return [e.lat, e.lon]; }));
    /* Diocese maps open on the diocese's main cluster: a Kerala diocese with a few Gulf churches should not open zoomed out to Arabia.
       Pins far from the median (more than max(150 km, 4 x the median distance)) are left out of the opening view only; zoom out to see them. */
    function mainBounds() {
      var pts = entries.filter(visible); if (!pts.length) pts = entries;
      if (pts.length > 3) {
        var med = function (a) { a = a.slice().sort(function (x, y) { return x - y; }); return a[Math.floor(a.length / 2)]; };
        var mla = med(pts.map(function (e) { return e.lat; })), mlo = med(pts.map(function (e) { return e.lon; }));
        var ds = pts.map(function (e) { return dist(mla, mlo, e.lat, e.lon); }), lim = Math.max(150, 4 * med(ds));
        var near = pts.filter(function (e, i) { return ds[i] <= lim; });
        if (near.length >= Math.max(3, pts.length * 0.5)) pts = near;
      }
      return L.latLngBounds(pts.map(function (e) { return [e.lat, e.lon]; }));
    }
    function fitAll() { var o = { animate: true }; if (DIOCESE) o.maxZoom = 14; map.fitBounds((DIOCESE ? mainBounds() : all).pad(0.06), o); }
    /* opening view: if the page gives a "home" area (India and the Gulf on the index map) use it, else fit every pin */
    function homeView(animate) {
      var H = cfg.home; if (!H) { fitAll(); return; }
      var w = root.clientWidth || 1000, h = root.clientHeight || 500, b = (w / h >= 1.4 && H.wide) ? H.wide : (H.tall || H.wide);
      map.fitBounds(b, { animate: animate !== false });
    }
    function reveal(e, zoom, cb) {
      map.closePopup();
      var go = function () { e.m.openPopup(); cb && cb(); };
      if (!visible(e)) { onDio[e.slug] = true; onIcon[e.fi] = true; if (e.g) onIcon[e.g] = true; if (e.shr) shrinesOn = true; renderPanel(); cg.clearLayers(); cg.addLayers(entries.filter(visible).map(function (x) { return x.m; })); }
      map.flyTo([e.lat, e.lon], Math.max(map.getZoom(), zoom || 15), { duration: 1.1 });
      map.once("moveend", function () { cg.zoomToShowLayer(e.m, go); });
    }
    function focusEntry(e) { var w = document.getElementById("map") || root; var r = w.getBoundingClientRect(); if (r.top < -60 || r.top > innerHeight * 0.6) w.scrollIntoView({ behavior: "smooth", block: "start" }); reveal(e, 16); }

    /* nearest parishes */
    var hl = L.layerGroup().addTo(map), youMarker = null;
    function dist(a, b, c, d) { var p = Math.PI / 180, x = (c - a) * p, y = (d - b) * p, q = Math.sin(x / 2) * Math.sin(x / 2) + Math.cos(a * p) * Math.cos(c * p) * Math.sin(y / 2) * Math.sin(y / 2); return 12742 * Math.atan2(Math.sqrt(q), Math.sqrt(1 - q)); }
    function highlight(list, origin) {
      hl.clearLayers(); if (youMarker) { map.removeLayer(youMarker); youMarker = null; }
      var pts = [];
      list.forEach(function (e, i) { L.marker([e.lat, e.lon], { icon: L.divIcon({ className: "", html: '<div class="mm-hl">' + (i + 1) + "</div>", iconSize: [30, 30], iconAnchor: [15, 15] }), zIndexOffset: 2000 }).on("click", function () { reveal(e, 16); }).addTo(hl); pts.push([e.lat, e.lon]); });
      if (origin) { youMarker = L.marker(origin, { icon: L.divIcon({ className: "", html: '<div class="mm-you"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), zIndexOffset: 1500, interactive: false }).addTo(map); pts.push(origin); }
      if (pts.length) map.flyToBounds(L.latLngBounds(pts).pad(0.25), { maxZoom: 15, duration: 1.1 });
    }
    function showYou(lat, lon) {
      hl.clearLayers(); if (youMarker) { map.removeLayer(youMarker); youMarker = null; } map.closePopup();
      youMarker = L.marker([lat, lon], { icon: L.divIcon({ className: "", html: '<div class="mm-you"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), zIndexOffset: 1500, interactive: false }).addTo(map);
      map.flyTo([lat, lon], 13, { duration: 1.1 });
    }
    function nearestTo(lat, lon, label) {
      var list = entries.filter(function (e) { return !e.status && /^[psau]$/.test(e.icon) && "HGXSTNPVM".indexOf(e.t || "-") < 0; })
        .map(function (e) { return { e: e, d: dist(lat, lon, e.lat, e.lon) }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 5);
      highlight(list.map(function (x) { return x.e; }), [lat, lon]);
      var html = '<ul class="mm-nl">' + list.map(function (x, i) { return '<li data-k="' + x.e.i + '"><b>' + (i + 1) + "</b><span>" + esc(entryName(x.e)) + "<em>" + esc(dioName(x.e.slug)) + "</em></span><small>" + x.d.toFixed(1) + " km</small></li>"; }).join("") + "</ul>";
      var pop = L.popup({ className: "mm-popup", maxWidth: 320, autoPanPadding: [20, 70] }).setLatLng([lat, lon]).setContent('<div class="mm-ph"><div><h3>' + esc(t("nearTitle")) + '</h3><p class="mm-sub">' + esc(label || "") + "</p></div></div>" + html);
      setTimeout(function () { pop.openOn(map); }, 1200);
      pop.on("add", function () { Array.prototype.forEach.call(document.querySelectorAll(".mm-nl li"), function (li) { li.addEventListener("click", function () { reveal(entries[+li.getAttribute("data-k")], 16); }); }); });
    }

    /* search + near me */
    var form = cfg.search !== false && document.getElementById("mapSearchForm"), input = document.getElementById("mapSearchInput"), btn = document.getElementById("mapSearchBtn"), meta = document.getElementById("mapSearchMeta"), nearBtn = null;
    function setMeta(msg, buttons) {
      if (!meta) return; meta.textContent = msg;
      /* only one thing open at a time: a message (found / not found / locating...) closes the Layers panel */
      if (msg && panel && !panel.hidden) { panel.hidden = true; layersBtn.setAttribute("aria-expanded", "false"); }
      (buttons || []).forEach(function (b) { var x = document.createElement("button"); x.type = "button"; x.className = "mapsearch__reset"; x.textContent = b[0]; x.addEventListener("click", b[1]); meta.appendChild(x); });
    }
    function resetView() { hl.clearLayers(); if (youMarker) { map.removeLayer(youMarker); youMarker = null; } map.closePopup(); homeView(); setMeta(""); }
    var matches = [], mi = 0;
    function showMatch() {
      var e = matches[mi]; reveal(e, 16);
      var b = [[t("reset"), resetView]]; if (matches.length > 1) b.unshift([t("next") + " →", function () { mi = (mi + 1) % matches.length; showMatch(); }]);
      setMeta(t("showing") + ": " + entryName(e) + (matches.length > 1 ? "  (" + (mi + 1) + " " + t("of") + " " + matches.length + ")" : ""), b);
    }
    function localSearch(q) {
      var n = norm(q), raw = q.trim(); if (n.length < 2) return [];
      var hits = entries.filter(function (e) { return e.k.indexOf(n) > -1 || (e.kml && e.kml.indexOf(raw) > -1); });
      hits.sort(function (a, b) { var as = a.k.indexOf(n) === 0 ? 0 : (" " + a.k).indexOf(" " + n) > -1 ? 1 : 2, bs = b.k.indexOf(n) === 0 ? 0 : (" " + b.k).indexOf(" " + n) > -1 ? 1 : 2; return as - bs || a.k.length - b.k.length; });
      return hits;
    }
    if (form) {
      form.addEventListener("submit", function (ev) {
        ev.preventDefault(); var q = input.value.trim(); if (!q) return;
        matches = localSearch(q); mi = 0;
        if (matches.length && matches.length <= 8) { showMatch(); return; }
        btn.disabled = true; setMeta(t("finding") + " “" + q + "”…");
        fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=" + (ISML() ? "ml,en" : "en") + "&q=" + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (r) {
          if (!r || !r.length) { if (matches.length) { showMatch(); return; } setMeta(t("nf")); return; }
          var p = r[0], bb = (p.boundingbox || []).map(parseFloat), lat = parseFloat(p.lat), lon = parseFloat(p.lon);
          hl.clearLayers(); map.closePopup();
          if (bb.length === 4) map.flyToBounds([[bb[0], bb[2]], [bb[1], bb[3]]], { maxZoom: 14, duration: 1.2 }); else map.flyTo([lat, lon], 12, { duration: 1.2 });
          setMeta(t("showing") + ": " + p.display_name.split(",").slice(0, 2).join(",").trim(), [[t("nearhere"), function () { nearestTo(lat, lon, p.display_name.split(",")[0]); }], [t("reset"), resetView]]);
          var m = document.getElementById("map"); if (m && m.getBoundingClientRect().top < -60) m.scrollIntoView({ behavior: "smooth", block: "start" });
        }).catch(function () { setMeta(t("err")); }).then(function () { btn.disabled = false; });
      });
    }
    /* search lives behind a round magnifier button with the other map buttons */
    if (form) {
      var stg = document.createElement("button"); stg.type = "button"; stg.className = "mm-btn mm-search-toggle";
      stg.setAttribute("aria-expanded", "false"); stg.setAttribute("aria-controls", "mapSearchForm");
      stg.setAttribute("aria-label", ISML() ? "ഭൂപടത്തിൽ തിരയുക" : "Search the map"); stg.title = ISML() ? "തിരയുക" : "Search";
      stg.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>';
      ctl.appendChild(stg);
      form.classList.add("has-toggle");
      var placeSearch = function () { try { var op = form.offsetParent || form.parentNode, a = ctl.getBoundingClientRect(), b = op.getBoundingClientRect(); form.style.top = Math.round(a.bottom - b.top + 8) + "px"; } catch (e) {} };
      window.addEventListener("resize", placeSearch); if (window.MutationObserver) new MutationObserver(function () { setTimeout(placeSearch, 60); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      var setSearch = function (open) {
        placeSearch(); form.classList.toggle("is-open", open); stg.setAttribute("aria-expanded", String(open));
        if (open) { panel.hidden = true; layersBtn.setAttribute("aria-expanded", "false"); setTimeout(function () { input.focus(); }, 60); } else input.blur();
      };
      stg.addEventListener("click", function () { setSearch(!form.classList.contains("is-open")); });
      layersBtn.addEventListener("click", function () { if (!panel.hidden) setSearch(false); });
      input.addEventListener("keydown", function (ev) { if (ev.key === "Escape") setSearch(false); });
      form.addEventListener("submit", function () { if (input.value.trim()) setTimeout(function () { setSearch(false); }, 0); });
      document.addEventListener("mousedown", function (ev) { if (form.classList.contains("is-open") && !form.contains(ev.target) && !stg.contains(ev.target) && !input.value.trim()) setSearch(false); });
    }
    /* full-screen: a round button with the other map buttons expands the map to fill the whole screen, in place (no page change) */
    (function () {
      var wrap = root.closest ? (root.closest("#mapWrap") || root.parentNode) : root.parentNode;
      if (!wrap || wrap.__mmFull) return; wrap.__mmFull = true;
      var fs = document.createElement("style");
      fs.textContent = "#mapWrap.mm-full{position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;max-width:none!important;height:100vh!important;height:100dvh!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;z-index:100000!important}" +
        "#mapWrap.mm-full #malankaraMap{height:100%!important}" +
        "#mapWrap.mm-full .mm-ctl{top:calc(12px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px))}" +
        "#mapWrap.mm-full .mapsearch{margin-top:0}" +
        "html.mm-noscroll,html.mm-noscroll body{overflow:hidden!important}" +
        ".mm-full-toggle .mm-ico-out{display:none}#mapWrap.mm-full .mm-full-toggle .mm-ico-in{display:none}#mapWrap.mm-full .mm-full-toggle .mm-ico-out{display:block}";
      document.head.appendChild(fs);
      var fb = document.createElement("button"); fb.type = "button"; fb.className = "mm-btn mm-search-toggle mm-full-toggle";
      var svgA = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
      fb.innerHTML = svgA + ' class="mm-ico-in"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"></path></svg>' + svgA + ' class="mm-ico-out"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"></path></svg>';
      var label = function () { var on = wrap.classList.contains("mm-full"); var txt = ISML() ? (on ? "പൂർണ്ണ സ്ക്രീൻ അടയ്ക്കുക" : "പൂർണ്ണ സ്ക്രീൻ") : (on ? "Exit full screen" : "Full screen"); fb.setAttribute("aria-label", txt); fb.title = txt; fb.setAttribute("aria-pressed", String(on)); };
      var settle = function () { try { map.invalidateSize(); } catch (e) {} setTimeout(function () { try { map.invalidateSize(); } catch (e) {} if (form && form.classList.contains("is-open")) { try { var op = form.offsetParent || form.parentNode, a = ctl.getBoundingClientRect(), b = op.getBoundingClientRect(); form.style.top = Math.round(a.bottom - b.top + 8) + "px"; } catch (e) {} } }, 120); };
      var nativeOn = function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); };
      var enter = function () {
        if (wrap.classList.contains("mm-full")) return;
        wrap.classList.add("mm-full"); document.documentElement.classList.add("mm-noscroll");
        try { history.pushState({ mmFull: 1 }, ""); } catch (e) {}
        try { var rq = wrap.requestFullscreen || wrap.webkitRequestFullscreen; if (rq) { var pr = rq.call(wrap); if (pr && pr.catch) pr.catch(function () {}); } } catch (e) {}
        label(); settle();
      };
      var leave = function (fromHistory) {
        if (!wrap.classList.contains("mm-full")) return;
        wrap.classList.remove("mm-full"); document.documentElement.classList.remove("mm-noscroll");
        try { if (nativeOn()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } } catch (e) {}
        if (!fromHistory) { try { if (history.state && history.state.mmFull) history.back(); } catch (e) {} }
        label(); settle();
      };
      fb.addEventListener("click", function () { if (wrap.classList.contains("mm-full")) leave(false); else enter(); });
      document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && wrap.classList.contains("mm-full") && !(form && form.classList.contains("is-open")) && !nativeOn()) leave(false); });
      document.addEventListener("fullscreenchange", function () { if (!nativeOn() && wrap.classList.contains("mm-full")) leave(false); });
      document.addEventListener("webkitfullscreenchange", function () { if (!nativeOn() && wrap.classList.contains("mm-full")) leave(false); });
      window.addEventListener("popstate", function () { if (wrap.classList.contains("mm-full")) leave(true); });
      if (window.MutationObserver) new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      ctl.appendChild(fb); label();
    })();
    /* ================= map buttons: keep the bar tidy on narrow screens =================
       If every button fits on one row, they stay on one row. If not (very small phones), the bar is split into two
       rows of similar width (e.g. style + Near me on top, Layers + search + full screen below), never one lonely button. */
    var ctlBrk = document.createElement("span"); ctlBrk.className = "mm-brk"; ctlBrk.setAttribute("aria-hidden", "true");
    function placeChrome() {
      try {
        var top = ctl.offsetTop + ctl.offsetHeight + 8;
        panel.style.top = top + "px"; panel.style.maxHeight = Math.max(160, root.clientHeight - top - 64) + "px";
        if (form) { var op = form.offsetParent || form.parentNode, a = ctl.getBoundingClientRect(), b = op.getBoundingClientRect(); form.style.top = Math.round(a.bottom - b.top + 8) + "px"; }
      } catch (e) {}
    }
    function layoutCtl() {
      if (!ctl.isConnected) return;
      var narrow = window.innerWidth <= 560, zc = root.querySelector(".leaflet-control-zoom"), zoomShown = zc && getComputedStyle(zc).display !== "none";
      ctl.style.left = narrow && !zoomShown ? "8px" : "";
      ctl.classList.remove("mm-two"); if (ctlBrk.parentNode) ctl.removeChild(ctlBrk);
      var kids = Array.prototype.slice.call(ctl.children).filter(function (c) { return c.offsetWidth > 0; });
      var gap = parseFloat(getComputedStyle(ctl).columnGap) || 6, w = kids.map(function (c) { return c.offsetWidth; });
      var need = w.reduce(function (a, b) { return a + b; }, 0) + gap * Math.max(0, kids.length - 1), over = need > ctl.clientWidth + 1;
      if (over && kids.length > 2) {
        var best = 1, bestMax = 1e9, s, k;
        for (s = 1; s < kids.length; s++) {
          var ra = 0, rb = 0;
          for (k = 0; k < s; k++) ra += w[k] + (k ? gap : 0);
          for (k = s; k < kids.length; k++) rb += w[k] + (k > s ? gap : 0);
          var mx = Math.max(ra, rb); if (mx < bestMax - 0.5) { bestMax = mx; best = s; }
        }
        ctl.insertBefore(ctlBrk, kids[best]); ctl.classList.add("mm-two");
      }
      placeChrome();
    }
    var lcT = 0; function queueLayout() { cancelAnimationFrame(lcT); lcT = requestAnimationFrame(layoutCtl); }
    if (window.ResizeObserver) new ResizeObserver(queueLayout).observe(root);
    window.addEventListener("resize", queueLayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueLayout);
    if (window.MutationObserver) new MutationObserver(function () { setTimeout(queueLayout, 140); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    layersBtn.addEventListener("click", function () { setTimeout(placeChrome, 0); });
    setTimeout(queueLayout, 0); setTimeout(queueLayout, 600);

    /* ================= sacred sites, diocese areas and pilgrim trails ================= */
    var SAC_ICO = {
      tomb: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M7.5 10h9"/></svg>',
      martyr: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 2.5c.8 3.2 4.8 5.2 4.8 9.7A4.8 4.8 0 0 1 12 17a4.8 4.8 0 0 1-4.8-4.8c0-2.1 1-3.5 2.2-4.5.1 1.4.8 2.3 1.7 2.6C10.6 7.7 10.9 5 12 2.5z"/></svg>'
    };
    function sacSwatch(k) {
      return '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="' + (k === "tombs" ? "#ba9450" : "#8a2b2b") + '"/>' +
        (k === "tombs" ? '<path d="M12 6.5v11M7.5 10.5h9" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' : '<path transform="translate(4.6 4.4) scale(.62)" fill="#fff" d="M12 2.5c.8 3.2 4.8 5.2 4.8 9.7A4.8 4.8 0 0 1 12 17a4.8 4.8 0 0 1-4.8-4.8c0-2.1 1-3.5 2.2-4.5.1 1.4.8 2.3 1.7 2.6C10.6 7.7 10.9 5 12 2.5z"/>') + "</svg>";
    }
    function sacredPanelHTML() {
      var tr = "", n = SAC.data ? SAC.data.trails.length : 0;
      if (SAC.data) {
        var cats = SAC.data.cats && SAC.data.cats.length ? SAC.data.cats : [{ id: "", en: "", ml: "" }];
        cats.forEach(function (c) {
          var rows = SAC.data.trails.filter(function (x) { return (x.cat || "") === c.id; }); if (!rows.length) return;
          if (c.en) tr += "<h5>" + esc(two([c.en, c.ml])) + "</h5>";
          rows.forEach(function (x) { tr += '<button type="button" class="mm-trail-row' + (SAC.trail && SAC.trail.id === x.id ? " is-on" : "") + '" data-trail="' + esc(x.id) + '"><span>' + esc(two([x.en, x.ml])) + "</span><small>" + x.stops.length + "</small></button>"; });
        });
      }
      var sc = "";
      ["tombs", "martyrs"].forEach(function (k) { sc += '<label class="mm-row"><input type="checkbox" data-sac="' + k + '"' + (SAC.on[k] ? " checked" : "") + ">" + sacSwatch(k) + "<span>" + esc(t(k)) + "</span></label>"; });
      return accHTML("trails", t("trails"), n ? String(n) : "", tr) + accHTML("sacred", t("sacred"), "", sc);
    }
    function fmtKm(k) { return (k < 10 ? k.toFixed(1) : String(Math.round(k))) + " " + t("km"); }
    function sacPopOpts() { return { maxWidth: 340, minWidth: 230, className: "mm-popup", autoPanPaddingTopLeft: [20, 70], autoPanPaddingBottomRight: [20, window.innerWidth <= 560 ? 230 : 120], offset: [0, -8] }; }
    function dirLink(lat, lon) { return '<a class="o" href="https://www.google.com/maps/dir/?api=1&destination=' + lat + "," + lon + '" target="_blank" rel="noopener">' + esc(t("directions")) + "</a>"; }
    function sacPopup(kind, g) {
      var ml = ISML(), nm = function (x) { return ml && x.ml ? x.ml : x.en; };
      var title = g.map(nm).join(ml ? ", " : " & "), body = "", sub;
      if (kind === "tombs") sub = [t("tombLbl"), g[0].pop && !ml ? g[0].pop : ""].filter(Boolean).join(" · "); else sub = t("martyrParish");
      g.forEach(function (x) {
        if (kind === "tombs") body += "<p><b>" + esc(two(x.who)) + "</b><br>" + esc(t("entombed")) + ": " + esc(ml && x.atml ? x.atml : x.at) + (x.approx ? ' <span class="mm-none">(' + esc(t("approxLoc")) + ")</span>" : "") + (x.note ? '<br><span class="mm-none">' + esc(ml && x.noteml ? x.noteml : x.note) + "</span>" : "") + (x.occ ? '<br><span class="mm-flag">' + esc(t("occ")) + "</span>" : "") + "</p>";
        else body += "<p><b>" + esc(nm(x)) + "</b><br>" + esc(ml ? x.whenml : x.when) + "</p>";
      });
      if (kind === "martyrs") body += '<p class="mm-note">' + esc(ml && g[0].atml ? g[0].atml : g[0].at) + "</p>";
      return '<div class="mm-ph"><span class="mm-dot" style="background:' + (kind === "tombs" ? "#ba9450" : "#8a2b2b") + '"></span><div><h3>' + esc(title) + '</h3><p class="mm-sub">' + esc(sub) + "</p></div></div>" +
        '<div class="mm-body">' + body + '</div><div class="mm-pf">' + (g[0].href ? '<a href="' + esc(g[0].href) + '">' + esc(t("readStory")) + "</a>" : "") + dirLink(g[0].lat, g[0].lon) + "</div>";
    }
    function sacMarkers(kind) {
      var lg = L.layerGroup(), groups = {}, order = [];
      (kind === "tombs" ? SAC.data.tombs : SAC.data.martyrs).forEach(function (it) { var k = it.lat + "," + it.lon; if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(it); });
      order.forEach(function (k) {
        var g = groups[k], m = L.marker([g[0].lat, g[0].lon], { icon: L.divIcon({ className: "mm-sac mm-sac-" + (kind === "tombs" ? "tomb" : "martyr"), html: "<b>" + SAC_ICO[kind === "tombs" ? "tomb" : "martyr"] + "</b>", iconSize: [28, 28], iconAnchor: [14, 14] }), title: g.map(function (x) { return x.en; }).join(" & "), riseOnHover: true, zIndexOffset: 400 });
        m.bindPopup(function () { return sacPopup(kind, g); }, sacPopOpts());
        lg.addLayer(m);
      });
      return lg;
    }
    function sacToggle(k, on) {
      SAC.on[k] = on;
      if (on) { if (SAC.trail) { map.closePopup(); sacEndTrail(true); } if (!SAC.layers[k]) SAC.layers[k] = sacMarkers(k); SAC.layers[k].addTo(map); } else if (SAC.layers[k]) map.removeLayer(SAC.layers[k]);
      sacSyncFocus(); var st = panel.scrollTop; renderPanel(); panel.scrollTop = st;
    }

    /* ---- pilgrim trails ---- */
    function gmapsURLs(tr) {
      /* Google Maps directions links take a handful of stops, so a long trail is cut into parts that share their joining stop */
      var s = tr.stops, N = 5, out = [], mode = tr.mode || "driving", a = 0;
      while (a < s.length - 1) {
        var b = Math.min(a + N - 1, s.length - 1), seg = s.slice(a, b + 1), f = seg[0], l = seg[seg.length - 1];
        var mid = seg.slice(1, -1).map(function (x) { return x.lat + "," + x.lon; }).join("|");
        out.push("https://www.google.com/maps/dir/?api=1&origin=" + f.lat + "," + f.lon + "&destination=" + l.lat + "," + l.lon + (mid ? "&waypoints=" + encodeURIComponent(mid) : "") + "&travelmode=" + mode);
        a = b;
      }
      return out;
    }
    function gmapsLabel(urls, i) { return urls.length > 1 ? t("navigate") + " · " + t("part") + " " + (i + 1) + "/" + urls.length : t("navigate"); }
    function sacStopPopup(i) {
      var tr = SAC.trail, s = tr.stops[i], ml = ISML(), story = "";
      var it = null; [].concat(SAC.data.tombs, SAC.data.martyrs).forEach(function (x) { if (x.id === s.tomb || x.id === s.martyr) it = x; });
      if (it) story = '<a href="' + esc(it.href) + '">' + esc(t("readStory")) + "</a>";
      return '<div class="mm-ph"><span class="mm-dot" style="background:#ba9450"></span><div><h3>' + esc(ml && s.ml ? s.ml : s.n) + '</h3><p class="mm-sub">' + esc(t("stop") + " " + (i + 1) + " " + t("of") + " " + tr.stops.length) + "</p></div></div>" +
        '<div class="mm-body">' + (s.sub ? "<p><b>" + esc(ml ? s.subml : s.sub) + "</b></p>" : "") + (s.note ? "<p>" + esc(ml && s.noteml ? s.noteml : s.note) + "</p>" : "") + (s.occ ? '<p class="mm-flag" style="margin:0 0 6px">' + esc(t("occ")) + "</p>" : "") + '</div><div class="mm-pf">' + story + dirLink(s.lat, s.lon) + "</div>";
    }
    function sacCard() {
      var tr = SAC.trail, c = SAC.card; if (!c) return; if (!tr) { c.hidden = true; return; }
      var ml = ISML(), min = c.classList.contains("is-min");
      var h = '<div class="mm-trail-h"><h3>' + esc(ml ? tr.ml : tr.en) + '</h3><button type="button" data-tc="min" aria-label="' + esc(t("collapse")) + '">' + (min ? "+" : "–") + '</button><button type="button" data-tc="close" aria-label="' + esc(t("endTrail")) + '">×</button></div><div class="mm-trail-b">';
      h += '<p class="mm-trail-p">' + esc(ml ? tr.blurbml : tr.blurb) + "</p>";
      (tr.story || []).forEach(function (p) { h += '<div class="mm-story"><h4>' + esc(ml ? p.hml : p.h) + "</h4><p>" + esc(ml ? p.ml : p.en) + "</p></div>"; });
      tr.stops.forEach(function (s, i) {
        h += '<div class="mm-ts" data-stop="' + i + '" tabindex="0" role="button"><i>' + (i + 1) + "</i><span>" + esc(ml && s.ml ? s.ml : s.n) + (s.sub ? "<em>" + esc(ml ? s.subml : s.sub) + "</em>" : "") + (s.occ ? '<b class="mm-occ">' + esc(t("occ")) + "</b>" : "") + "</span></div>";
        if (i < tr.stops.length - 1) h += '<div class="mm-leg">' + (SAC.legs ? "≈ " + fmtKm(SAC.legs[i]) : "…") + "</div>";
      });
      var tot = SAC.legs ? SAC.legs.reduce(function (a, b) { return a + b; }, 0) : null;
      h += '<p class="mm-trail-t">' + esc(t("total")) + (tot != null ? ": ≈ " + fmtKm(tot) : "") + '</p><p class="mm-trail-n">' + esc(SAC.legs ? (SAC.road ? t("byRoad") : t("straight")) : t("routing")) + '</p><p class="mm-trail-n">' + esc(t("pinsHidden")) + "</p></div>";
      var urls = gmapsURLs(tr);
      h += '<div class="mm-trail-f">' + urls.map(function (u, i) { return '<a class="p" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(gmapsLabel(urls, i)) + "</a>"; }).join("") + '<button type="button" data-tc="print">' + esc(t("printRoute")) + "</button></div>";
      c.innerHTML = h; c.hidden = false;
    }
    function sacRoute(tr) {
      var token = ++SAC.tok, coords = tr.stops.map(function (s) { return s.lon + "," + s.lat; }).join(";");
      var ctrl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 9000);
      function fallback() {
        if (token !== SAC.tok) return;
        SAC.legs = tr.stops.slice(1).map(function (s, i) { return dist(tr.stops[i].lat, tr.stops[i].lon, s.lat, s.lon); }); SAC.road = false; sacCard();
      }
      fetch("https://router.project-osrm.org/route/v1/driving/" + coords + "?overview=full&geometries=geojson", ctrl ? { signal: ctrl.signal } : {})
        .then(function (r) { return r.json(); })
        .then(function (j) {
          clearTimeout(to); if (token !== SAC.tok) return;
          var rt = j && j.routes && j.routes[0]; if (!rt || !rt.legs || rt.legs.length !== tr.stops.length - 1) { fallback(); return; }
          SAC.legs = rt.legs.map(function (l) { return l.distance / 1000; }); SAC.road = true;
          var ll = rt.geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
          if (SAC.line) SAC.tg.removeLayer(SAC.line);
          L.polyline(ll, { color: "#fff", weight: 8, opacity: 0.85, lineCap: "round", lineJoin: "round", interactive: false }).addTo(SAC.tg);
          SAC.line = L.polyline(ll, { color: "#ba9450", weight: 4.5, opacity: 1, lineCap: "round", lineJoin: "round", interactive: false }).addTo(SAC.tg);
          SAC.markersLayer && SAC.markersLayer.bringToFront && 0; sacCard();
        }).catch(function () { clearTimeout(to); fallback(); });
    }
    function sacSyncFocus() { trailFocus = !!(SAC && (SAC.trail || SAC.on.tombs || SAC.on.martyrs)); applyFilters(); }
    function sacHidePins(on) {
      ["tombs", "martyrs"].forEach(function (k) { var l = SAC.layers[k]; if (!l) return; if (on) map.removeLayer(l); else if (SAC.on[k]) l.addTo(map); });
      sacSyncFocus();
    }
    function sacEndTrail(silent) {
      SAC.tok++; if (SAC.tg) { map.removeLayer(SAC.tg); SAC.tg = null; }
      SAC.trail = null; SAC.legs = null; SAC.road = false; SAC.line = null; SAC.stopMarkers = []; sacHidePins(false);
      if (SAC.card) { SAC.card.hidden = true; SAC.card.classList.remove("is-min"); }
      if (!silent) { var st = panel.scrollTop; renderPanel(); panel.scrollTop = st; }
    }
    function sacTrail(id) {
      if (!SAC.data) return;
      if (SAC.trail && SAC.trail.id === id) { sacEndTrail(false); return; }
      var tr = SAC.data.trails.filter(function (x) { return x.id === id; })[0]; if (!tr) return;
      sacEndTrail(true); SAC.trail = tr; SAC.legs = null; SAC.road = false;
      panel.hidden = true; layersBtn.setAttribute("aria-expanded", "false"); map.closePopup();
      var g = SAC.tg = L.layerGroup().addTo(map), pts = tr.stops.map(function (s) { return [s.lat, s.lon]; });
      SAC.line = L.polyline(pts, { color: "#ba9450", weight: 3, opacity: 0.9, dashArray: "6 8", interactive: false }).addTo(g);
      SAC.stopMarkers = tr.stops.map(function (s, i) {
        var m = L.marker([s.lat, s.lon], { icon: L.divIcon({ className: "mm-tn", html: "<b>" + (i + 1) + "</b>", iconSize: [26, 26], iconAnchor: [13, 13] }), title: (ISML() && s.ml ? s.ml : s.n), zIndexOffset: 800 });
        m.bindPopup(function () { return sacStopPopup(i); }, sacPopOpts()); g.addLayer(m); return m;
      });
      sacHidePins(true); sacCard();
      var wide = root.clientWidth > 700, ch = SAC.card.offsetHeight || 220;
      try { map.fitBounds(L.latLngBounds(pts).pad(0.18), { paddingTopLeft: [wide ? 400 : 14, 70], paddingBottomRight: [14, wide ? 24 : ch + 14], maxZoom: 16 }); } catch (e) {}
      sacRoute(tr);
    }
    function sacFocusStop(i) {
      var tr = SAC.trail; if (!tr) return; var s = tr.stops[i], m = SAC.stopMarkers[i], wide = root.clientWidth > 700;
      map.once("moveend", function () { m.openPopup(); });
      map.flyTo([s.lat, s.lon], Math.max(map.getZoom(), 14), { duration: 0.8 });
    }
    function sacPrint() {
      var tr = SAC.trail; if (!tr) return; var ml = ISML(), w = window.open("", "_blank"); if (!w) return;
      var pin = function (s) { return "https://www.google.com/maps/search/?api=1&query=" + s.lat + "," + s.lon; };
      var rows = tr.stops.map(function (s, i) {
        return '<tr><td class="n">' + (i + 1) + "</td><td><b>" + esc(ml && s.ml ? s.ml : s.n) + "</b>" + (s.sub ? "<br><i>" + esc(ml ? s.subml : s.sub) + "</i>" : "") + (s.note ? "<br><span>" + esc(ml && s.noteml ? s.noteml : s.note) + "</span>" : "") + (s.occ ? "<br><small>" + esc(t("occ")) + "</small>" : "") +
          '<br><small><a href="' + esc(pin(s)) + '">' + s.lat.toFixed(5) + ", " + s.lon.toFixed(5) + '</a></small></td><td class="d">' + (i && SAC.legs ? "≈ " + fmtKm(SAC.legs[i - 1]) : "") + "</td></tr>";
      }).join("");
      var story = (tr.story || []).map(function (p) { return "<h2>" + esc(ml ? p.hml : p.h) + "</h2><p>" + esc(ml ? p.ml : p.en) + "</p>"; }).join("");
      var tot = SAC.legs ? SAC.legs.reduce(function (a, b) { return a + b; }, 0) : null;
      var urls = gmapsURLs(tr);
      var links = urls.map(function (u, i) { return '<p class="lk"><a href="' + esc(u) + '">' + esc(gmapsLabel(urls, i)) + '</a><br><a class="u" href="' + esc(u) + '">' + esc(u) + "</a></p>"; }).join("");
      var css = 'body{font:15px/1.55 Inter,"Noto Sans Malayalam",Arima,system-ui,sans-serif;color:#10140d;max-width:720px;margin:32px auto;padding:0 20px}' +
        'h1{font:400 30px/1.2 Marcellus,Arima,Georgia,serif;margin:0 0 6px;letter-spacing:.01em}h2{font:400 18px/1.3 Marcellus,Arima,Georgia,serif;margin:22px 0 6px}' +
        '.sub{color:#7c6a4a;font:italic 16px/1.45 Marcellus,Arima,Georgia,serif;margin:0 0 20px}p{margin:0 0 14px}table{width:100%;border-collapse:collapse}' +
        'td{padding:10px 8px;border-top:1px solid #d9d4c4;vertical-align:top}td.n{width:34px;font:700 14px Inter,Arial,sans-serif;color:#ba9450}td.d{width:90px;text-align:right;font:600 13px Inter,Arial,sans-serif;white-space:nowrap}' +
        'td i{font-family:Marcellus,Arima,Georgia,serif}td span{font-size:13.5px;color:#444}small{color:#777;font:12px Inter,Arial,sans-serif}a{color:#4a5d3d}small a{color:#777}' +
        '.lk{margin:14px 0 0;font:600 13px Inter,Arial,sans-serif}.lk a.u{font:400 11px Inter,Arial,sans-serif;color:#777;word-break:break-all}.foot{margin-top:22px;font:12px Inter,Arial,sans-serif;color:#666}@media print{body{margin:0}}';
      w.document.write('<!doctype html><html lang="' + (ml ? "ml" : "en") + '"><head><meta charset="utf-8"><title>' + esc(ml ? tr.ml : tr.en) + ' — Malankara Map</title>' +
        '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Inter:wght@400;600;700&family=Arima:wght@400;600&display=swap"><style>' + css + "</style></head><body><h1>" +
        esc(ml ? tr.ml : tr.en) + '</h1><p class="sub">' + esc(ml ? tr.blurbml : tr.blurb) + "</p>" + story + "<table>" + rows + "</table>" +
        (tot != null ? '<p style="margin-top:14px"><b>' + esc(t("total")) + ": ≈ " + fmtKm(tot) + "</b> — " + esc(SAC.road ? t("byRoad") : t("straight")) + "</p>" : "") +
        links + '<p class="foot"><a href="https://malankaramap.com">malankaramap.com</a></p></body></html>');
      w.document.close(); w.focus(); setTimeout(function () { try { w.print(); } catch (e) {} }, 900);
    }
    function sacInit() {
      var card = SAC.card = document.createElement("div"); card.className = "mm-trail"; card.hidden = true; card.setAttribute("role", "region"); root.appendChild(card);
      ["mousedown", "dblclick", "wheel", "touchstart", "click"].forEach(function (ev) { L.DomEvent.on(card, ev, L.DomEvent.stopPropagation); });
      card.addEventListener("click", function (ev) {
        var b = ev.target.closest && ev.target.closest("[data-tc]"), s = ev.target.closest && ev.target.closest("[data-stop]");
        if (b) { var a = b.getAttribute("data-tc"); if (a === "close") sacEndTrail(false); else if (a === "min") { card.classList.toggle("is-min"); sacCard(); } else if (a === "print") sacPrint(); }
        else if (s) sacFocusStop(+s.getAttribute("data-stop"));
      });
      card.addEventListener("keydown", function (ev) { var s = ev.key === "Enter" && ev.target.getAttribute && ev.target.getAttribute("data-stop"); if (s != null && s !== false) sacFocusStop(+s); });
      panel.addEventListener("click", function (ev) { var b = ev.target.closest && ev.target.closest("[data-trail]"); if (b) sacTrail(b.getAttribute("data-trail")); });
      fetch(cfg.sacred.data || "map-pilgrimage.json").then(function (r) { return r.json(); }).then(function (d) { SAC.data = d; renderPanel(); }).catch(function () {});
    }
    if (SAC) sacInit();
    if (cfg.nearest !== false) {
      var nbtn = document.createElement("button"); nbtn.type = "button"; nbtn.className = "mm-btn"; nearBtn = nbtn; nbtn.textContent = t("near"); ctl.insertBefore(nbtn, layersBtn);
      nbtn.addEventListener("click", function () {
        if (!navigator.geolocation) { setMeta(t("locFail")); return; }
        setMeta(t("loc"));
        navigator.geolocation.getCurrentPosition(function (p) { showYou(p.coords.latitude, p.coords.longitude); setMeta(t("showing") + ": " + t("you"), [[t("reset"), resetView]]); },
          function (er) { setMeta(er && er.code === 1 ? t("locDenied") : t("locFail")); }, { enableHighAccuracy: true, timeout: 10000 });
      });
      /* the "Locate the Nearest Parish" card on the page highlights its five results here too */
      var res = document.getElementById("nearestResults");
      if (res) {
        var byName = {}; entries.forEach(function (e) { if (!e.status) byName[e.k] = byName[e.k] || e; });
        new MutationObserver(function () {
          if (res.classList.contains("hidden")) return;
          var rows = Array.prototype.slice.call(res.children).filter(function (r) { return r.querySelector && r.querySelector(".flex-1"); }), list = [];
          rows.forEach(function (r) {
            var nm = r.querySelector(".flex-1 > span"), e = nm && byName[norm(nm.textContent)];
            if (e) { list.push(e); if (!r.__mm) { r.__mm = 1; r.style.cursor = "pointer"; r.title = ISML() ? "ഭൂപടത്തിൽ കാണുക" : "Show on the map"; r.addEventListener("click", function () { focusEntry(e); }); } }
          });
          if (list.length && res.__sig !== list.map(function (e) { return e.i; }).join()) { res.__sig = list.map(function (e) { return e.i; }).join(); highlight(list, null); }
        }).observe(res, { childList: true });
      }
    }

    /* language + theme */
    new MutationObserver(function () { renderUI(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    var lastDark = isDarkSite();
    new MutationObserver(function () { var d = isDarkSite(); if (d !== lastDark) { lastDark = d; setMode(d ? "dark" : "light", false); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    setMode(mode, false); renderUI(); homeView(false); setMeta("");
    map.once("load", hideLoader); setTimeout(hideLoader, 1200); hideLoader();
    window.addEventListener("resize", function () { map.invalidateSize(); });
    /* link:"selector" - list items on the page (name in data-en or the text) become buttons that fly to their pin.
       Exact name first; otherwise the item's words must all appear in exactly one best-fitting place name
       (e.g. "Mulanthuruthy Srambikkal Malpanate" inside "... Cathedral & Srambikkal Malpanate"). Anything unsure stays a plain item. */
    function linkLists(sel) {
      var lis = Array.prototype.slice.call(document.querySelectorAll(sel)); if (!lis.length) return;
      var exact = {}, toks = entries.map(function (e) { return norm(e.n).split(" "); });
      entries.forEach(function (e) { var k = norm(e.n); (exact[k] = exact[k] || []).push(e); });
      function find(txt) {
        var k = norm(txt); if (!k) return null;
        if (exact[k]) return exact[k].filter(visible)[0] || exact[k][0];
        var lt = k.split(" "); if (lt.length < 3) return null;
        var best = null, bx = 1e9, tie = false;
        entries.forEach(function (e, i) {
          var et = toks[i]; if (!lt.every(function (w) { return et.indexOf(w) >= 0; })) return;
          var x = et.length - lt.length; if (x < bx) { best = e; bx = x; tie = false; } else if (x === bx) tie = true;
        });
        return best && !tie && bx <= 6 ? best : null;
      }
      lis.forEach(function (li) {
        if (li.__mm) return;
        var e = find(li.getAttribute("data-en") || li.textContent); if (!e) return;
        li.__mm = 1; li.classList.add("mm-linked"); li.tabIndex = 0; li.setAttribute("role", "button");
        li.addEventListener("click", function (ev) { if (ev.target.closest && ev.target.closest("a")) return; focusEntry(e); });
        li.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); focusEntry(e); } });
      });
    }
    if (cfg.link) linkLists(cfg.link);
    var api = { map: map, entries: entries, focus: focusEntry, fitAll: fitAll, linkLists: linkLists };
    window.MalankaraMap.last = api;
    return api;
  }

  window.MalankaraMap = { init: init, version: 1 };
})();
