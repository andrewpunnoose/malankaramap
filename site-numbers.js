/* ====================================================================
   site-numbers.js
   Number grouping for the whole site.
   - Visitors in India or the Gulf (GCC) see the Indian system: 12,21,211
   - Everyone else sees the international system:               1,221,211
   Detection uses the visitor's time zone, then browser language region.
   Add ?num=in or ?num=intl to any page address to force one for testing.

   window.NF(n) formats a number for display. Every number that already
   sits on a page (or is written onto it later by a counter, a ticker,
   the language toggle or search results) is converted automatically.
   ==================================================================== */
(function () {
  "use strict";
  if (window.NF) return;

  function wantsIndian() {
    var q = /[?&]num=(in|intl)\b/.exec(location.search);
    if (q) return q[1] === "in";
    try {
      var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "");
      if (/^Asia\/(Kolkata|Calcutta|Dubai|Muscat|Riyadh|Qatar|Bahrain|Kuwait)$/.test(tz)) return true;
    } catch (e) {}
    var l = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return /[-_](IN|AE|SA|QA|KW|BH|OM)$/i.test(l);
  }

  var INDIAN = wantsIndian();

  function group(digits) {               /* "1221211" -> "12,21,211" or "1,221,211" */
    if (digits.length <= 3) return digits;
    if (!INDIAN) return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    var last = digits.slice(-3), rest = digits.slice(0, -3);
    return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last;
  }

  window.NF = function (n) {
    var v = Number(n);
    if (!isFinite(v)) return String(n);
    var neg = v < 0, parts = Math.abs(v).toString().split(".");
    if (/e/i.test(parts[0])) return v.toLocaleString(INDIAN ? "en-IN" : "en-US");
    return (neg ? "-" : "") + group(parts[0]) + (parts[1] ? "." + parts[1] : "");
  };
  window.NF_INDIAN = INDIAN;

  if (!INDIAN) return;                   /* the site's own text is already international */

  /* Indian mode: rewrite comma-grouped numbers in the text, now and whenever it changes */
  var RX = /(?<![\d,.])\d{1,3}(?:,\d{3})+(?![\d,])/g;
  function conv(m) { return group(m.replace(/,/g, "")); }
  function fix(node) {
    var v = node.nodeValue;
    if (!v || v.indexOf(",") < 0) return;
    var r = v.replace(RX, conv);
    if (r !== v) node.nodeValue = r;
  }
  function skip(el) {
    var t = el && el.nodeName;
    return t === "SCRIPT" || t === "STYLE" || t === "TEXTAREA" || t === "NOSCRIPT";
  }
  function walk(root) {
    if (root.nodeType === 3) { if (!skip(root.parentNode)) fix(root); return; }
    if (root.nodeType !== 1 || skip(root)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (!skip(n.parentNode)) fix(n);
  }
  function start() {
    var root = document.documentElement;
    new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        var r = recs[i];
        if (r.type === "characterData") { if (!skip(r.target.parentNode)) fix(r.target); }
        else for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
      }
    }).observe(root, { childList: true, subtree: true, characterData: true });
    if (document.body) walk(document.body);
  }
  start();
  document.addEventListener("DOMContentLoaded", function () { walk(document.body); });
})();
