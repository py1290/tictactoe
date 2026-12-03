// حساب کاربری: ساخت حساب / ورود / پروفایل / آمار
// پیش‌فرض: حساب روی همین دستگاه ذخیره میشه (رمز با PBKDF2 هش میشه، خودش ذخیره نمیشه).
// اگه SUPABASE_URL و SUPABASE_KEY (کلید عمومی anon) رو پر کنی، حساب‌ها روی سرور و همگام میشن.
(function () {
    "use strict";

    var SUPABASE_URL = "";            // مثلاً "https://abcd1234.supabase.co"
    var SUPABASE_KEY = "";            // فقط کلید anon/public (هرگز service_role)
    var EMAIL_DOMAIN = "@players.tictactoe.app";

    var LS_ACC = "ttt_accounts_v1";
    var LS_SES = "ttt_session_v1";
    var NAME_RE = /^[A-Za-z0-9_]{3,16}$/;
    var useServer = !!(SUPABASE_URL && SUPABASE_KEY);

    var AVATARS = [
        { i: "bolt",   c: ["#38bdf8", "#6366f1"] },
        { i: "star",   c: ["#fbbf24", "#f97316"] },
        { i: "flame",  c: ["#fb7185", "#ea580c"] },
        { i: "crown",  c: ["#facc15", "#a16207"] },
        { i: "ghost",  c: ["#a78bfa", "#6d28d9"] },
        { i: "rocket", c: ["#34d399", "#0891b2"] },
        { i: "gem",    c: ["#22d3ee", "#2563eb"] },
        { i: "heart",  c: ["#f472b6", "#be123c"] }
    ];

    var user = null;                   // { name, avatar, stats:{w,l,d} }
    var tab = "login";
    var busy = false;
    var errKey = "";
    var syncTimer = null;

    function $(id) { return document.getElementById(id); }
    function tr(k) { return typeof t === "function" ? t(k) : k; }
    function ls(k, v) {
        try {
            if (v === undefined) return JSON.parse(localStorage.getItem(k));
            if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v));
        } catch (e) {}
        return null;
    }
    function cleanStats(s) {
        s = s || {};
        function n(x) { x = parseInt(x, 10); return x > 0 ? Math.min(x, 1e6) : 0; }
        return { w: n(s.w), l: n(s.l), d: n(s.d) };
    }
    function avatarIndex(a) { a = parseInt(a, 10); return a >= 0 && a < AVATARS.length ? a : 0; }

    function avatarHTML(idx, big) {
        if (idx === null) return '<span class="av guest' + (big ? " big" : "") + '"><i class="gl" style="--ic:var(--i-user)"></i></span>';
        var a = AVATARS[avatarIndex(idx)];
        return '<span class="av' + (big ? " big" : "") + '" style="background:linear-gradient(135deg,' + a.c[0] + "," + a.c[1] +
            ')"><i class="gl" style="--ic:var(--i-' + a.i + ')"></i></span>';
    }

    // ---------- هش رمز (فقط حالت محلی) ----------
    function toHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
    function fromHex(h) { var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
    function hashPass(pass, saltHex) {
        var c = window.crypto && window.crypto.subtle;
        if (!c) return Promise.reject({ key: "accErrCrypto" });
        var enc = new TextEncoder().encode(pass);
        return c.importKey("raw", enc, "PBKDF2", false, ["deriveBits"]).then(function (k) {
            return c.deriveBits({ name: "PBKDF2", salt: fromHex(saltHex), iterations: 150000, hash: "SHA-256" }, k, 256);
        }).then(toHex);
    }
    function randomSalt() {
        var a = new Uint8Array(16);
        window.crypto.getRandomValues(a);
        return toHex(a);
    }

    // ---------- حالت محلی ----------
    var local = {
        signup: function (name, pass) {
            var db = ls(LS_ACC) || {};
            var key = name.toLowerCase();
            if (db[key]) return Promise.reject({ key: "accErrTaken" });
            if (!window.crypto || !window.crypto.getRandomValues) return Promise.reject({ key: "accErrCrypto" });
            var salt = randomSalt();
            return hashPass(pass, salt).then(function (h) {
                db = ls(LS_ACC) || {};
                if (db[key]) throw { key: "accErrTaken" };
                db[key] = { name: name, salt: salt, hash: h, avatar: 0, stats: { w: 0, l: 0, d: 0 } };
                ls(LS_ACC, db);
                return { name: name, avatar: 0, stats: { w: 0, l: 0, d: 0 } };
            });
        },
        login: function (name, pass) {
            var db = ls(LS_ACC) || {};
            var rec = db[name.toLowerCase()];
            if (!rec) return Promise.reject({ key: "accErrBad" });
            return hashPass(pass, rec.salt).then(function (h) {
                if (h !== rec.hash) throw { key: "accErrBad" };
                return { name: rec.name, avatar: avatarIndex(rec.avatar), stats: cleanStats(rec.stats) };
            });
        },
        save: function () {
            var db = ls(LS_ACC) || {};
            var rec = user && db[user.name.toLowerCase()];
            if (!rec) return;
            rec.avatar = user.avatar;
            rec.stats = user.stats;
            ls(LS_ACC, db);
        }
    };

    // ---------- حالت سرور (Supabase Auth) ----------
    var tokens = null;                 // { access, refresh, exp }
    function api(path, method, body, bearer) {
        return fetch(SUPABASE_URL.replace(/\/+$/, "") + path, {
            method: method,
            headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + (bearer || SUPABASE_KEY) },
            body: body ? JSON.stringify(body) : undefined
        }).then(function (r) {
            return r.json().then(function (j) { return { ok: r.ok, status: r.status, j: j || {} }; },
                                 function () { return { ok: r.ok, status: r.status, j: {} }; });
        }, function () { throw { key: "accErrNetwork" }; });
    }
    function serverError(r) {
        var m = String((r.j && (r.j.msg || r.j.message || r.j.error_description || r.j.error)) || "").toLowerCase();
        if (r.status === 429) return { key: "accErrRate" };
        if (r.status >= 500) return { key: "accErrServer" };
        if (m.indexOf("already") >= 0 || m.indexOf("registered") >= 0) return { key: "accErrTaken" };
        if (m.indexOf("invalid login") >= 0 || m.indexOf("credentials") >= 0) return { key: "accErrBad" };
        if (m.indexOf("password") >= 0) return { key: "accErrPass" };
        if (m.indexOf("email") >= 0) return { key: "accErrEmail" };
        return { key: "accErrServer" };
    }
    function fromSession(j) {
        if (!j || !j.access_token || !j.user) return null;
        tokens = { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
        var md = j.user.user_metadata || {};
        return { name: md.username || "", avatar: avatarIndex(md.avatar), stats: cleanStats(md.stats) };
    }
    var remote = {
        signup: function (name, pass) {
            return api("/auth/v1/signup", "POST", {
                email: name.toLowerCase() + EMAIL_DOMAIN, password: pass,
                data: { username: name, avatar: 0, stats: { w: 0, l: 0, d: 0 } }
            }).then(function (r) {
                if (!r.ok) throw serverError(r);
                var u = fromSession(r.j);
                if (!u) throw { key: "accErrConfirm" };
                return u;
            });
        },
        login: function (name, pass) {
            return api("/auth/v1/token?grant_type=password", "POST", { email: name.toLowerCase() + EMAIL_DOMAIN, password: pass })
                .then(function (r) {
                    if (!r.ok) throw serverError(r);
                    return fromSession(r.j);
                });
        },
        save: function () {
            clearTimeout(syncTimer);
            syncTimer = setTimeout(function () {
                if (!user || !tokens) return;
                ensureToken().then(function () {
                    return api("/auth/v1/user", "PUT", { data: { avatar: user.avatar, stats: user.stats } }, tokens.access);
                }).catch(function () {});
            }, 1500);
        }
    };
    function ensureToken() {
        if (!tokens) return Promise.reject();
        if (tokens.exp - Date.now() > 60000) return Promise.resolve();
        return api("/auth/v1/token?grant_type=refresh_token", "POST", { refresh_token: tokens.refresh }).then(function (r) {
            if (!r.ok) throw { key: "accErrBad" };
            fromSession(r.j);
            persistSession();
        });
    }
    var backend = useServer ? remote : local;

    function persistSession() {
        if (!user) { ls(LS_SES, null); return; }
        ls(LS_SES, { server: useServer, name: user.name, tokens: useServer ? tokens : null });
    }
    function restoreSession() {
        var s = ls(LS_SES);
        if (!s || !s.name || s.server !== useServer) return;
        if (useServer) {
            if (!s.tokens || !s.tokens.refresh) return;
            tokens = s.tokens;
            user = { name: String(s.name), avatar: 0, stats: { w: 0, l: 0, d: 0 } };
            ensureToken().then(function () {
                return api("/auth/v1/user", "GET", null, tokens.access);
            }).then(function (r) {
                if (!r.ok) throw 0;
                var md = (r.j && r.j.user_metadata) || {};
                user = { name: md.username || user.name, avatar: avatarIndex(md.avatar), stats: cleanStats(md.stats) };
                renderAll();
            }).catch(function () { /* آفلاین: با اطلاعات قبلی می‌مونیم */ });
        } else {
            var rec = (ls(LS_ACC) || {})[String(s.name).toLowerCase()];
            if (rec) user = { name: rec.name, avatar: avatarIndex(rec.avatar), stats: cleanStats(rec.stats) };
        }
    }

    // ---------- رابط ----------
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

    function renderCard() {
        var card = $("account-card");
        if (!card) return;
        var sub = user ? tr("accStatsSub").replace("{w}", user.stats.w).replace("{l}", user.stats.l) : tr("accGuestSub");
        card.innerHTML = avatarHTML(user ? user.avatar : null) +
            '<span class="ac-text"><span class="ac-name">' + esc(user ? user.name : tr("accGuestName")) + '</span><span class="ac-sub">' + esc(sub) + "</span></span>" +
            '<i class="gl ac-go" style="--ic:var(--i-chevron)"></i>';
    }

    function renderOverlay() {
        var box = $("account-box");
        if (!box) return;
        var h;
        if (user) {
            var avs = AVATARS.map(function (a, i) {
                return '<button type="button" data-av="' + i + '" class="' + (i === user.avatar ? "on" : "") + '" aria-label="' + tr("accAvatar") + " " + (i + 1) + '">' + avatarHTML(i) + "</button>";
            }).join("");
            h = '<h2 data-icon="user">' + tr("accTitle") + "</h2>" +
                avatarHTML(user.avatar, true) +
                '<h3 style="margin:10px 0 2px">' + esc(user.name) + "</h3>" +
                '<span class="acc-badge">' + tr(useServer ? "accOnServer" : "accOnDevice") + "</span>" +
                '<div class="acc-stats"><div><b>' + user.stats.w + "</b><small>" + tr("accWins") + "</small></div><div><b>" + user.stats.l + "</b><small>" + tr("accLosses") + "</small></div><div><b>" + user.stats.d + "</b><small>" + tr("accDraws") + "</small></div></div>" +
                '<div class="acc-label">' + tr("accAvatar") + '</div><div class="acc-avs">' + avs + "</div>" +
                '<div class="acc-actions"><button type="button" id="acc-logout" data-icon="logout">' + tr("accLogout") + '</button><button type="button" id="acc-close">' + tr("accClose") + "</button></div>";
        } else {
            h = '<h2 data-icon="user">' + tr("accTitle") + "</h2>" +
                '<div class="acc-tabs"><button type="button" data-tab="login" class="' + (tab === "login" ? "on" : "") + '">' + tr("accLogin") + '</button><button type="button" data-tab="signup" class="' + (tab === "signup" ? "on" : "") + '">' + tr("accSignup") + "</button></div>" +
                '<form id="acc-form" novalidate>' +
                '<label class="acc-field"><span>' + tr("accUsername") + '</span><input id="acc-user" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="16" placeholder="' + esc(tr("accUsernamePh")) + '"></label>' +
                '<label class="acc-field"><span>' + tr("accPassword") + '</span><input id="acc-pass" type="password" autocomplete="' + (tab === "login" ? "current-password" : "new-password") + '" maxlength="64" placeholder="' + esc(tr("accPasswordPh")) + '"></label>' +
                '<p class="acc-err" id="acc-err" role="alert">' + (errKey ? tr(errKey) : "") + "</p>" +
                '<div class="acc-actions"><button type="submit" id="acc-submit" data-icon="' + (tab === "login" ? "user" : "check") + '">' + tr(tab === "login" ? "accLogin" : "accSignup") + "</button></div></form>" +
                '<button type="button" class="acc-link" id="acc-close">' + tr("accGuest") + "</button>" +
                '<p class="acc-hint">' + tr(useServer ? "accHintServer" : "accHintLocal") + "</p>";
        }
        box.innerHTML = h;
    }

    function renderAll() { renderCard(); if (!$("account-overlay").classList.contains("hidden")) renderOverlay(); }
    function openOverlay() { errKey = ""; renderOverlay(); $("account-overlay").classList.remove("hidden"); var u = $("acc-user"); if (u) u.focus(); }
    function closeOverlay() { $("account-overlay").classList.add("hidden"); }

    function setUser(u) {
        user = u;
        persistSession();
        busy = false;
        errKey = "";
        renderCard();
        renderOverlay();
    }

    function submit() {
        if (busy) return;
        var name = ($("acc-user").value || "").trim();
        var pass = $("acc-pass").value || "";
        var fail = function (k) { errKey = k; $("acc-err").textContent = tr(k); };
        if (!NAME_RE.test(name)) return fail("accErrUser");
        if (!pass) return fail("accErrPassEmpty");
        if (tab === "signup" && pass.length < 6) return fail("accErrPass");
        busy = true;
        errKey = "";
        $("acc-err").textContent = tr("accWorking");
        $("acc-submit").disabled = true;
        backend[tab](name, pass).then(setUser, function (e) {
            busy = false;
            var s = $("acc-submit"); if (s) s.disabled = false;
            fail(e && e.key ? e.key : "accErrServer");
        });
    }

    function logout() {
        user = null; tokens = null;
        persistSession();
        renderCard(); renderOverlay();
    }

    function save() { if (user) { backend.save(); } }

    // ---------- اتصال به بقیه‌ی بازی ----------
    window.accountPublic = function () { return user ? { n: user.name } : null; };
    accountRefresh = renderAll;
    onGameResult = function (kind) {
        if (!user) return;
        if (kind === "win") user.stats.w++;
        else if (kind === "loss") user.stats.l++;
        else if (kind === "draw") user.stats.d++;
        else return;
        save();
        renderCard();
    };

    function init() {
        var overlay = $("account-overlay");
        if (!overlay) return;
        restoreSession();
        renderCard();

        $("account-card").addEventListener("click", openOverlay);
        overlay.addEventListener("click", function (e) {
            if (e.target === overlay) return closeOverlay();
            var b = e.target.closest("button");
            if (!b) return;
            if (b.id === "acc-close") closeOverlay();
            else if (b.id === "acc-logout") logout();
            else if (b.dataset.tab) { tab = b.dataset.tab; errKey = ""; renderOverlay(); }
            else if (b.dataset.av !== undefined && user) { user.avatar = avatarIndex(b.dataset.av); save(); renderOverlay(); renderCard(); }
        });
        overlay.addEventListener("submit", function (e) { e.preventDefault(); submit(); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeOverlay(); });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
