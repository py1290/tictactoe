/* جشنواره (یلدا / کریسمس) و تخفیف اسکین‌ها — تنظیمش از پنل ادمین */
(function () {
    "use strict";
    var cfg = window.TTT_CONFIG || {};
    var RELAY = String(window.TTT_RELAY_URL || cfg.relay || "").replace(/\/+$/, "");
    var API = RELAY.replace(/^wss:/, "https:").replace(/^ws:/, "http:");
    var KEY = "ttt_live";
    var live = { fest: "", disc: {}, msg: "" };
    var layer = null, shown = "";

    function isFa() { return (document.documentElement.lang || "fa").slice(0, 2) !== "en"; }
    function valid(l) {
        var t = Date.now();
        var o = { fest: "", disc: {}, msg: "" };
        if (!l || typeof l !== "object") return o;
        if ((l.fest === "yalda" || l.fest === "xmas") && (!l.fu || l.fu > t)) o.fest = l.fest;
        if (!l.du || l.du > t) for (var k in (l.disc || {})) { var p = parseInt(l.disc[k], 10); if (/^[a-z]{2,10}$/.test(k) && p >= 1 && p <= 90) o.disc[k] = p; }
        if (o.fest || Object.keys(o.disc).length) o.msg = String(l.msg || "").slice(0, 80);
        return o;
    }
    window.festDiscount = function (id) { return (live.disc && live.disc[id]) || 0; };
    window.festPrice = function (id, p) { var d = window.festDiscount(id); return d ? Math.max(1, Math.round(p * (100 - d) / 100)) : p; };
    window.festLive = function () { return live; };

    var TEXT = {
        yalda: ["شب یلدا مبارک 🍉", "Happy Yalda 🍉"],
        xmas: ["کریسمس مبارک 🎄", "Merry Christmas 🎄"]
    };

    function el(tag, cls, css, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; if (txt) e.textContent = txt; return e; }
    function build(kind) {
        var L = el("div", "fest-layer"); L.id = "fest-layer"; L.setAttribute("aria-hidden", "true");
        L.appendChild(el("div", "fest-vig"));
        var i, n = 26;
        for (i = 0; i < n; i++) {
            var s = el("i", "fest-p", "left:" + (Math.random() * 100).toFixed(1) + "%;animation-duration:" + (7 + Math.random() * 9).toFixed(1) + "s;animation-delay:-" + (Math.random() * 14).toFixed(1) + "s;--sz:" + (kind === "xmas" ? 4 + Math.random() * 7 : 10 + Math.random() * 10).toFixed(0) + "px;--dx:" + (Math.random() * 60 - 30).toFixed(0) + "px");
            if (kind === "yalda") s.textContent = ["🍉", "🔴", "🕯️"][i % 3 === 2 ? 1 : i % 3 === 1 ? 0 : 0];
            L.appendChild(s);
        }
        if (kind === "xmas") {
            var g = el("div", "fest-lights");
            var cols = ["#ef4444", "#22c55e", "#facc15", "#38bdf8"];
            for (i = 0; i < 16; i++) g.appendChild(el("b", "", "background:" + cols[i % 4] + ";color:" + cols[i % 4] + ";animation-delay:-" + (i % 4) * 0.5 + "s"));
            L.appendChild(g);
        } else {
            var c = el("div", "fest-candles");
            ["🕯️", "🍉", "🕯️", "🍉", "🕯️"].forEach(function (t) { c.appendChild(el("span", "", "", t)); });
            L.appendChild(c);
        }
        L.appendChild(el("div", "fest-banner", "", ""));
        return L;
    }
    function apply() {
        var kind = live.fest;
        document.body.dataset.fest = kind || "";
        if (!kind) { if (layer) { layer.remove(); layer = null; } shown = ""; return; }
        if (shown !== kind) { if (layer) layer.remove(); layer = build(kind); document.body.appendChild(layer); shown = kind; }
        var b = layer.querySelector(".fest-banner");
        b.textContent = live.msg || TEXT[kind][isFa() ? 0 : 1];
    }
    function changed() {
        apply();
        if (typeof window.skinsRefresh === "function") window.skinsRefresh();
    }
    function set(l) {
        live = valid(l);
        try { localStorage.setItem(KEY, JSON.stringify(l || {})); } catch (e) {}
        changed();
    }
    function poll() {
        if (!API) return;
        fetch(API + "/api/live", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) set(j); }).catch(function () {});
    }
    function init() {
        try { live = valid(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}
        changed();
        poll();
        setInterval(poll, 5 * 60 * 1000);
        document.addEventListener("visibilitychange", function () { if (!document.hidden) poll(); });
        setInterval(function () { var v = valid(live); if (JSON.stringify(v) !== JSON.stringify({ fest: live.fest, disc: live.disc, msg: live.msg })) { live = v; changed(); } }, 60000);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
