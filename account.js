// حساب کاربری، رتبه‌بندی، دوستان و دعوت به بازی
//  • بدون آدرس سرور (config.js خالی): حساب فقط روی همین دستگاه ذخیره میشه (رمز هش‌شده).
//  • با آدرس سرور: حساب آنلاینه (از هر دستگاه)، رتبه‌بندی، دوستان و دعوت فعال میشن.
(function () {
    "use strict";

    var LS_ACC = "ttt_accounts_v1";
    var LS_SES = "ttt_session_v2";
    var NAME_RE = /^[A-Za-z0-9_]{3,16}$/;

    var RELAY = String(window.TTT_RELAY_URL || (window.TTT_CONFIG && window.TTT_CONFIG.relay) || "").replace(/\/+$/, "");
    var API = RELAY.replace(/^wss:/, "https:").replace(/^ws:/, "http:");
    var SERVER = !!RELAY;
    if (SERVER) fetch(API + "/api/prices").then(function (r) { return r.json(); }).then(function (j) { if (j && j.p && window.skinsSetPrices) window.skinsSetPrices(j.p); }).catch(function () {});

    var AVATARS = [
        { i: "bolt",   c: ["#38bdf8", "#6366f1"] },
        { i: "star",   c: ["#fbbf24", "#f97316"] },
        { i: "flame",  c: ["#fb7185", "#ea580c"] },
        { i: "crown",  c: ["#facc15", "#a16207"] },
        { i: "ghost",  c: ["#a78bfa", "#6d28d9"] },
        { i: "rocket", c: ["#34d399", "#0891b2"] },
        { i: "gem",    c: ["#22d3ee", "#2563eb"] },
        { i: "heart",  c: ["#f472b6", "#be123c"] },
        { img: "img/av8.png" },
        { img: "img/av9.png" },
        { img: "img/av10.png" },
        { img: "img/av11.png" },
        { img: "img/av12.png" },
        { img: "img/av13.png" },
        { img: "img/av14.png" },
        { img: "img/av15.png" },
        { img: "img/av16.png" }
    ];

    var user = null;                  // { name, avatar, stats:{w,l,d}, rating }
    var token = null;                 // فقط در حالت سرور
    var tab = "login";
    var busy = false;
    var errKey = "";
    var social = { ws: null, ok: false, state: { friends: [], incoming: [], outgoing: [] }, retry: 0, timer: null, ping: null };
    var inviteTimer = null;

    function $(id) { return document.getElementById(id); }
    function tr(k) { return typeof t === "function" ? t(k) : k; }
    function ls(k, v) {
        try {
            if (v === undefined) return JSON.parse(localStorage.getItem(k));
            if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v));
        } catch (e) {}
        return null;
    }
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function cleanStats(s) {
        s = s || {};
        function n(x) { x = parseInt(x, 10); return x > 0 ? Math.min(x, 1e6) : 0; }
        return { w: n(s.w), l: n(s.l), d: n(s.d) };
    }
    function avatarIndex(a) { a = parseInt(a, 10); return a >= 0 && a < AVATARS.length ? a : 0; }
    function fromMe(me) {
        return { em: !!me.em, name: String(me.name), avatar: avatarIndex(me.avatar), stats: cleanStats({ w: me.w, l: me.l, d: me.d }), rating: parseInt(me.rating, 10) || 1000, ph: parseInt(me.ph, 10) || 0, pimg: typeof me.pimg === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(me.pimg) ? me.pimg : "" };
    }
    window.chatFlag = function (who, lines) {            // گزارش چت مشکوک برای ادمین (فقط وقتی لاگین هستی)
        if (!SERVER || !user || !token) return;
        api("/api/chat/flag", "POST", { t: who || "", l: lines || [] }).catch(function () {});
    };
    window.skinsPush = function (j) { if (SERVER && user && token) api("/api/skins", "POST", { d: j }).catch(function () {}); };
    function avatarHTML(idx, big, small, nm, ph) {
        var cls = "av" + (big ? " big" : "") + (small ? " sm" : "");
        ph = parseInt(ph, 10) || 0;
        if (SERVER && ph > 0 && nm && idx !== null) {
            var mine = user && user.pimg && String(user.name).toLowerCase() === String(nm).toLowerCase();   // عکس خودم همیشه دیده می‌شه
            return '<span class="' + cls + ' ph"><img alt="" decoding="async"' + (mine ? "" : ' loading="lazy"') + ' src="' + esc(mine ? user.pimg : API + "/api/photo/" + encodeURIComponent(nm) + "?v=" + ph) + '"></span>';
        }
        if (idx === null) return '<span class="' + cls + ' guest"><i class="gl" style="--ic:var(--i-user)"></i></span>';
        var a = AVATARS[avatarIndex(idx)];
        if (a.img) return '<span class="' + cls + ' ph"><img alt="" src="' + a.img + '"></span>';
        return '<span class="' + cls + '" style="background:linear-gradient(135deg,' + a.c[0] + "," + a.c[1] + ')"><i class="gl" style="--ic:var(--i-' + a.i + ')"></i></span>';
    }
    function ico(name) { return '<i class="gl" style="--ic:var(--i-' + name + ')"></i>'; }

    // ---------- پیام کوتاه ----------
    var toastTimer = null;
    function toast(msg) {
        var el = $("toast");
        if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
        el.textContent = msg;
        el.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3500);
    }

    // ---------- رمز ----------
    function toHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
    function fromHex(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
    function derive(pass, saltBytes) {
        var c = window.crypto && window.crypto.subtle;
        if (!c) return Promise.reject({ key: "accErrCrypto" });
        return c.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"]).then(function (k) {
            return c.deriveBits({ name: "PBKDF2", salt: saltBytes, iterations: 150000, hash: "SHA-256" }, k, 256);
        }).then(toHex);
    }
    // کلید رمز برای سرور: خود رمز هیچ‌وقت از دستگاه خارج نمیشه
    function passKey(name, pass) { return derive(pass, new TextEncoder().encode("ttt-v1:" + name.toLowerCase())); }

    // ---------- حالت محلی ----------
    var local = {
        signup: function (name, pass) {
            var db = ls(LS_ACC) || {}, key = name.toLowerCase();
            if (db[key]) return Promise.reject({ key: "accErrTaken" });
            if (!window.crypto || !window.crypto.getRandomValues) return Promise.reject({ key: "accErrCrypto" });
            var s = new Uint8Array(16); window.crypto.getRandomValues(s);
            var salt = toHex(s);
            return derive(pass, s).then(function (h) {
                db = ls(LS_ACC) || {};
                if (db[key]) throw { key: "accErrTaken" };
                db[key] = { name: name, salt: salt, hash: h, avatar: 0, stats: { w: 0, l: 0, d: 0 } };
                ls(LS_ACC, db);
                return { name: name, avatar: 0, stats: { w: 0, l: 0, d: 0 }, rating: 1000 };
            });
        },
        login: function (name, pass) {
            var rec = (ls(LS_ACC) || {})[name.toLowerCase()];
            if (!rec) return Promise.reject({ key: "accErrBad" });
            return derive(pass, fromHex(rec.salt)).then(function (h) {
                if (h !== rec.hash) throw { key: "accErrBad" };
                return { name: rec.name, avatar: avatarIndex(rec.avatar), stats: cleanStats(rec.stats), rating: 1000 };
            });
        },
        save: function () {
            var db = ls(LS_ACC) || {}, rec = user && db[user.name.toLowerCase()];
            if (!rec) return;
            rec.avatar = user.avatar; rec.stats = user.stats;
            ls(LS_ACC, db);
        }
    };

    // ---------- حالت سرور ----------
    function api(path, method, body) {
        return fetch(API + path, {
            method: method || "GET",
            headers: { "Content-Type": "application/json", Authorization: token ? "Bearer " + token : "" },
            body: body ? JSON.stringify(body) : undefined
        }).then(function (r) {
            return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j || {} }; }, function () { return { ok: r.ok, status: r.status, j: {} }; });
        }, function () { throw { key: "accErrNetwork" }; });
    }
    function serverError(r) {
        if (r.status === 403 && r.j && r.j.e === "banned") return { key: "accErrBanned", ban: r.j };
        if (r.status === 400 && r.j && r.j.e === "badname") return { key: "accErrBadName" };
        if (r.status === 409) return { key: "accErrTaken" };
        if (r.status === 401) return { key: "accErrBad" };
        if (r.status === 429 && r.j && r.j.e === "wait") return { key: "accErrWait", wait: r.j.s | 0 };
        if (r.status === 401 && r.j && r.j.s) return { key: "accErrBad", wait: r.j.s | 0 };
        if (r.status === 429) return { key: "accErrRate" };
        if (r.status === 400) return { key: "accErrUser" };
        return { key: "accErrServer" };
    }
    function serverAuth(path, name, pass) {
        return passKey(name, pass).then(function (k) { return api(path, "POST", { u: name, k: k }); }).then(function (r) {
            if (!r.ok) throw serverError(r);
            token = r.j.token;
            return fromMe(r.j.me);
        });
    }
    var remote = {
        signup: function (n, p) { return serverAuth("/api/signup", n, p); },
        login: function (n, p) { return serverAuth("/api/login", n, p); }
    };
    var backend = SERVER ? remote : local;

    function persist() {
        if (!user) { ls(LS_SES, null); return; }
        ls(LS_SES, { server: SERVER, name: user.name, token: SERVER ? token : null });
    }
    function restore() {
        var s = ls(LS_SES);
        if (!s || !s.name || s.server !== SERVER) return;
        if (SERVER) {
            if (!s.token) return;
            token = s.token;
            user = { name: String(s.name), avatar: 0, stats: { w: 0, l: 0, d: 0 }, rating: 1000 };
            api("/api/me").then(function (r) {
                if (r.status === 401) { logout(true); return; }
                if (r.ok) { user = fromMe(r.j.me); renderAll(); }
            }).catch(function () {});
            connectSocial();
        } else {
            var rec = (ls(LS_ACC) || {})[String(s.name).toLowerCase()];
            if (rec) user = { name: rec.name, avatar: avatarIndex(rec.avatar), stats: cleanStats(rec.stats), rating: 1000 };
        }
    }

    // ---------- شبکه‌ی اجتماعی (دوستان و دعوت) ----------
    function connectSocial() {
        if (!SERVER || !user || !token || social.ws) return;
        var ws;
        try { ws = new WebSocket(RELAY + "/social"); } catch (e) { return; }
        social.ws = ws;
        ws.onopen = function () { ws.send(JSON.stringify({ k: "auth", token: token })); };
        ws.onmessage = function (ev) {
            var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
            onSocial(m);
        };
        ws.onclose = ws.onerror = function () {
            if (social.ws !== ws) return;
            social.ws = null; social.ok = false;
            clearInterval(social.ping);
            renderBadge(); renderFriends();
            if (user && token) {
                social.retry = Math.min(social.retry + 1, 5);
                clearTimeout(social.timer);
                social.timer = setTimeout(connectSocial, 2000 * Math.pow(2, social.retry - 1));
            }
        };
    }
    function disconnectSocial() {
        clearTimeout(social.timer); clearInterval(social.ping);
        var ws = social.ws; social.ws = null; social.ok = false; social.retry = 0;
        social.state = { friends: [], incoming: [], outgoing: [] };
        try { if (ws) ws.close(); } catch (e) {}
    }
    function socialSend(o) {
        if (social.ws && social.ws.readyState === 1) { try { social.ws.send(JSON.stringify(o)); return true; } catch (e) {} }
        return false;
    }
    function onSocial(m) {
        switch (m.k) {
            case "state":
                social.ok = true; social.retry = 0; announced = "";
                clearInterval(social.ping);
                social.ping = setInterval(function () { socialSend({ k: "ping" }); }, 25000);
                social.state = { friends: m.friends || [], incoming: m.incoming || [], outgoing: m.outgoing || [] };
                if (m.me && user) { var me = fromMe(m.me); user.rating = me.rating; user.stats = me.stats; user.avatar = me.avatar; user.ph = me.ph; user.pimg = me.pimg; if (typeof window.skinsSync === "function") window.skinsSync(m.me.sk); }
                renderCard(); renderBadge(); renderFriends();
                if (!$("account-overlay").classList.contains("hidden")) renderOverlay();
                break;
            case "auth-fail": logout(true); break;
            case "err": {
                var map = { nouser: "frErrNouser", self: "frErrSelf", already: "frErrAlready", sent: "frErrSent", limit: "frErrLimit", capped: "frErrCapped", rate: "frErrRate" };
                if (map[m.c]) toast(tr(map[m.c]));
                break;
            }
            case "invite": onInvite(m); break;
            case "friend-on":
                if (user && window.accountToast) window.accountToast("🟢 " + m.u + (FA ? " آنلاین شد" : " is online"));
                break;
            case "notice": if (typeof m.text === "string" && m.text) showNotice(m.text.slice(0, 200)); break;
            case "peek": onPeek(m); break;
            case "invite-fail": toast(tr("frInviteOffline").replace("{p}", m.u || "")); break;
            case "invite-declined": toast(tr(m.why === "busy" ? "frInviteBusy" : "frInviteDeclined").replace("{p}", m.from || "")); break;
            case "result-applied": {
                var d = parseInt(m.d, 10) || 0;
                var ds = (d > 0 ? "+" : "") + d;
                toast(tr(m.f ? (d >= 0 ? "forfeitWin" : "forfeitLoss") : "ratingDelta").replace("{d}", ds));
                if (typeof window.winShowRating === "function") window.winShowRating(d, !!m.f);
                break;
            }
            case "announce": if (typeof m.text === "string" && m.text) toast(m.text.slice(0, 200)); break;
            case "forfeit-check": {
                // سرور می‌پرسه: هنوز توی همین دست هستی؟ (اگه خودم هم ادعا کردم، بی‌اثر می‌کنیم)
                var same = typeof onlineAlive !== "undefined" && onlineAlive && typeof window.onlineGameKey === "function" && window.onlineGameKey() === m.g && !gameOver;
                socialSend({ k: (same || claimed === m.g) ? "still-here" : "left", g: m.g });
                break;
            }
        }
    }

    // ---------- پروفایل حریف، گزارش و پیام مدیریت ----------
    var announced = "";
    var claimed = "";
    // ترک بازی وسط دست: "leave" خودم رفتم (می‌بازم)، "claim" ارتباط قطع شد، "bye" حریف رسماً رفت
    window.accountForfeit = function (kind) {
        if (!SERVER || !user || !social.ok) return;
        var g = typeof window.onlineGameKey === "function" ? window.onlineGameKey() : null, n = oppName();
        if (!g || !n) return;
        if (kind === "leave") socialSend({ k: "leave", g: g, opp: n });
        else { claimed = g; socialSend({ k: "forfeit-claim", g: g, opp: n }); }
    };
    // وضعیت چت: فقط وقتی هر دو حساب دارن (در حالت سرور)
    window.accountChatState = function () {
        if (!SERVER) return "ok";
        if (!user) return "guest-me";
        if (!oppName()) return "guest-opp";
        return "ok";
    };
    window.accountToast = function (m) { toast(m); };
    window.accountOpenOpp = function () { openOpp(); };
    window.accountSignup = function () { goSignup(); };
    var oppState = { phase: "idle", tries: 0, p: null, rel: "none", step: "card", doneKey: "repDone" };
    var oppTimer = null;
    function oppName() { return (typeof opponentName === "string" && opponentName) ? opponentName : ""; }
    function oppGid() { return typeof window.onlineGameId === "function" ? window.onlineGameId() : null; }
    function announce() {
        if (!SERVER || !user || !social.ok) return;
        var g = oppGid(), n = oppName();
        if (!g || !n) return;
        var key = g + "|" + n;
        if (announced === key) return;
        if (socialSend({ k: "game", g: g, opp: n })) announced = key;
    }
    function requestPeek(n) {
        clearTimeout(oppTimer);
        oppState.phase = "checking"; oppState.tries = n; oppState.step = "card";
        renderOpp();
        announce();
        socialSend({ k: "peek", g: oppGid(), u: oppName() });
        oppTimer = setTimeout(function () { if (oppState.phase === "checking") { oppState.phase = "fail"; renderOpp(); } }, 4000);
    }
    // کارت کوچک حریف بالای صفحه: اسم + عکس؛ با لمس پروفایلش (دوستی/گزارش) باز می‌شه
    var chipP = null, chipName = "", chipKey = "", chipAsked = "", chipTries = 0;
    var sbMySide = null;
    function oppAvHTML() {
        if (typeof window.onlineOppBot === "function" && window.onlineOppBot()) return avatarHTML(window.onlineOppAvatar(), false, true);
        var n = oppName(), cp = chipP && chipName.toLowerCase() === n.toLowerCase() ? chipP : null;
        return cp ? avatarHTML(avatarIndex(cp.a), false, true, n, cp.ph) : avatarHTML(null, false, true);
    }
    function renderSb() {
        var ax = $("av-x"), ao = $("av-o");
        if (!ax || !ao) return;
        var on = SERVER && typeof gameMode !== "undefined" && gameMode === "online" && sbMySide;
        if (!on) { ax.innerHTML = ""; ao.innerHTML = ""; return; }
        var mine = user ? avatarHTML(user.avatar, false, true, user.name, user.ph) : avatarHTML(null, false, true);
        var my = sbMySide === "X" ? ax : ao, their = sbMySide === "X" ? ao : ax;
        my.innerHTML = mine; their.innerHTML = oppAvHTML();
        their.onclick = function () { openOpp(); };
        my.onclick = null;
    }
    window.botResult = function (kind) {                  // بعد از بازی با بات، نتیجه برای امتیاز بات و خودت ثبت میشه
        if (!SERVER || !user || !token) return;
        var b = oppName();
        if (!b) return;
        api("/api/bot-result", "POST", { b: b, r: kind }).catch(function () {});
    };
    window.renderSbAv = function (side) { sbMySide = side || null; renderSb(); };
    function chipUpdate() {
        var on = SERVER && typeof gameMode !== "undefined" && gameMode === "online" && typeof onlineAlive !== "undefined" && onlineAlive && oppName();
        var el = $("opp-chip");
        if (!on) { if (el) el.classList.add("hidden"); chipP = null; chipName = ""; chipKey = ""; chipAsked = ""; chipTries = 0; return; }
        var n = oppName();
        // عکس/اطلاعات حریف قبلی هیچ‌وقت برای حریف فعلی نشون داده نمی‌شه
        var cp = chipP && chipName.toLowerCase() === n.toLowerCase() ? chipP : null;
        var key = n + "|" + (cp ? cp.ph + "|" + cp.a : "");
        if (!el) {
            el = document.createElement("button"); el.type = "button"; el.id = "opp-chip";
            el.addEventListener("click", function () { openOpp(); });
            document.body.appendChild(el);
        }
        el.classList.add("hidden");                       // دکمه‌ی شناور حذف شد؛ پروفایل از آواتار کنار امتیاز باز میشه
        if (chipKey !== key) {
            chipKey = key;
            var av = oppAvHTML();
            el.innerHTML = av + '<span class="oc-n"></span>' + ico("userplus");
            el.querySelector(".oc-n").textContent = n;
            el.setAttribute("aria-label", tr("oppBtn") + ": " + n);
        }
        renderSb();
        if (user && social.ok && chipAsked !== n && oppGid()) {
            chipAsked = n; announce();
            socialSend({ k: "peek", g: oppGid(), u: n });
        }
    }
    function onPeek(m) {
        var same = !!m && String(m.u || "").toLowerCase() === oppName().toLowerCase();
        if (same && m.ok && m.p) { chipP = m.p; chipName = m.u; chipUpdate(); }
        else if (same && !m.ok && chipTries < 6 && oppGid()) {      // شاید حریف هنوز ثبت نکرده: چند بار دیگه امتحان کن
            chipTries++; setTimeout(function () { chipAsked = ""; chipUpdate(); }, 1500);
        }
        if (oppState.phase !== "checking" || String(m.u || "").toLowerCase() !== oppName().toLowerCase()) return;
        clearTimeout(oppTimer);
        if (m.ok && m.p) {
            oppState.phase = "ok"; oppState.p = m.p; oppState.rel = m.rel || "none";
            renderOpp();
        } else if (oppState.tries < 2) {
            var n = oppState.tries + 1;
            oppTimer = setTimeout(function () { if (isOpen("opp-overlay") && oppState.phase === "checking") requestPeek(n); }, 1200);
        } else { oppState.phase = "fail"; renderOpp(); }
    }
    function openOpp() {
        oppState = { phase: "idle", tries: 0, p: null, rel: "none", step: "card", doneKey: "repDone" };
        open("opp-overlay", renderOpp);
        if (user && oppName() && oppGid()) requestPeek(0);
    }
    function renderOpp() {
        var box = $("opp-overlay-box");
        if (!box || !isOpen("opp-overlay")) return;
        var closeBtn = '<button type="button" data-close="opp-overlay">' + tr("accClose") + "</button>";
        var h = '<h2 data-icon="user">' + tr("oppTitle") + "</h2>";
        var name = oppName();
        if (!user) {
            h += '<p class="acc-hint">' + tr("oppNeedLogin") + '</p><div class="acc-actions"><button type="button" data-opp="login" data-icon="user">' + tr("accLogin") + "</button>" + closeBtn + "</div>";
        } else if (!name) {
            h += '<p class="acc-hint">' + tr("oppGuest") + '</p><div class="acc-actions"><button type="button" data-opp="mute" data-icon="mute">' + tr("oppMute") + "</button>" + closeBtn + "</div>";
        } else if (oppState.step === "report") {
            h = '<h2 data-icon="flag">' + tr("repTitle") + "</h2><p class=\"acc-hint\">" + esc(name) + " — " + tr("repWhy") + '</p><div class="opp-why">' +
                ["chat", "name", "photo", "cheat", "other"].map(function (w) { return '<button type="button" data-opp="why" data-why="' + w + '">' + tr("rep" + w.charAt(0).toUpperCase() + w.slice(1)) + "</button>"; }).join("") +
                '</div><div class="acc-actions"><button type="button" data-opp="back">' + tr("repBack") + "</button></div>";
        } else if (oppState.step === "done") {
            h = '<h2 data-icon="check">' + tr("repTitle") + '</h2><p class="acc-hint">' + tr(oppState.doneKey) + '</p><div class="acc-actions"><button type="button" data-opp="mute" data-icon="mute">' + tr("oppMute") + "</button>" + closeBtn + "</div>";
        } else if (oppState.phase === "checking" || oppState.phase === "idle") {
            h += '<p class="acc-hint">' + tr("oppChecking") + "</p><div class=\"acc-actions\">" + closeBtn + "</div>";
        } else if (oppState.phase === "fail") {
            h += '<p class="acc-hint">' + tr("oppFail") + '</p><div class="acc-actions"><button type="button" data-opp="retry" data-icon="refresh">' + tr("oppRetry") + '</button><button type="button" data-opp="mute" data-icon="mute">' + tr("oppMute") + "</button>" + closeBtn + "</div>";
        } else {
            var p = oppState.p, rel = oppState.rel;
            var sub = tr("accRating") + " " + (parseInt(p.r, 10) || 0) + " · " + tr("accStatsSub").replace("{w}", parseInt(p.w, 10) || 0).replace("{l}", parseInt(p.l, 10) || 0);
            h += '<div class="opp-head">' + avatarHTML(avatarIndex(p.a), true, false, p.n, p.ph) + '<div class="opp-info"><div class="opp-name">' + esc(p.n) +
                ' <span class="opp-ok">' + ico("check") + tr("oppVerified") + '</span></div><div class="opp-sub">' + esc(sub) + "</div></div></div>";
            var fb = rel === "friend" ? '<p class="acc-hint opp-rel">' + tr("oppFriend") + "</p>"
                : rel === "sent" ? '<p class="acc-hint opp-rel">' + tr("oppSent") + "</p>"
                : rel === "incoming" ? '<button type="button" class="ok" data-opp="accept" data-icon="userplus">' + tr("oppAccept") + "</button>"
                : '<button type="button" class="ok" data-opp="add" data-icon="userplus">' + tr("oppAdd") + "</button>";
            h += '<div class="acc-actions">' + fb + '<button type="button" data-opp="report" data-icon="flag">' + tr("oppReport") + "</button></div>" +
                '<div class="acc-actions"><button type="button" data-opp="mute" data-icon="mute">' + tr("oppMute") + "</button>" + closeBtn + "</div>";
        }
        box.innerHTML = h;
    }
    function sendReport(why) {
        var name = oppName();
        if (!name) return;
        var ctx = typeof window.chatRecent === "function" ? window.chatRecent() : [];
        api("/api/report", "POST", { u: name, why: why, g: oppGid() || "", ctx: ctx }).then(function (r) {
            if (r.ok) { oppState.step = "done"; oppState.doneKey = r.j.dup ? "repDup" : "repDone"; renderOpp(); }
            else if (r.status === 429) { toast(tr("repRate")); }
            else { toast(tr("repFail")); }
        }).catch(function () { toast(tr("repFail")); });
    }
    function oppClick(b) {
        var a = b.dataset.opp, name = oppName();
        if (a === "login") { close("opp-overlay"); open("account-overlay", renderOverlay); }
        else if (a === "retry") requestPeek(0);
        else if (a === "add" && name) { socialSend({ k: "friend-add", u: name }); oppState.rel = "sent"; renderOpp(); }
        else if (a === "accept" && name) { socialSend({ k: "friend-accept", u: name }); oppState.rel = "friend"; renderOpp(); }
        else if (a === "report") { oppState.step = "report"; renderOpp(); }
        else if (a === "back") { oppState.step = "card"; renderOpp(); }
        else if (a === "why") sendReport(b.dataset.why);
        else if (a === "mute") { if (typeof window.chatSetMuted === "function") window.chatSetMuted(true); toast(tr("chatMute")); }
    }
    function showNotice(text) {
        open("notice-overlay", function () {
            $("notice-overlay-box").innerHTML = '<h2 data-icon="shield">' + tr("noticeTitle") + '</h2><p class="acc-hint notice-text"></p><div class="acc-actions"><button type="button" id="notice-ok" class="ok" data-icon="check">' + tr("noticeOk") + "</button></div>";
            $("notice-overlay-box").querySelector(".notice-text").textContent = text === "auto" ? tr("noticeAuto") : text;
        });
    }
    function ackNotice() { socialSend({ k: "notice-ok" }); close("notice-overlay"); }
    function oppLoop() {
        var on = SERVER && typeof gameMode !== "undefined" && gameMode === "online" && typeof onlineAlive !== "undefined" && onlineAlive;
        chipUpdate();
        if (on) announce();
        else { announced = ""; if (isOpen("opp-overlay")) close("opp-overlay"); }
    }

    // ---------- پنجره‌ها ----------
    function overlay(id) {
        var o = $(id);
        if (!o) {
            o = document.createElement("div");
            o.id = id; o.className = "overlay hidden";
            o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
            o.innerHTML = '<div class="overlay-card" id="' + id + '-box"></div>';
            document.body.appendChild(o);
        }
        o.classList.add("acc-ov");
        return o;
    }
    function open(id, render) { var o = overlay(id); render(); o.classList.remove("hidden"); }
    function close(id) { var o = $(id); if (o) o.classList.add("hidden"); }
    function isOpen(id) { var o = $(id); return o && !o.classList.contains("hidden"); }

    // کارت بالای منو
    function renderCard() {
        var card = $("account-card");
        if (!card) return;
        var sub = user ? (SERVER ? tr("accRating") + " " + user.rating + " · " : "") + tr("accStatsSub").replace("{w}", user.stats.w).replace("{l}", user.stats.l) : tr("accGuestSub");
        card.innerHTML = avatarHTML(user ? user.avatar : null, false, false, user && user.name, user && user.ph) +
            '<span class="ac-text"><span class="ac-name">' + esc(user ? user.name : tr("accGuestName")) + '</span><span class="ac-sub">' + esc(sub) + "</span></span>" +
            '<i class="gl ac-go" style="--ic:var(--i-chevron)"></i>';
        var lb = $("lb-row"), fr = $("friends-row");
        if (lb) lb.querySelector(".lb").textContent = tr("menuLb");
        if (fr) fr.querySelector(".lb").textContent = tr("menuFriends");
    }
    function renderBadge() {
        var b = $("friends-badge");
        if (!b) return;
        var n = social.state.incoming.length;
        b.textContent = n; b.classList.toggle("hidden", !n);
    }

    // عکس پروفایل: برش مربعی ۹۶ پیکسل، JPEG کوچک؛ سرور فقط JPEG کوچک می‌پذیره
    function sendPhoto(d, big) {
        return api("/api/photo", "POST", big ? { d: d, c: big } : { d: d }).then(function (r) {
            if (r.ok && r.j.me && user) { user.ph = parseInt(r.j.me.ph, 10) || 0; user.pimg = fromMe(r.j.me).pimg; renderOverlay(); renderCard(); if (r.j.wait) toast(tr("accPhotoWait")); }
            else if (r.j && r.j.e === "photobad") toast(tr("accPhotoBad"));
            else if (r.j && r.j.e === "photolock") toast(tr("accPhotoLock"));
            else if (r.j && r.j.e === "photolimit") toast(tr("accPhotoLimit").replace("{s}", Math.ceil((r.j.wait || 30) / 60) > 1 ? Math.ceil((r.j.wait || 30) / 60) + " \u062f\u0642\u06cc\u0642\u0647" : (r.j.wait || 30) + " \u062b\u0627\u0646\u06cc\u0647"));
            else if (r.status === 429) toast(tr("accPhotoRate"));
            else toast(tr("accPhotoErr"));
        }).catch(function () { toast(tr("accPhotoErr")); });
    }
    function pickPhoto(file) {
        if (!file || !/^image\//.test(file.type)) { toast(tr("accPhotoErr")); return; }
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
            try {
                var S = 96, c = document.createElement("canvas"); c.width = c.height = S;
                var m = Math.min(img.width, img.height), cx = c.getContext("2d");
                cx.fillStyle = "#111"; cx.fillRect(0, 0, S, S);
                cx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, S, S);
                var q = 0.8, d = "";
                for (; q > 0.3; q -= 0.1) { d = c.toDataURL("image/jpeg", q).split(",")[1] || ""; if (d.length <= 11000) break; }
                // نسخه‌ی ۳۲۰ پیکسلی برای چک سرور (سرور خودش ۹۶ پیکسلی ذخیره‌شده رو از همین می‌سازه)
                var B = 320, cb = document.createElement("canvas"); cb.width = cb.height = B;
                var bx = cb.getContext("2d"); bx.fillStyle = "#111"; bx.fillRect(0, 0, B, B);
                bx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, B, B);
                var big = "";
                for (var q2 = 0.85; q2 > 0.3; q2 -= 0.1) { big = cb.toDataURL("image/jpeg", q2).split(",")[1] || ""; if (big.length <= 55000) break; }
                if (!d || d.length > 11000) toast(tr("accPhotoErr")); else sendPhoto(d, big.length <= 55000 ? big : "");
            } catch (e) { toast(tr("accPhotoErr")); }
            URL.revokeObjectURL(url);
        };
        img.onerror = function () { URL.revokeObjectURL(url); toast(tr("accPhotoErr")); };
        img.src = url;
    }
    document.addEventListener("change", function (e) {
        if (e.target && e.target.id === "acc-photo-file") { pickPhoto(e.target.files && e.target.files[0]); e.target.value = ""; }
    });


    // ---------- صفحه‌ی پروفایل ----------
    function profileHTML(avs) {
        var fa = isFa(), w = user.stats.w, l = user.stats.l, d = user.stats.d, n = w + l + d;
        var pct = n ? Math.round(w * 100 / n) : 0;
        var xb = (window.econ && window.econ.get().x) || 0, xp = w * 10 + d * 4 + l * 2 + xb, lvl = Math.floor(xp / 100) + 1, cur = xp % 100, rd = Math.round(Math.max(30, 350 / Math.sqrt(1 + n / 3)));
        if (window.econLevel) setTimeout(function () { window.econLevel(lvl); }, 0);
        var T = fa ? { title: "پروفایل بازیکن", sub: "قهرمان tic-tac-toe فارسی", rank: "رتبه", w: "برد", l: "باخت", d: "مساوی", p: "درصد برد", lv: "سطح", prog: "پیشرفت تا سطح", tag: "هر حرکت، یک استراتژی.", tag2: "ادامه بده، قهرمان بمان!", sk: "اسکین‌های بازشده", eq: "مجهز شده", shop: "فروشگاه", shopS: "خرید با الماس", home: "خانه", lb: "رتبه‌بندی", fr: "دوستان", skn: "اسکین‌ها", edit: "ویرایش پروفایل" }
                        : { title: "Player profile", sub: "Tic-tac-toe champion", rank: "Rank", w: "Wins", l: "Losses", d: "Draws", p: "Win rate", lv: "Level", prog: "Progress to level", tag: "Every move is a strategy.", tag2: "Keep going, stay a champion!", sk: "Unlocked skins", eq: "Equipped", shop: "Shop", shopS: "Buy with gems", home: "Home", lb: "Leaderboard", fr: "Friends", skn: "Skins", edit: "Edit profile" };
        var sk = document.body.dataset.skin || "neon";
        var skName = window.t ? window.t("skinN_" + sk) : sk;
        var st = function (img, v, lab) { return '<div class="pf-st"><img src="img/' + img + '" alt=""><small>' + lab + "</small><b>" + (typeof v === "string" ? v : String(v)) + "</b></div>"; };
        return '<div class="pf-top"><button type="button" id="acc-close" class="pf-back" aria-label="back">‹</button><h2>' + T.title + '</h2><span class="pf-logo"><img src="img/q_logo.png" alt=""></span><button type="button" id="prf-more" class="pf-more" aria-label="more">\u2022\u2022\u2022</button></div>' +
            '<div class="pf-hero"><div class="pf-ring">' + avatarHTML(user.avatar, true, false, user.name, user.ph) + '<img class="pf-badge" src="img/p_badge.png" alt=""></div>' +
            '<div class="pf-id"><h3 dir="auto">' + esc(user.name) + '</h3><div class="pf-sub"><img src="img/p_crown.png" alt=""><span>' + T.sub + '</span></div>' +
            (SERVER ? '<div class="pf-rk"><div class="pf-rank"><img src="img/p_shield.png" alt=""><span>' + T.rank + ": <b>" + String(user.rating) + '</b></span></div><i class="pf-rd">RD \u00b1' + rd + "</i></div>" : "") + "</div></div>" +
            '<div class="pf-stats">' + st("p_trophy.png", w, T.w) + st("p_swords.png", l, T.l) + st("p_layers.png", d, T.d) + st("p_chart.png", String(pct) + (fa ? "٪" : "%"), T.p) + "</div>" +
            '<div class="pf-lvl"><div class="pf-lv"><img src="img/p_level.png" alt=""><span><small>' + T.lv + "</small><b>" + String(lvl) + '</b></span></div>' +
            '<div class="pf-bar"><small>' + T.prog + " " + String(lvl + 1) + '</small><i><u style="width:' + cur + '%"></u></i><em>' + String(cur) + " / 100 XP</em></div>" +
            '<div class="pf-tag"><b>' + T.tag + "</b><span>" + T.tag2 + '</span><img src="img/p_dia.png" alt=""></div></div>' +
            '<div class="pf-sk"><div class="pf-skh"><i class="gl" style="--ic:var(--i-star)"></i>' + T.sk + '</div><div class="pf-skg">' +
            '<button type="button" id="prf-sk" class="pf-card" data-skin="' + sk + '"><b>' + skName + ' X</b><i class="sk-px"></i><span class="pf-ok">' + T.eq + '</span></button>' +
            '<button type="button" id="prf-sk2" class="pf-card" data-skin="' + sk + '"><b>' + skName + ' O</b><i class="sk-po"></i><span class="pf-ok">' + T.eq + '</span></button>' +
            '<button type="button" id="prf-sk3" class="pf-card shop"><b>' + T.shop + '</b><img src="img/p_board.png" alt=""><span class="pf-ok"><img src="img/gem.png" alt="">' + T.shopS + "</span></button></div></div>" +
            '<details class="pf-edit"><summary>' + T.edit + "</summary>" +
            '<div class="acc-label">' + tr("accAvatar") + '</div><div class="acc-avs">' + avs + "</div>" +
            (SERVER ? '<div class="acc-actions acc-photo"><button type="button" id="acc-photo" data-icon="image">' + tr("accPhotoUp") + "</button>" + (user.ph ? '<button type="button" id="acc-photo-del" data-icon="trash">' + tr("accPhotoDel") + "</button>" : "") + '</div><input type="file" id="acc-photo-file" accept="image/*" class="hidden"><p class="acc-hint" id="acc-photo-msg" style="margin:4px 0 0"></p>' : "") +
            '<div class="acc-actions"><button type="button" id="acc-logout" data-icon="logout">' + tr("accLogout") + "</button></div>" +
            (SERVER ? '<button type="button" class="acc-link danger" id="acc-delete" data-icon="trash">' + tr("accDelete") + "</button>" : "") + "</details>" +
            '<nav class="pf-nav"><button type="button" id="prf-set"><i class="gl" style="--ic:var(--i-bolt)"></i>' + (fa ? "تنظیمات" : "Settings") + '</button><button type="button" id="prf-fr"><i class="gl" style="--ic:var(--i-users)"></i>' + T.fr + '</button>' +
            '<button type="button" id="prf-home" class="home"><span class="hb"><i class="gl" style="--ic:var(--i-home)"></i></span>' + T.home + '</button><button type="button" id="prf-hist"><i class="gl" style="--ic:var(--i-clock)"></i>' + (fa ? "\u062a\u0627\u0631\u06cc\u062e\u0686\u0647" : "History") + '</button><button type="button" id="prf-lb"><i class="gl" style="--ic:var(--i-trophy)"></i>' + T.lb + "</button></nav>";
    }

    window.accountRefreshProfile = function () { if (user && $("account-overlay").classList.contains("prf")) renderOverlay(); };

    function renderOverlay() {
        var box = $("account-overlay-box") || (overlay("account-overlay"), $("account-overlay-box"));
        var h;
        if (user) {
            var avs = AVATARS.map(function (a, i) {
                return '<button type="button" data-av="' + i + '" class="' + (i === user.avatar ? "on" : "") + '" aria-label="' + tr("accAvatar") + " " + (i + 1) + '">' + avatarHTML(i) + "</button>";
            }).join("");
            h = profileHTML(avs) + (SERVER ? emailBlockHTML() : "");
        } else {
            h = '<h2 data-icon="user">' + tr("accTitle") + "</h2>" +
                '<div class="acc-tabs"><button type="button" data-tab="login" class="' + (tab === "login" ? "on" : "") + '">' + tr("accLogin") + '</button><button type="button" data-tab="signup" class="' + (tab === "signup" ? "on" : "") + '">' + tr("accSignup") + "</button></div>" +
                '<form id="acc-form" novalidate>' +
                '<label class="acc-field"><span>' + tr("accUsername") + '</span><input id="acc-user" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="16" placeholder="' + esc(tr("accUsernamePh")) + '"></label>' +
                '<label class="acc-field"><span>' + tr("accPassword") + '</span><input id="acc-pass" type="password" autocomplete="' + (tab === "login" ? "current-password" : "new-password") + '" maxlength="64" placeholder="' + esc(tr("accPasswordPh")) + '"></label>' +
                '<p class="acc-err" id="acc-err" role="alert">' + (errKey ? tr(errKey) : "") + "</p>" +
                '<div class="acc-actions"><button type="submit" id="acc-submit" data-icon="' + (tab === "login" ? "user" : "check") + '">' + tr(tab === "login" ? "accLogin" : "accSignup") + "</button></div></form>" +
                (SERVER && tab === "login" ? '<button type="button" class="acc-link" id="acc-forgot">' + tx("فراموشی رمز", "Forgot password") + "</button>" : "") +
                '<button type="button" class="acc-link" id="acc-close">' + tr("accGuest") + "</button>" +
                '<p class="acc-hint">' + tr(SERVER ? "accHintServer" : "accHintLocal") + "</p>";
        }
        $("account-overlay").classList.toggle("prf", !!user);
        box.innerHTML = h;
    }

    // --- رتبه‌بندی ---
    function isFa() { return (document.documentElement.lang || "fa").indexOf("fa") === 0; }
    function fnum(n) { return isFa() ? Number(n).toLocaleString("fa-IR", { useGrouping: false }) : String(n); }
    function openLeaderboard() {
        open("lb-overlay", function () {
            $("lb-overlay-box").innerHTML = '<div class="lbx"><button type="button" class="lbx-back" data-close="lb-overlay" aria-label="' + tr("accClose") + '"><i class="gl" style="--ic:var(--i-chevron)"></i></button><div class="lbx-head">' + (isFa() ? '<img class="lbx-hero" alt="' + esc(tr("lbHead")) + '" src="img/lb-head.png">' : '<i class="gl lbx-cup" style="--ic:var(--i-trophy)"></i><h2 class="lbx-title">' + tr("lbHead") + '</h2><div class="lbx-sub">' + tr("lbGame") + "</div>") + '</div><div class="lbx-chip" id="lbx-chip"></div><div id="lb-list" class="lb-list"><p class="acc-hint">' + tr("lbLoading") + '</p></div></div>';
        });
        // اگه سرور نیست یا نت قطعه، پیام درست نشون داده می‌شه (نه «هیچ کس تو جدول نیست»)
        var lbFail = function (key) { var el = $("lb-list"); if (el) el.innerHTML = '<p class="acc-err">' + tr(key) + "</p>"; };
        var lbKey = function () { return navigator.onLine === false ? "lbOffline" : "lbError"; };
        (SERVER ? api("/api/leaderboard") : Promise.reject({ key: "lbNeedServer" })).then(function (r) {
            var el = $("lb-list");
            if (!el) return;
            if (!r.ok || !r.j || !Array.isArray(r.j.top)) return lbFail(lbKey());   // جواب خراب یا صفحه‌ی آفلاین کش‌شده
            var top = r.j.top || [];
            var chip = $("lbx-chip");
            if (chip && user && r.j.me) { chip.innerHTML = ico("flame") + "<span>" + tr("lbYourPts") + ": <b>" + fnum(r.j.me.r) + "</b></span>"; chip.classList.add("on"); }
            var titles = ["lbT1", "lbT2", "lbT3"], ics = ["crown", "medal", "medal"];
            var rows = top.map(function (x, i) {
                var mine = user && x.n.toLowerCase() === user.name.toLowerCase();
                var g = x.w + x.l + x.d, wr = g ? Math.round(100 * x.w / g) : 0;
                if (i < 3) {
                    return '<div class="lbx-top t' + (i + 1) + (mine ? " me" : "") + '">' + (i === 0 ? '<span class="lbx-medal"><img alt="1" src="img/crown.png"></span>' : '<span class="lbx-medal"><img alt="' + (i + 1) + '" src="img/m' + (i + 1) + '.png"></span>') + avatarHTML(x.a, true, false, x.n, x.ph) +
                        '<span class="lbx-info"><span class="nm">' + esc(x.n) + '</span><span class="lbx-tag">' + tr(titles[i]) + '</span></span><span class="lbx-sc"><small>' + tr("lbPts") + "</small><b>" + x.r + "</b><small>" + tr("lbWinRate") + " <bdi dir=\"ltr\">" + wr + "%</bdi></small></span></div>";
                }
                return '<div class="lbx-row' + (mine ? " me" : "") + '"><span class="lbx-rk"><b>' + (i + 1) + "</b></span>" + avatarHTML(x.a, false, true, x.n, x.ph) + '<span class="nm">' + esc(x.n) + '</span><span class="lbx-sc2"><small>' + tr("lbPts") + "</small><b>" + x.r + '</b></span><span class="lbx-w">' + x.w + "W</span></div>";
            }).join("");
            var foot = "";
            if (user && r.j.me) foot = '<div class="lbx-you"><span class="lbx-rk big"><b>' + r.j.me.rank + "</b></span>" + avatarHTML(user.avatar, true, false, user.name, user.ph) + '<span class="lbx-info"><span class="lbx-yr">' + tr("lbYou").replace("{r}", fnum(r.j.me.rank)) + "</span><span>" + tr("lbPts") + " <b>" + r.j.me.r + "</b></span></span>" + (r.j.me.gap > 0 ? '<span class="lbx-gap"><small>' + tr("lbNext") + "</small><b>+" + fnum(r.j.me.gap) + "</b><small>" + tr("lbPts") + "</small></span>" : "") + "</div>";
            else if (user) foot = '<p class="lb-me">' + tr("lbNoGames") + "</p>";
            else foot = '<p class="lb-me">' + tr("lbGuestHint") + '</p><div class="acc-actions"><button type="button" class="ok" data-signup="1">' + tr("nudgeCta") + "</button></div>";
            el.innerHTML = (rows || '<p class="acc-hint">' + tr("lbEmpty") + "</p>") + foot + '<p class="lbx-note">' + tr("lbNote") + "</p>";
        }).catch(function (e) { lbFail(e && e.key === "lbNeedServer" ? "lbNeedServer" : lbKey()); });
    }

    // --- دوستان ---
    function renderFriends() {
        var box = $("friends-overlay-box");
        if (!box || !isOpen("friends-overlay")) return;
        var keep = $("fr-input"), val = keep ? keep.value : "", had = keep && document.activeElement === keep;
        var h = '<h2 data-icon="users">' + tr("frTitle") + "</h2>";
        if (!user) {
            h += '<p class="acc-hint">' + tr("frNeedLogin") + '</p><div class="acc-actions"><button type="button" id="fr-login" data-icon="user">' + tr("accLogin") + '</button><button type="button" data-close="friends-overlay">' + tr("accClose") + "</button></div>";
            box.innerHTML = h; return;
        }
        var S = social.state;
        if (!social.ok) h += '<p class="acc-hint">' + tr("frConnecting") + "</p>";
        h += '<form id="fr-form" class="fr-add"><input id="fr-input" type="text" maxlength="16" autocapitalize="none" spellcheck="false" autocomplete="off" placeholder="' + esc(tr("frAddPh")) + '"><button type="submit" data-icon="userplus" aria-label="' + esc(tr("frAddBtn")) + '"></button></form>';
        if (S.incoming.length) {
            h += '<div class="acc-label">' + tr("frIncoming") + "</div>" + S.incoming.map(function (x) {
                return '<div class="fr-row">' + avatarHTML(x.a, false, true, x.u, x.ph) + '<span class="nm">' + esc(x.u) + '</span><button type="button" class="ok" data-fa="friend-accept" data-u="' + esc(x.u) + '">' + tr("frAccept") + '</button><button type="button" data-fa="friend-decline" data-u="' + esc(x.u) + '">' + tr("frDecline") + "</button></div>";
            }).join("");
        }
        h += '<div class="acc-label">' + tr("frList") + "</div>";
        h += S.friends.length ? S.friends.map(function (x) {
            return '<div class="fr-row">' + avatarHTML(x.a, false, true, x.u, x.ph) + '<span class="nm">' + esc(x.u) + '<small class="' + (x.on ? "on" : "") + '"><i class="dot"></i>' + tr(x.on ? "frOnline" : "frOffline") + (!x.on && x.s ? " · " + (FA ? "آخرین حضور " : "last seen ") + new Date(x.s).toLocaleString(FA ? "fa-IR" : "en-US") : "") + " · " + x.r + "</small></span>" +
                (x.on ? '<button type="button" class="ok" data-invite="' + esc(x.u) + '" data-icon="swords">' + tr("frInvite") + "</button>" : "") +
                '<button type="button" class="ic-btn" data-fa="friend-remove" data-u="' + esc(x.u) + '" aria-label="' + esc(tr("frRemove")) + '" data-icon="close"></button></div>';
        }).join("") : '<p class="acc-hint">' + tr("frEmpty") + "</p>";
        if (S.outgoing.length) {
            h += '<div class="acc-label">' + tr("frOutgoing") + "</div>" + S.outgoing.map(function (u) {
                return '<div class="fr-row"><span class="nm">' + esc(u) + '</span><button type="button" data-fa="friend-cancel" data-u="' + esc(u) + '">' + tr("frCancel") + "</button></div>";
            }).join("");
        }
        h += '<div class="acc-actions" style="margin-top:12px"><button type="button" data-close="friends-overlay">' + tr("accClose") + "</button></div>";
        box.innerHTML = h;
        var ni = $("fr-input");
        if (ni) { ni.value = val; if (had) ni.focus(); }
    }
    function openFriends() { open("friends-overlay", function () {}); renderFriends(); }

    // --- دعوت دریافتی ---
    function onInvite(m) {
        if (!NAME_RE.test(String(m.from)) || !/^[A-Z0-9]{5}$/.test(String(m.room))) return;
        if (typeof window.onlineBusy === "function" && window.onlineBusy()) {
            socialSend({ k: "invite-decline", u: m.from, why: "busy" });
            return;
        }
        var box = (overlay("invite-overlay"), $("invite-overlay-box"));
        box.innerHTML = avatarHTML(m.a, true, false, m.from, m.ph) + '<h3 style="margin:12px 0 4px">' + esc(tr("frInviteTitle").replace("{p}", m.from)) + '</h3><div class="acc-actions" style="margin-top:14px"><button type="button" class="ok" id="inv-accept" data-icon="swords">' + tr("frJoin") + '</button><button type="button" id="inv-decline">' + tr("frDecline") + "</button></div>";
        box.dataset.from = m.from; box.dataset.room = m.room;
        $("invite-overlay").classList.remove("hidden");
        clearTimeout(inviteTimer);
        inviteTimer = setTimeout(function () { close("invite-overlay"); }, 60000);
    }

    // ---------- تشویق مهمان‌ها به ساخت حساب ----------
    var NUDGE_KEY = "ttt_nudge_v1", NUDGE_PAUSE = 3 * 864e5, guestGames = 0, sheetShown = false;
    function nudgeSnoozed() { var t0 = ls(NUDGE_KEY); return t0 && Date.now() - t0 < NUDGE_PAUSE; }
    function snooze() { ls(NUDGE_KEY, Date.now()); }
    function goSignup() {
        ["lb-overlay", "friends-overlay"].forEach(close);
        tab = "signup"; errKey = "";
        open("account-overlay", renderOverlay);
        var u = $("acc-user"); if (u) u.focus();
    }
    function feats() {
        var f = [["nudgeF1", "check"]];
        if (SERVER) f.push(["nudgeF2", "trophy"], ["nudgeF3", "users"], ["nudgeF4", "message"]);
        return f;
    }
    function renderNudge() {
        var host = $("mode-menu");
        if (!host) return;
        var n = $("acc-nudge");
        if (!n) {
            n = document.createElement("div");
            n.id = "acc-nudge";
            host.parentNode.insertBefore(n, host);
        }
        n.innerHTML = '<div class="nd-title">' + ico("userplus") + "<span>" + tr("nudgeTitle") + "</span></div>" +
            '<ul class="nd-list">' + feats().map(function (f) { return "<li>" + ico(f[1]) + "<span>" + tr(f[0]) + "</span></li>"; }).join("") + "</ul>" +
            '<div class="nd-actions"><button type="button" id="nd-go" class="ok">' + tr("nudgeCta") + '</button><button type="button" id="nd-later">' + tr("nudgeLater") + "</button></div>";
    }
    function updateNudge() {
        var n = $("acc-nudge"), host = $("mode-menu");
        var show = !user && host && !host.classList.contains("hidden") && !nudgeSnoozed();
        if (show && !n) { renderNudge(); n = $("acc-nudge"); }
        if (n) n.classList.toggle("hidden", !show);
    }
    function showSheet() {
        if (user || sheetShown || nudgeSnoozed()) return;
        sheetShown = true;
        var s = $("nudge-sheet");
        if (!s) { s = document.createElement("div"); s.id = "nudge-sheet"; document.body.appendChild(s); }
        s.innerHTML = '<div class="nd-title">' + ico("trophy") + "<span>" + tr("nudgeSheetTitle") + "</span></div><p>" + tr("nudgeSheetText") +
            '</p><div class="nd-actions"><button type="button" id="ns-go" class="ok">' + tr("nudgeCta") + '</button><button type="button" id="ns-later">' + tr("nudgeLater") + "</button></div>";
        s.classList.add("show");
    }
    function hideSheet() { var s = $("nudge-sheet"); if (s) s.classList.remove("show"); }

    function renderAll() {
        if ($("acc-nudge")) renderNudge();
        renderCard(); renderBadge();
        if (isOpen("account-overlay")) renderOverlay();
        if (isOpen("friends-overlay")) renderFriends();
    }

    function setUser(u) {
        user = u; persist(); busy = false; errKey = "";
        renderCard(); renderOverlay();
        if (SERVER) connectSocial();
    }
    function logout(silent) {
        var tk = token;
        // آخرین الماس‌ها قبل از پاک شدن محلی به سرور می‌رسه؛ بعدش خروج از نشست
        var flush = (SERVER && tk && user && !silent && window.skinsSnapshot) ? api("/api/skins", "POST", { d: window.skinsSnapshot() }).catch(function () {}) : null;
        if (SERVER && tk && !silent) (flush || Promise.resolve()).then(function () {
            fetch(API + "/api/logout", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tk }, body: "{}" }).catch(function () {});
        });
        disconnectSocial();
        if (user && window.skinsLogout) window.skinsLogout();   // الماس و اسکین‌های این حساب از دستگاه پاک میشه
        user = null; token = null;
        persist(); renderAll(); renderOverlay();
    }

    // ---------- ایمیل بازیابی و فراموشی رمز ----------
    var FA = !(typeof lang !== "undefined" && lang === "en");
    function tx(fa, en) { return FA ? fa : en; }
    var RE_MAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;
    function emailBlockHTML() {
        var has = !!(user && user.em);
        return '<div class="acc-mail"><h3>' + tx("ایمیل بازیابی", "Recovery email") + "</h3>" +
            (has ? '<p class="acc-hint">' + tx("ایمیل بازیابی ثبت شده. با خالی کردن و ذخیره حذف میشه.", "A recovery email is set. Clear and save to remove it.") + "</p>"
                 : '<p class="acc-hint acc-warn">' + tx("ایمیل بازیابی ثبت نکردی. اگه رمزت رو فراموش کنی، راهی برای برگشتن نداری. ثبتش کن (اختیاریه).", "No recovery email yet. If you forget your password you have no way back. Add one (optional).") + "</p>") +
            '<label class="acc-field"><span>' + tx("ایمیل", "Email") + '</span><input id="acc-mail" type="email" autocomplete="email" maxlength="254" dir="ltr"></label>' +
            '<div class="acc-actions"><button type="button" id="acc-mail-save">' + tx("ذخیره", "Save") + "</button></div>" +
            '<div id="acc-mail-verify" class="hide"><label class="acc-field"><span>' + tx("کد تأیید (۶ رقمی)", "Verification code (6 digits)") + '</span><input id="acc-mail-code" type="text" inputmode="numeric" maxlength="6" dir="ltr"></label>' +
            '<div class="acc-actions"><button type="button" id="acc-mail-verify-btn">' + tx("تأیید", "Verify") + "</button></div></div>" +
            '<p class="acc-err" id="acc-mail-err" role="alert"></p></div>';
    }
    function saveEmail() {
        var v = ($("acc-mail").value || "").trim().toLowerCase(), err = $("acc-mail-err");
        if (v && !RE_MAIL.test(v)) { err.textContent = tx("ایمیل معتبر نیست", "Invalid email"); return; }
        err.textContent = "";
        api("/api/email", "POST", { e: v }).then(function (r) {
            if (r.ok && !v) { toast(tx("ایمیل حذف شد", "Email removed")); renderOverlay(); return; }
            if (r.ok && r.j.sent) { $("acc-mail-verify").classList.remove("hide"); err.textContent = tx("کد به ایمیلت فرستاده شد.", "A code was sent to your email."); return; }
            if (r.ok) { err.textContent = tx("ارسال ایمیل فعلاً در دسترس نیست.", "Email is unavailable right now."); return; }
            err.textContent = r.status === 429 ? tx("تعداد تلاش زیاد بود", "Too many attempts") : r.status === 503 ? tx("ارسال ایمیل فعلاً در دسترس نیست.", "Email is unavailable right now.") : tx("ذخیره نشد", "Not saved");
        }, function () { err.textContent = tx("اتصال برقرار نشد", "Network error"); });
    }
    function verifyEmail() {
        var code = ($("acc-mail-code").value || "").trim(), err = $("acc-mail-err");
        if (!/^\d{6}$/.test(code)) { err.textContent = tx("کد باید ۶ رقم باشه", "Code must be 6 digits"); return; }
        api("/api/email/verify", "POST", { c: code }).then(function (r) {
            if (r.ok) { toast(tx("ایمیل تأیید شد", "Email verified")); renderOverlay(); return; }
            err.textContent = tx("کد اشتباه یا منقضی شده.", "Wrong or expired code.");
        }, function () { err.textContent = tx("اتصال برقرار نشد", "Network error"); });
    }
    var rc = { name: "" };
    function rcErr(msg) { var n = $("rc-err"); if (n) n.textContent = msg; }
    function openRecover() {
        var el = $("recover-overlay");
        if (!el) {
            el = document.createElement("div"); el.id = "recover-overlay";
            el.style.cssText = "position:fixed;inset:0;z-index:600;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);padding:16px";
            el.innerHTML = '<div style="background:#0c1228;color:#fff;border:1px solid rgba(147,197,253,.4);border-radius:16px;padding:18px;max-width:360px;width:100%">' +
                '<h2 style="margin:0 0 8px;font-size:18px">' + tx("بازیابی رمز", "Reset password") + '</h2><div id="rc-body"></div>' +
                '<button type="button" class="acc-link" id="rc-close" style="margin-top:10px">' + tx("بستن", "Close") + "</button></div>";
            document.body.appendChild(el);
            el.addEventListener("click", function (e) { if (e.target === el || e.target.id === "rc-close") el.style.display = "none"; });
        }
        el.style.display = "flex";
        rcStep1();
    }
    function rcStep1() {
        $("rc-body").innerHTML = '<p class="acc-hint">' + tx("نام کاربری‌ات رو بنویس. اگه ایمیل بازیابی داشته باشی، کد اونجا میره.", "Enter your username. If you have a recovery email, the code is sent there.") + "</p>" +
            '<label class="acc-field"><span>' + tx("نام کاربری", "Username") + '</span><input id="rc-user" type="text" maxlength="16" autocapitalize="none" spellcheck="false"></label>' +
            '<div class="acc-actions"><button type="button" id="rc-send">' + tx("ارسال کد", "Send code") + '</button></div><p class="acc-err" id="rc-err" role="alert"></p>';
        $("rc-send").onclick = rcSend;
    }
    function rcSend() {
        var name = ($("rc-user").value || "").trim();
        if (!NAME_RE.test(name)) return rcErr(tr("accErrUser"));
        rc.name = name;
        $("rc-send").disabled = true;
        api("/api/recover/request", "POST", { u: name }).then(function (r) {
            $("rc-send").disabled = false;
            if (r.status === 429) return rcErr(tx("درخواست زیاد بود. ۱۵ دقیقه بعد دوباره امتحان کن.", "Too many requests. Try again in 15 minutes."));
            if (r.status === 503) return rcErr(tx("ارسال ایمیل فعلاً در دسترس نیست.", "Email is unavailable right now."));
            if (!r.ok) return rcErr(tx("خطا، دوباره امتحان کن.", "Error, try again."));
            rcStep2();
        }, function () { $("rc-send").disabled = false; rcErr(tx("اتصال برقرار نشد", "Network error")); });
    }
    function rcStep2() {
        $("rc-body").innerHTML = '<p class="acc-hint">' + tx("اگه حساب و ایمیلت درست باشن، کد فرستاده شد (۱۵ دقیقه معتبره).", "If the account and email are correct, a code was sent (valid for 15 minutes).") + "</p>" +
            '<label class="acc-field"><span>' + tx("کد ۶ رقمی", "6-digit code") + '</span><input id="rc-code" type="text" inputmode="numeric" maxlength="6" dir="ltr"></label>' +
            '<label class="acc-field"><span>' + tx("رمز جدید", "New password") + '</span><input id="rc-pass" type="password" maxlength="64" autocomplete="new-password"></label>' +
            '<div class="acc-actions"><button type="button" id="rc-go">' + tx("تغییر رمز", "Change password") + '</button></div><p class="acc-err" id="rc-err" role="alert"></p>';
        $("rc-go").onclick = rcConfirm;
    }
    function rcConfirm() {
        var code = ($("rc-code").value || "").trim(), pass = $("rc-pass").value || "";
        if (!/^\d{6}$/.test(code)) return rcErr(tx("کد باید ۶ رقم باشه", "Code must be 6 digits"));
        if (pass.length < 6) return rcErr(tr("accErrPass"));
        $("rc-go").disabled = true;
        passKey(rc.name, pass).then(function (k) { return api("/api/recover/confirm", "POST", { u: rc.name, c: code, k: k }); }).then(function (r) {
            $("rc-go").disabled = false;
            if (r.ok) { $("rc-body").innerHTML = "<p>" + tx("رمزت عوض شد. حالا با رمز جدید وارد شو.", "Password changed. Log in with the new one.") + "</p>"; return; }
            if (r.status === 429) return rcErr(tx("تلاش زیاد بود. بعداً امتحان کن.", "Too many attempts. Try later."));
            rcErr(tx("کد اشتباه یا منقضی شده.", "Wrong or expired code."));
        }, function () { $("rc-go").disabled = false; rcErr(tx("خطا در ارتباط", "Connection error")); });
    }
    document.addEventListener("click", function (e) {
        var t = e.target;
        if (!t || !t.id) return;
        if (t.id === "acc-forgot") openRecover();
        else if (t.id === "acc-mail-save") saveEmail();
        else if (t.id === "acc-mail-verify-btn") verifyEmail();
    });

    function submit() {
        if (busy) return;
        var name = ($("acc-user").value || "").trim(), pass = $("acc-pass").value || "";
        var fail = function (k) { errKey = k; $("acc-err").textContent = tr(k); };
        if (!NAME_RE.test(name)) return fail("accErrUser");
        if (!pass) return fail("accErrPassEmpty");
        if (tab === "signup" && pass.length < 6) return fail("accErrPass");
        busy = true; errKey = "";
        $("acc-err").textContent = tr("accWorking");
        $("acc-submit").disabled = true;
        backend[tab](name, pass).then(setUser, function (e) {
            busy = false;
            var s = $("acc-submit"); if (s) s.disabled = false;
            if (e && e.ban) {
                var b = e.ban, txt = tr("accErrBanned") + " " +
                    (b.until === -1 ? tr("accBannedPerm") : tr("accBannedUntil").replace("{d}", new Date(b.until).toLocaleDateString(typeof lang !== "undefined" && lang === "en" ? "en-US" : "fa-IR"))) +
                    (b.why ? " " + tr("accBannedWhy").replace("{w}", String(b.why).slice(0, 200)) : "");
                errKey = ""; $("acc-err").textContent = txt;
                return;
            }
            if (e && e.wait) { errKey = ""; $("acc-err").textContent = tr(e.key) + " " + tr("accWait").replace("{s}", e.wait); return; }
            fail(e && e.key ? e.key : "accErrServer");
        });
    }

    function deleteAccount() {
        var pass = window.prompt(tr("accDeletePrompt"));
        if (!pass) return;
        passKey(user.name, pass).then(function (k) { return api("/api/delete", "POST", { k: k }); }).then(function (r) {
            if (!r.ok) throw 0;
            logout(true);
            close("account-overlay");
        }).catch(function () { toast(tr("accDeleteFail")); });
    }

    function save() {
        if (!user) return;
        if (SERVER) api("/api/avatar", "POST", { a: user.avatar }).catch(function () {});
        else local.save();
    }

    // ---------- اتصال به بقیه‌ی بازی ----------
    window.accountPublic = function () { return user ? { n: user.name } : null; };
    accountRefresh = renderAll;
    onGameResult = function (kind) {
        if (!user) {
            // مهمان: بعد از چند بازی یه یادآوری ملایم
            if (++guestGames >= 3) setTimeout(showSheet, 1800);
            return;
        }
        if (SERVER) {
            // رتبه‌بندی فقط از بازی آنلاین با کاربر دیگه؛ سرور وقتی هر دو نفر نتیجه رو گزارش کنن حسابش می‌کنه
            if (gameMode === "online" && typeof onlineGameKey === "function") {
                var g = onlineGameKey();
                if (g && typeof opponentName === "string" && opponentName) socialSend({ k: "result", g: g, opp: opponentName, res: kind });
            }
            return;
        }
        if (kind === "win") user.stats.w++; else if (kind === "loss") user.stats.l++; else if (kind === "draw") user.stats.d++; else return;
        save(); renderCard();
    };

    function svgIcon(name) { return '<span class="ic">' + ico(name) + "</span>"; }

    function init() {
        var card = $("account-card");
        if (!card) return;
        overlay("account-overlay");
        restore();

        if (SERVER) {
            var lb = document.createElement("button");
            lb.id = "lb-row"; lb.type = "button"; lb.className = "row";
            lb.innerHTML = svgIcon("trophy") + '<span class="lb"></span>';
            var fr = document.createElement("button");
            fr.id = "friends-row"; fr.type = "button"; fr.className = "row";
            fr.innerHTML = svgIcon("users") + '<span class="lb"></span><span id="friends-badge" class="badge hidden"></span>';
            card.parentNode.insertBefore(fr, card.nextSibling);
            card.parentNode.insertBefore(lb, card.nextSibling);
            lb.addEventListener("click", openLeaderboard);
            fr.addEventListener("click", openFriends);
            setInterval(oppLoop, 400);
        }
        renderCard(); renderBadge();
        updateNudge();
        setInterval(updateNudge, 600);

        card.addEventListener("click", function () { errKey = ""; open("account-overlay", renderOverlay); var u = $("acc-user"); if (u) u.focus(); });

        document.addEventListener("click", function (e) {
            var b = e.target.closest("button");
            var ov = e.target.classList && e.target.classList.contains("acc-ov") ? e.target : null;
            if (ov) { if (ov.id === "notice-overlay") ackNotice(); else close(ov.id); return; }
            if (!b) return;
            if (b.id === "nd-go" || b.id === "ns-go" || b.dataset.signup) { hideSheet(); goSignup(); return; }
            if (b.id === "nd-later" || b.id === "ns-later") { snooze(); hideSheet(); updateNudge(); return; }
            if (b.dataset.close) { close(b.dataset.close); return; }
            if (b.closest("#account-overlay")) {
                if (b.id === "acc-close" || b.id === "prf-home") close("account-overlay");
                else if (b.id === "prf-lb") { close("account-overlay"); openLeaderboard(); }
                else if (b.id === "prf-fr") { close("account-overlay"); openFriends(); }
                else if (b.id === "prf-set") { close("account-overlay"); var so = $("settings-open"); if (so) so.click(); }
                else if (b.id === "prf-hist") { if (window.historyOpen) window.historyOpen(); }
                else if (b.id === "prf-more") { var pe = document.querySelector(".pf-edit"); if (pe) { pe.open = !pe.open; if (pe.open) pe.scrollIntoView({ block: "center" }); } }
                else if (/^prf-sk/.test(b.id)) { if (window.skinsOpen) window.skinsOpen(); }
                else if (b.id === "acc-logout") logout();
                else if (b.id === "acc-delete") deleteAccount();
                else if (b.id === "acc-photo") { var fi = $("acc-photo-file"); if (fi) fi.click(); }
                else if (b.id === "acc-photo-del") sendPhoto("");
                else if (b.dataset.tab) { tab = b.dataset.tab; errKey = ""; renderOverlay(); }
                else if (b.dataset.av !== undefined && user) { user.avatar = avatarIndex(b.dataset.av); if (user.ph) sendPhoto(""); save(); renderOverlay(); renderCard(); }
            } else if (b.closest("#friends-overlay")) {
                if (b.id === "fr-login") { close("friends-overlay"); open("account-overlay", renderOverlay); }
                else if (b.dataset.fa) socialSend({ k: b.dataset.fa, u: b.dataset.u });
                else if (b.dataset.invite) {
                    var u = b.dataset.invite;
                    var ok = typeof window.onlineInviteCreate === "function" && window.onlineInviteCreate(function (code) {
                        socialSend({ k: "invite", u: u, room: code });
                        toast(tr("frInviteSent").replace("{p}", u));
                    });
                    if (ok) { close("friends-overlay"); } else toast(tr("frInviteBusy").replace("{p}", tr("accGuestName")));
                }
            } else if (b.closest("#opp-overlay")) {
                if (b.dataset.opp) oppClick(b);
            } else if (b.closest("#notice-overlay")) {
                if (b.id === "notice-ok") ackNotice();
            } else if (b.closest("#invite-overlay")) {
                var box = $("invite-overlay-box"), from = box.dataset.from, room = box.dataset.room;
                clearTimeout(inviteTimer);
                close("invite-overlay");
                if (b.id === "inv-accept") {
                    ["friends-overlay", "lb-overlay", "account-overlay"].forEach(close);
                    var joined = typeof window.onlineJoinCode === "function" && window.onlineJoinCode(room);
                    if (!joined) socialSend({ k: "invite-decline", u: from, why: "busy" });
                } else socialSend({ k: "invite-decline", u: from, why: "no" });
            }
        });
        document.addEventListener("submit", function (e) {
            if (e.target.id === "acc-form") { e.preventDefault(); submit(); }
            else if (e.target.id === "fr-form") {
                e.preventDefault();
                var i = $("fr-input"), v = (i.value || "").trim();
                if (!NAME_RE.test(v)) { toast(tr("frErrNouser")); return; }
                socialSend({ k: "friend-add", u: v });
                i.value = "";
            }
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") ["account-overlay", "lb-overlay", "friends-overlay"].forEach(close);
        });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
