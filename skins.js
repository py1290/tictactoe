/* اسکین‌ها و الماس */
(function () {
    "use strict";
    var KEY = "ttt_skins";
    var SK = [
        { id: "neon", p: 0 }, { id: "ice", p: 10 }, { id: "fire", p: 15 },
        { id: "violet", p: 15 }, { id: "jade", p: 20 }, { id: "rose", p: 20 }
    ];
    var COL = { neon: ["#35f0ff", "#ff3df2"], ice: ["#7fe6ff", "#bff3ff"], fire: ["#ff5a4d", "#ff9a8a"], violet: ["#b57cff", "#d9b8ff"], jade: ["#3dffa0", "#a6ffd2"], rose: ["#ff6fb5", "#ffb3d8"] };
    var st = load();

    function load() {
        try {
            var o = JSON.parse(localStorage.getItem(KEY) || "null");
            if (o && typeof o.g === "number") return norm(o);
        } catch (e) {}
        return { g: 0, o: ["neon"], e: "neon" };
    }
    function norm(o) {
        var ids = SK.map(function (s) { return s.id; });
        var own = (o.o || []).filter(function (x, i, a) { return ids.indexOf(x) >= 0 && a.indexOf(x) === i; });
        if (own.indexOf("neon") < 0) own.unshift("neon");
        return { g: Math.max(0, Math.min(99999, parseInt(o.g, 10) || 0)), o: own, e: own.indexOf(o.e) >= 0 ? o.e : "neon" };
    }
    function save(push) {
        try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
        document.body.dataset.skin = st.e;
        if (push !== false && window.skinsPush) window.skinsPush(JSON.stringify(st));
    }
    function T(k) { return typeof window.t === "function" ? window.t(k) : k; }
    function tt(k) { try { return window.tr ? window.tr(k) : (window.t ? window.t(k) : k); } catch (e) { return k; } }

    window.skinsAward = function (n) { st.g += n; save(); refresh(); };
    window.skinsSync = function (raw) {
        var s = null;
        try { s = raw ? JSON.parse(raw) : null; } catch (e) {}
        if (s) {
            s = norm(s);
            st.g = Math.max(st.g, s.g);
            s.o.forEach(function (x) { if (st.o.indexOf(x) < 0) st.o.push(x); });
            if (s.e !== "neon" && localStorage.getItem(KEY) == null) st.e = s.e;
        }
        st = norm(st);
        save();
        refresh();
    };

    var ov, grid, bal, msg;
    function mk() {
        ov = document.createElement("div");
        ov.id = "skins-overlay";
        ov.innerHTML = '<div class="sk-box"><button class="sk-x" aria-label="x">✕</button>' +
            '<h2 class="sk-h"></h2><div class="sk-bal"><img src="img/gem.png" alt=""><b></b><span></span></div>' +
            '<div class="sk-grid"></div><p class="sk-msg"></p><p class="sk-hint"></p></div>';
        document.body.appendChild(ov);
        grid = ov.querySelector(".sk-grid");
        bal = ov.querySelector(".sk-bal");
        msg = ov.querySelector(".sk-msg");
        ov.querySelector(".sk-x").onclick = close;
        ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    }
    function name(id) { return tr("skinN_" + id); }
    function tr(k) { return window.t(k); }
    function refresh() {
        if (!ov) return;
        ov.querySelector(".sk-h").textContent = tr("skinsTitle");
        bal.querySelector("b").textContent = st.g;
        bal.querySelector("span").textContent = tr("skinsBalance");
        ov.querySelector(".sk-hint").textContent = tr("skinHint");
        grid.innerHTML = "";
        SK.forEach(function (s) {
            var own = st.o.indexOf(s.id) >= 0, eq = st.e === s.id;
            var c = document.createElement("div");
            c.className = "sk-card" + (eq ? " on" : "");
            c.dataset.skin = s.id;
            c.innerHTML = '<div class="sk-prev"><i class="sk-px"></i><i class="sk-po"></i></div><div class="sk-n"></div><button class="sk-b"></button>';
            c.querySelector(".sk-n").textContent = name(s.id);
            var b = c.querySelector(".sk-b");
            if (eq) { b.textContent = tr("skinEquipped"); b.disabled = true; b.className = "sk-b eq"; }
            else if (own) { b.textContent = tr("skinEquip"); b.onclick = function () { st.e = s.id; save(); msg.textContent = ""; refresh(); }; }
            else {
                b.innerHTML = '<img src="img/gem.png" alt=""> ' + s.p;
                b.className = "sk-b buy" + (st.g < s.p ? " no" : "");
                b.onclick = function () {
                    if (st.g < s.p) { msg.textContent = tr("skinNeed"); return; }
                    st.g -= s.p; st.o.push(s.id); st.e = s.id; save(); msg.textContent = ""; refresh();
                };
            }
            grid.appendChild(c);
        });
    }
    function open() { if (!ov) mk(); msg.textContent = ""; refresh(); ov.classList.add("open"); }
    function close() { if (ov) ov.classList.remove("open"); }
    window.skinsOpen = open;

    function init() {
        document.body.dataset.skin = st.e;
        var panel = document.getElementById("menu-panel");
        if (!panel || document.getElementById("skins-row")) return;
        var row = document.createElement("button");
        row.id = "skins-row";
        row.type = "button";
        row.className = "lb-row sk-row";
        row.innerHTML = '<img src="img/gem.png" alt=""><span class="sk-rt"></span><b class="sk-rb"></b>';
        var card = document.getElementById("account-card");
        if (card && card.parentNode === panel) panel.insertBefore(row, card); else panel.appendChild(row);
        function lab() { row.querySelector(".sk-rt").textContent = tr("skinsTitle"); row.querySelector(".sk-rb").textContent = st.g; }
        lab();
        row.addEventListener("click", open);
        setInterval(lab, 1500);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
