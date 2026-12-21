/* مأموریت‌های روزانه (فقط بازی آنلاین) + تاریخچه‌ی بازی‌ها */
(function () {
    "use strict";
    var RUN = "ttt_run", HIST = "ttt_hist";
    function fa() { try { return lang === "fa"; } catch (e) { return true; } }
    function pd(n) { n = String(n); return fa() ? n.replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; }) : n; }
    var D = {
        title: ["مأموریت‌های روزانه", "Daily missions"],
        m0: ["۳ بازی انجام بده", "Play 3 games"], m1: ["۱ بازی آنلاین ببر", "Win 1 online game"], m2: ["۵ برد پشت سر هم", "Win 5 in a row"],
        prog: ["پیشرفت مأموریت", "Mission progress"], reward: ["پاداش", "Reward"], gem: ["الماس", "gem"],
        claim: ["دریافت پاداش", "Claim reward"], need: ["همه مأموریت‌ها را کامل کنید", "Complete all missions"], ready: ["آماده‌ی دریافت!", "Ready to claim!"], done: ["پاداش گرفته شد", "Reward claimed"],
        login: ["ورود روزانه:", "Daily login:"], days: ["روز", "days"], online: ["مأموریت‌ها فقط در بازی آنلاین حساب می‌شن", "Missions count in online games only"],
        got: ["پاداش دریافت شد: ۱۵۰ XP و ۱ الماس", "Reward claimed: 150 XP and 1 gem"], lock: ["هنوز همه‌ی مأموریت‌ها کامل نشده", "Not all missions are complete yet"],
        hist: ["تاریخچه", "History"], noh: ["هنوز بازی‌ای ثبت نشده", "No games yet"], win: ["برد", "Win"], loss: ["باخت", "Loss"], draw: ["مساوی", "Draw"],
        mo: ["آنلاین", "Online"], mb: ["بات", "Bot"], easy: ["آسون", "easy"], medium: ["متوسط", "medium"], hard: ["سخت", "hard"], menu: ["مأموریت‌های روزانه", "Daily missions"]
    };
    function T(k) { return D[k][fa() ? 0 : 1]; }
    function E() { return window.econ; }
    function S() { return E().get(); }

    // ---------- منطق ----------
    function ensure() {
        var s = S(), d = E().day();
        if (s.d !== d) { s.d = d; s.p = [0, 0, 0]; s.c = 0; return true; }
        return false;
    }
    function run(v) { try { if (v == null) return parseInt(localStorage.getItem(RUN), 10) || 0; localStorage.setItem(RUN, String(v)); } catch (e) {} return v; }
    window.missionsReport = function (res) {
        ensure(); var s = S();
        s.p[0] = Math.min(99, s.p[0] + 1);
        if (res === "win") { s.p[1] = Math.min(99, s.p[1] + 1); var r = run() + 1; run(r); s.p[2] = Math.max(s.p[2], Math.min(99, r)); }
        else run(0);
        E().save(); refresh();
    };
    function streakTick() {
        var s = S(), d = E().day();
        if (s.sd === d) return;
        var y = new Date(); y.setDate(y.getDate() - 1);
        var yd = y.getFullYear() + "-" + ("0" + (y.getMonth() + 1)).slice(-2) + "-" + ("0" + y.getDate()).slice(-2);
        s.sn = s.sd === yd ? s.sn + 1 : 1; s.sd = d;
        if (s.sn % 5 === 0) { s.g += 1; toast(fa() ? "🔥 ۵ روز ورود پشت‌سرهم — ۱ الماس" : "🔥 5-day streak: 1 gem"); }
        E().save();
    }
    function toast(m) { if (window.accountToast) window.accountToast(m); }
    function allDone() { var p = S().p; return p[0] >= 3 && p[1] >= 1 && p[2] >= 5; }
    function claim() {
        ensure(); var s = S();
        if (s.c) return;
        if (!allDone()) { toast(T("lock")); return; }
        s.c = 1; s.x += 150; s.g += 1; E().save(); refresh(); toast(T("got"));
        if (window.accountRefreshProfile) window.accountRefreshProfile();
    }

    // ---------- رابط ----------
    var ov;
    function mk() {
        ov = document.createElement("div"); ov.id = "missions-overlay";
        ov.innerHTML = '<div class="mq"><div class="mq-top"><button type="button" class="mq-menu" aria-label="back"><i></i><i></i><i></i></button>' +
            '<button type="button" class="mq-gem"><img src="img/q_gem.png" alt=""><b id="mq-gems">0</b></button></div>' +
            '<div class="mq-hero"><img class="mq-xo" src="img/q_xo.png" alt=""><img class="mq-title" src="img/q_title.png" alt=""><h1 id="mq-h"></h1></div>' +
            '<img class="mq-div" src="img/q_div.png" alt="">' +
            '<div id="mq-list"></div>' +
            '<button type="button" class="mq-claim" id="mq-claim"><img src="img/q_chk.png" alt=""><span><b></b><small></small></span></button>' +
            '<div class="mq-streak"><img class="mq-fl" src="img/q_flame.png" alt=""><div class="mq-sm"><b id="mq-sl"></b><div class="mq-dots" id="mq-dots"></div></div><img class="mq-st" src="img/q_star.png" alt=""></div>' +
            '<p class="mq-note" id="mq-note"></p></div>';
        document.body.appendChild(ov);
        ov.querySelector(".mq-menu").onclick = close;
        ov.querySelector(".mq-gem").onclick = function () { if (window.skinsOpen) window.skinsOpen(); };
        ov.querySelector("#mq-claim").onclick = claim;
    }
    var COLORS = ["g", "b", "p"];
    function refresh() {
        if (!ov) return;
        ensure(); var s = S();
        ov.querySelector("#mq-gems").textContent = s.g;
        ov.querySelector("#mq-h").textContent = T("title");
        var tg = [3, 1, 5], icons = ["q_i1", "q_i2", "q_i3"], rw = [["xp1", "+50 XP"], ["gem", "+" + pd(1) + " " + T("gem")], ["xp3", "+100 XP"]];
        var h = "";
        for (var i = 0; i < 3; i++) {
            var v = Math.min(s.p[i], tg[i]), pct = Math.round(v * 100 / tg[i]);
            var rimg = rw[i][0] === "gem" ? "q_gem.png" : "q_" + rw[i][0] + ".png";
            h += '<div class="mq-card ' + COLORS[i] + (v >= tg[i] ? " ok" : "") + '"><div class="mq-ic"><img src="img/' + icons[i] + '.png" alt=""></div>' +
                '<div class="mq-mid"><b>' + T("m" + i) + '</b><div class="mq-bar"><u style="width:' + Math.max(pct, v ? 12 : 0) + '%"></u><em>' + v + "/" + tg[i] + '</em></div><small>' + T("prog") + '</small></div>' +
                '<div class="mq-rw"><img src="img/' + rimg + '" alt=""><span><small>' + T("reward") + "</small><b>" + rw[i][1] + "</b></span></div></div>";
        }
        ov.querySelector("#mq-list").innerHTML = h;
        var c = ov.querySelector("#mq-claim"), ready = allDone();
        c.className = "mq-claim" + (s.c ? " done" : ready ? " ready" : "");
        c.querySelector("b").textContent = s.c ? T("done") : T("claim");
        c.querySelector("small").textContent = s.c ? "✓" : ready ? T("ready") : T("need") + " ← ··";
        var n = s.sn, f = n > 0 && n % 5 === 0 ? 5 : n % 5;
        ov.querySelector("#mq-sl").textContent = T("login") + " " + pd(n) + " " + T("days");
        var dh = ""; for (var j = 0; j < 5; j++) dh += '<i class="' + (j < f ? "on" : "") + '"></i>';
        ov.querySelector("#mq-dots").innerHTML = dh;
        ov.querySelector("#mq-note").textContent = T("online");
    }
    function open() { if (!ov) mk(); refresh(); ov.classList.add("open"); }
    function close() { if (ov) ov.classList.remove("open"); }
    window.missionsOpen = open; window.missionsRefresh = refresh;

    // ---------- تاریخچه ----------
    function hist() { try { return JSON.parse(localStorage.getItem(HIST) || "[]"); } catch (e) { return []; } }
    window.historyAdd = function (mode, res, lvl) {
        var a = hist(); a.unshift({ t: Date.now(), m: mode, r: res, v: lvl || "" }); a = a.slice(0, 30);
        try { localStorage.setItem(HIST, JSON.stringify(a)); } catch (e) {}
    };
    var hv;
    window.historyOpen = function () {
        if (!hv) {
            hv = document.createElement("div"); hv.id = "history-overlay";
            hv.innerHTML = '<div class="hs-box"><button type="button" class="hs-x" aria-label="x">✕</button><h2></h2><div class="hs-list"></div></div>';
            document.body.appendChild(hv);
            hv.querySelector(".hs-x").onclick = function () { hv.classList.remove("open"); };
            hv.addEventListener("click", function (e) { if (e.target === hv) hv.classList.remove("open"); });
        }
        hv.querySelector("h2").textContent = T("hist");
        var a = hist(), h = "";
        a.forEach(function (g) {
            var d = new Date(g.t), tm = pd(("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2)), dt = pd(d.getFullYear() ? d.toLocaleDateString(fa() ? "fa-IR" : "en-GB") : "");
            var mode = g.m === "online" ? T("mo") : T("mb") + (g.v ? " (" + T(g.v) + ")" : "");
            h += '<div class="hs-row ' + g.r + '"><b>' + T(g.r) + "</b><span>" + mode + "</span><em>" + dt + " " + tm + "</em></div>";
        });
        hv.querySelector(".hs-list").innerHTML = h || '<p class="hs-none">' + T("noh") + "</p>";
        hv.classList.add("open");
    };

    function init() {
        var panel = document.getElementById("menu-panel");
        ensure(); streakTick();
        if (!panel || document.getElementById("missions-row")) return;
        var row = document.createElement("button");
        row.id = "missions-row"; row.type = "button"; row.className = "lb-row sk-row";
        row.innerHTML = '<img src="img/q_chk.png" alt=""><span class="sk-rt"></span>';
        var sk = document.getElementById("skins-row"), card = document.getElementById("account-card");
        if (sk && sk.parentNode === panel) panel.insertBefore(row, sk); else if (card && card.parentNode === panel) panel.insertBefore(row, card); else panel.appendChild(row);
        function lab() { row.querySelector(".sk-rt").textContent = T("menu"); }
        lab(); row.addEventListener("click", open); setInterval(lab, 1500);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
