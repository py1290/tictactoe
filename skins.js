/* اسکین‌ها و الماس */
(function () {
    "use strict";
    var KEY = "ttt_skins";
    var SK = [
        { id: "neon", p: 0 }, { id: "ice", p: 30 }, { id: "fire", p: 50 },
        { id: "violet", p: 50 }, { id: "jade", p: 75 }, { id: "rose", p: 75 },
        { id: "barq", p: 60 }, { id: "yalda", p: 100, fest: "yalda" }, { id: "xmas", p: 100, fest: "xmas" }
    ];
    var COL = { neon: ["#35f0ff", "#ff3df2"], ice: ["#7fe6ff", "#bff3ff"], fire: ["#ff5a4d", "#ff9a8a"], violet: ["#b57cff", "#d9b8ff"], jade: ["#3dffa0", "#a6ffd2"], rose: ["#ff6fb5", "#ffb3d8"], yalda: ["#ff3d7f", "#5ae6ff"], xmas: ["#ef4444", "#22c55e"], barq: ["#00e5ff", "#ff7a1a"] };
    var st = load();
    var giftSent = 0, giftAt = 0;     // آخرین هدیه‌ی منتظری که برای سرور فرستادیم (جلوی اضافه شدن دوباره رو می‌گیره)
    var synced = false;               // تا وقتی از سرور نخوندیم، چیزی به سرور نمی‌فرستیم (وگرنه الماس‌های سرور با مقدار محلی کمتر بازنویسی می‌شه)

    function day() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
    function load() {
        try {
            var o = JSON.parse(localStorage.getItem(KEY) || "null");
            if (o && typeof o.g === "number") return norm(o);
        } catch (e) {}
        return norm({ g: 0, o: ["neon"], e: "neon" });
    }
    function I(v, mx) { return Math.max(0, Math.min(mx, parseInt(v, 10) || 0)); }
    function norm(o) {
        var ids = SK.map(function (s) { return s.id; });
        var own = (o.o || []).filter(function (x, i, a) { return ids.indexOf(x) >= 0 && a.indexOf(x) === i; });
        if (own.indexOf("neon") < 0) own.unshift("neon");
        var p = o.p || [];
        return {
            g: I(o.g, 99999), o: own, e: own.indexOf(o.e) >= 0 ? o.e : "neon",
            x: I(o.x, 9999999), d: /^\d{4}-\d{2}-\d{2}$/.test(o.d || "") ? o.d : "", p: [I(p[0], 99), I(p[1], 99), I(p[2], 99)], c: o.c ? 1 : 0,
            sn: I(o.sn, 9999), sd: /^\d{4}-\d{2}-\d{2}$/.test(o.sd || "") ? o.sd : "", l: o.l ? 1 : 0, sg: o.sg ? 1 : 0
        };
    }
    function save(push) {
        try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
        document.body.dataset.skin = st.e;
        if (push !== false && synced && window.skinsPush) window.skinsPush(JSON.stringify(st));
    }
    function T(k) { return typeof window.t === "function" ? window.t(k) : k; }
    function tt(k) { try { return window.tr ? window.tr(k) : (window.t ? window.t(k) : k); } catch (e) { return k; } }

    window.skinsAward = function (n) { st.g += n; save(); refresh(); };
    window.skinsSync = function (raw) {
        synced = true;
        var s = null;
        try { s = raw ? JSON.parse(raw) : null; } catch (e) {}
        var gpend = 0, gwhy = "";
        if (s) {
            gpend = Math.max(0, parseInt(s.gp, 10) || 0);   // هدیه‌ی منتظر ادمین
            gwhy = typeof s.gpw === "string" ? s.gpw : "";  // دلیلی که ادمین نوشته
            // همین هدیه چند لحظه پیش فرستاده شده؛ اگه پیام دوباره رسید، دوباره اضافه نکن
            if (gpend > 0 && gpend === giftSent && Date.now() - giftAt < 20000) gpend = 0;
            s = norm(s);
            st.g = Math.max(st.g, s.g + gpend); st.x = Math.max(st.x, s.x); st.l = st.l || s.l; st.sg = st.sg || s.sg;
            s.o.forEach(function (x) { if (st.o.indexOf(x) < 0) st.o.push(x); });
            if (s.e !== "neon" && localStorage.getItem(KEY) == null) st.e = s.e;
            if (s.d > st.d) { st.d = s.d; st.p = s.p; st.c = s.c; }
            else if (s.d === st.d) { st.p = st.p.map(function (v, i) { return Math.max(v, s.p[i]); }); st.c = st.c || s.c; }
            if (s.sd > st.sd) { st.sd = s.sd; st.sn = s.sn; } else if (s.sd === st.sd) st.sn = Math.max(st.sn, s.sn);
        }
        if (!s && !st.sg) { st.sg = 1; st.g += 2; if (window.accountToast) window.accountToast(isFa() ? "\ud83c\udf81 \u06f2 \u0627\u0644\u0645\u0627\u0633 \u0647\u062f\u06cc\u0647\u0654 \u0633\u0627\u062e\u062a \u062d\u0633\u0627\u0628" : "\ud83c\udf81 2 gems for creating your account"); }
        st = norm(st);
        save(gpend > 0 ? false : true);
        // هدیه‌ی منتظر رو با gc برای سرور می‌فرستیم تا سرور از حساب خودش کم کنه (یک‌بار اضافه میشه)
        if (gpend > 0) {
            giftSent = gpend; giftAt = Date.now();
            if (window.skinsPush) window.skinsPush(JSON.stringify(Object.assign({}, st, { gc: gpend })));
            if (window.accountToast) window.accountToast("\ud83c\udf81 " + (isFa()
                ? "\u0647\u062f\u06cc\u0647 \u0627\u0632 \u0637\u0631\u0641 \u0645\u062f\u06cc\u0631\u06cc\u062a: " + gpend + " \u0627\u0644\u0645\u0627\u0633" + (gwhy ? " \u2014 " + gwhy : "")
                : "Gift from the admin: " + gpend + " gems" + (gwhy ? " \u2014 " + gwhy : "")));
        }
        refresh();
        if (window.missionsRefresh) window.missionsRefresh();
    };
    function isFa() { try { return lang === "fa"; } catch (e) { return true; } }
    // سطح ۲۵ => ۱۰ الماس (یک بار)
    window.econLevel = function (lv) {
        if (lv >= 25 && !st.l) {
            st.l = 1; st.g += 10; save(); refresh();
            if (window.accountToast) window.accountToast(isFa() ? "\ud83c\udf89 \u0628\u0647 \u0633\u0637\u062d \u06f2\u06f5 \u0631\u0633\u06cc\u062f\u06cc \u2014 \u06f1\u06f0 \u0627\u0644\u0645\u0627\u0633!" : "\ud83c\udf89 Level 25 reached: 10 gems!");
        }
    };
    window.skinsSnapshot = function () { return JSON.stringify(st); };
    // قیمت‌ها از سرور (پنل ادمین) — اگه ست نشده باشن، همون قیمت‌های بالا می‌مونن
    window.skinsSetPrices = function (m) {
        if (!m || typeof m !== "object") return;
        SK.forEach(function (s) { if (typeof m[s.id] === "number") s.p = m[s.id]; });
        if (typeof window.skinsRefresh === "function") window.skinsRefresh(); else if (typeof refresh === "function") refresh();
    };
    window.skinsLogout = function () {
        synced = false;
        try { localStorage.removeItem(KEY); } catch (e) {}
        st = norm({ g: 0, o: ["neon"], e: "neon" });
        save(false); refresh();
    };
    window.econ = {
        get: function () { return st; },
        save: function () { save(); refresh(); },
        day: day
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
            // اسکین‌های موقت: خریدشون فقط وقت جشنواره‌شونه؛ خریده‌شده‌ها همیشه می‌مونن و تو فروشگاه دیده می‌شن
            var lockedFest = !!s.fest && !own && !(typeof window.festLive === "function" && window.festLive().fest === s.fest);
            var hasBoard = s.id === "xmas" || s.id === "barq";   // اسکین‌هایی که تخته‌ی همراه دارن (فقط خود فروشگاه نشونش می‌ده)
            var c = document.createElement("div");
            c.className = "sk-card" + (eq ? " on" : "");
            c.dataset.skin = s.id;
            c.innerHTML = '<div class="sk-prev"><i class="sk-px"></i><i class="sk-po"></i></div><div class="sk-n"></div>' +
                (hasBoard ? '<div class="sk-pk"><span>' + (isFa() ? "+ تخته" : "+ board") + "</span></div>" : "") +
                '<button class="sk-b"></button>';
            c.querySelector(".sk-n").textContent = name(s.id);
            if (s.fest && !own) { var lim = document.createElement("span"); lim.className = "sk-lim"; lim.textContent = tr("skinLimited"); c.appendChild(lim); }
            var b = c.querySelector(".sk-b");
            if (eq) { b.textContent = tr("skinEquipped"); b.disabled = true; b.className = "sk-b eq"; }
            else if (lockedFest) { b.textContent = isFa() ? "فقط در جشنواره" : "Event only"; b.disabled = true; b.className = "sk-b no"; }
            else if (own) { b.textContent = tr("skinEquip"); b.onclick = function () { st.e = s.id; save(); msg.textContent = ""; refresh(); }; }
            else {
                var pr = typeof window.festPrice === "function" ? window.festPrice(s.id, s.p) : s.p, dc = typeof window.festDiscount === "function" ? window.festDiscount(s.id) : 0;
                b.innerHTML = '<img src="img/gem.png" alt=""> ' + (dc ? '<span class="sk-old">' + s.p + "</span>" : "") + pr;
                if (dc) { var off = document.createElement("span"); off.className = "sk-off"; off.textContent = "-" + dc + "%"; c.appendChild(off); }
                b.className = "sk-b buy" + (st.g < pr ? " no" : "");
                b.onclick = function () {
                    pr = typeof window.festPrice === "function" ? window.festPrice(s.id, s.p) : s.p;
                    if (st.g < pr) { msg.textContent = tr("skinNeed"); return; }
                    st.g -= pr; st.o.push(s.id); st.e = s.id; save(); msg.textContent = ""; refresh();
                };
            }
            grid.appendChild(c);
        });
    }
    function open() { if (!ov) mk(); msg.textContent = ""; refresh(); ov.classList.add("open"); }
    function close() { if (ov) ov.classList.remove("open"); }
    window.skinsOpen = open;
    window.skinsRefresh = function () { if (ov && ov.classList.contains("open")) refresh(); };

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
