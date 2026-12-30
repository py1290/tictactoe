// ============================================================
// بازی آنلاین (سرور واسط WebSocket، یا PeerJS/WebRTC به‌عنوان جایگزین)
//   • ساخت اتاق با کد ۵ حرفی + لینک دعوت
//   • ورود با کد
//   • پیدا کردن حریف تصادفی (بدون سرور اختصاصی)
//
// چطوری کار می‌کنه؟
//   بازیکن‌ها مستقیم (peer-to-peer) به هم وصل می‌شن و فقط «حرکت‌ها» رد و بدل میشه.
//   سرور رایگان PeerJS فقط برای آشنا کردن دو نفر با هم لازمه، بعدش بازی بین خودشونه.
//   هر دو طرف قوانین بازی رو جدا اجرا می‌کنن (script.js) و حرکت حریف چک میشه.
//
// این فایل بعد از script.js لود میشه و توابع خالی اون رو جایگزین می‌کنه.
// ============================================================
(function () {
    "use strict";

    // ---------- تنظیمات ----------
    var SHARE_URL = "https://py1290.github.io/tictactoe/";   // آدرس سایت (برای لینک دعوت)
    var ID_PREFIX = "ttt-py1290-";                            // پیشوند شناسه‌ها روی سرور PeerJS
    var CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";    // بدون 0 O 1 I L تا اشتباه خونده نشه
    var CODE_LENGTH = 5;
    var QUEUE_SLOTS = 6;           // تعداد «صف‌های» حریف تصادفی
    var OPEN_TIMEOUT = 12000;      // صبر برای وصل شدن به سرور PeerJS
    var DIAL_TIMEOUT = 15000;      // صبر برای وصل شدن به اتاق دوست
    var SLOT_TIMEOUT = 6000;       // صبر برای هر صف در جستجوی تصادفی
    var JOIN_CONFIRM_TIMEOUT = 8000;
    var BOT_MIN = 8000, BOT_MAX = 10000;   // بین این دو مدت (تصادفی) اگه کسی وصل نشد، یه حریف خودکار میاد
    // ۵ حریف خودکار با اسم و سطح مشخص؛ ۲ تاشون ضعیف‌ترن (متوسط) و ۳ تا سخت
    var BOTS = [
        { n: "Sara_k", l: "medium", a: 9 },
        { n: "Ali_99", l: "hard", a: 8 },
        { n: "Neda24", l: "medium", a: 14 },
        { n: "Reza_T", l: "hard", a: 10 },
        { n: "Mani_07", l: "hard", a: 8 }
    ];
    var RECHECK_EVERY = 8000;
    var PING_EVERY = 4000;
    var DEAD_AFTER = 16000;        // بدون هیچ پیامی تا این مدت = ارتباط قطع شده
    // فایل کتابخانه: اول کنار بازی، بعد از CDN (برای وقتی که فایل محلی نیست)
    var PEER_SOURCES = [
        "relay-peer.js",            // سرور واسط خودمون (اگه آدرسش توی فایل تنظیم شده باشه)
        "peerjs.min.js",
        "https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js",
        "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js",
    ];

    // ---------- عناصر صفحه ----------
    function $(id) { return document.getElementById(id); }
    var el = {
        modeMenu: $("mode-menu"),
        difficultyMenu: $("difficulty-menu"),
        sideMenu: $("side-menu"),
        menu: $("online-menu"),
        home: $("online-home"),
        wait: $("online-wait"),
        room: $("online-room"),
        code: $("online-code"),
        msg: $("online-msg"),
        spinner: $("online-spinner"),
        input: $("onlineCode"),
        cancel: $("onlineCancel"),
        copy: $("onlineCopyLink"),
        status: $("online-status"),
    };
    // اگه HTML جدید نیست، بی‌صدا کنار می‌کشیم تا بقیه‌ی بازی خراب نشه
    if (!el.menu || !el.modeMenu || !$("modeOnline")) return;

    // ---------- وضعیت ----------
    var token = 0;                 // هر بار cleanup عوض میشه؛ callbackهای قدیمی با دیدنش نادیده گرفته میشن
    var timers = [];
    var st = fresh();
    var msgKey = null, msgErr = false;
    var statusKey = null, statusParam = null;
    var copiedUntil = 0;

    function fresh() {
        return {
            phase: "idle",         // idle | creating | joining | searching | waiting | playing | ended
            peer: null,            // پیر اصلی (میزبان اتاق یا صاحب صف)
            client: null,          // پیر کمکی برای وصل شدن به دیگران
            conn: null,
            role: null,            // host | guest
            code: null,
            slot: -1,
            rematchMe: false,
            rematchOpp: false,
            lastSeen: 0,
            pendingFail: null,
            g: null,               // شناسه‌ی بازی (برای ثبت نتیجه روی رتبه‌بندی)
            round: 0,
            bot: false,            // حریف خودکار (بدون اتصال واقعی)
        };
    }

    function later(fn, ms) {
        var id = setTimeout(fn, ms);
        timers.push(id);
        return id;
    }
    function every(fn, ms) {
        var id = setInterval(fn, ms);
        timers.push(id);
        return id;
    }

    // ---------- متن‌ها ----------
    function renderMsg() {
        if (msgKey) el.msg.textContent = t(msgKey);
        else el.msg.textContent = "";
        el.msg.classList.toggle("error", msgErr);
        el.spinner.classList.toggle("hidden", msgErr || !msgKey);
        el.cancel.textContent = msgErr ? t("onlineBack") : t("onlineCancel");
    }
    function setMsg(key, isErr) {
        msgKey = key;
        msgErr = !!isErr;
        renderMsg();
    }
    function renderStatus() {
        if (!statusKey) { el.status.textContent = ""; return; }
        el.status.textContent = t(statusKey).replace("{p}", statusParam || "");
    }
    function setStatus(key, param) {
        statusKey = key;
        statusParam = param || null;
        renderStatus();
    }
    function renderCopy() {
        var done = Date.now() < copiedUntil;
        el.copy.textContent = t("onlineCopyLink");
        var note = $("online-copied");
        if (note) { note.textContent = done ? "✓ " + t("olcCopiedNote") : ""; }
    }

    // ---------- نمایش بخش‌ها ----------
    function showHome() {
        el.modeMenu.classList.add("hidden");
        el.menu.classList.remove("hidden");
        el.home.classList.remove("hidden");
        el.wait.classList.add("hidden");
        setMsg(null);
    }
    function showWait(withRoom) {
        el.modeMenu.classList.add("hidden");
        el.menu.classList.remove("hidden");
        el.home.classList.add("hidden");
        el.wait.classList.remove("hidden");
        el.room.classList.toggle("hidden", !withRoom);
    }
    function hideOnlineMenu() {
        el.menu.classList.add("hidden");
    }

    // ---------- پاک‌سازی ----------
    // delayMs: برای رسیدن پیام «bye» قبل از بستن ارتباط
    function cleanup(delayMs) {
        token++;
        timers.forEach(function (id) { clearTimeout(id); clearInterval(id); });
        timers = [];

        var c = st.conn, p = st.peer, k = st.client;
        function closeAll() {
            try { if (c) c.close(); } catch (e) {}
            try { if (k) k.destroy(); } catch (e) {}
            try { if (p) p.destroy(); } catch (e) {}
        }
        if (delayMs) setTimeout(closeAll, delayMs); else closeAll();

        st = fresh();
        onlineAlive = false;
    }

    function fail(key) {
        cleanup();
        showWait(false);
        setMsg(key, true);
    }

    // ---------- بارگذاری کتابخانه ----------
    var libLoading = false;
    var libWaiters = [];
    function flushLib(ok) {
        var w = libWaiters;
        libWaiters = [];
        w.forEach(function (x) { if (ok) x.ok(); else x.no(); });
    }
    function withLib(ok, no) {
        if (window.Peer) { ok(); return; }
        libWaiters.push({ ok: ok, no: no });
        if (libLoading) return;
        libLoading = true;

        var i = 0;
        (function next() {
            if (window.Peer) { libLoading = false; flushLib(true); return; }
            if (i >= PEER_SOURCES.length) { libLoading = false; flushLib(false); return; }
            var s = document.createElement("script");
            s.src = PEER_SOURCES[i++];
            s.async = true;
            s.onload = next;
            s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); next(); };
            document.head.appendChild(s);
        })();
    }

    function newPeer(id) {
        return new window.Peer(id || undefined, { debug: 0 });
    }

    function errKeyFor(e) {
        var type = e && e.type;
        if (type === "webrtc") return "onlineErrTimeout";
        return "onlineErrServer";
    }

    // وقتی پیر به سرور وصل شد cb صدا زده میشه؛ اگه نشد onTimeout
    function whenOpen(peer, tok, cb, onTimeout) {
        if (peer.open) { cb(); return; }
        var done = false;
        var tm = later(function () {
            if (!done && tok === token) onTimeout();
        }, OPEN_TIMEOUT);
        peer.on("open", function () {
            done = true;
            clearTimeout(tm);
            if (tok === token) cb();
        });
    }

    // ---------- پروفایل (اسم حساب کاربری که به حریف نشون داده میشه) ----------
    var welcomeProfile = null;
    var welcomeG = null;
    function randomGid() {
        var a = new Uint8Array(6), s = "";
        if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(a);
        else for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256);
        for (var j = 0; j < a.length; j++) s += ("0" + a[j].toString(16)).slice(-2);
        return s;
    }
    function myProfile() {
        try { return typeof window.accountPublic === "function" ? window.accountPublic() : null; } catch (e) { return null; }
    }
    var oppIsBot = false, oppBotAv = null;
    window.onlineOppBot = function () { return oppIsBot; };
    window.onlineOppAvatar = function () { return oppBotAv; };
    function setOpp(p) {
        oppIsBot = !!(p && p.bot); oppBotAv = oppIsBot && typeof p.a === "number" ? p.a : null;
        opponentName = (p && typeof p.n === "string" && /^[A-Za-z0-9_]{3,16}$/.test(p.n)) ? p.n : null;
    }

    // ---------- ارسال و دریافت ----------
    function send(msg) {
        var c = st.conn;
        if (!c || !c.open) return;
        try { c.send(msg); } catch (e) {}
    }

    function attach(conn) {
        st.lastSeen = Date.now();
        conn.on("data", onData);
        conn.on("close", function () { onConnClosed(conn); });
        conn.on("error", function () { onConnClosed(conn); });
    }

    function onData(d) {
        if (!d || typeof d !== "object" || typeof d.t !== "string") return;
        st.lastSeen = Date.now();

        switch (d.t) {
            case "ping":
                break;

            case "joined":                         // میزبان: مهمان آماده‌ست
                if (st.role === "host" && st.phase !== "playing" && st.conn) {
                    setOpp(d.p);
                    startOnlineGame("X");
                }
                break;

            case "place":
            case "move":
                if (st.phase === "playing") st.moves = (st.moves || 0) + 1;
                if (st.phase === "playing" && !applyRemoteMove(d)) setStatus("onlineErrDesync");
                break;

            case "rematch":
                st.rematchOpp = true;
                if (st.rematchMe) {
                    if (st.role === "host") hostGo();
                } else {
                    setStatus("onlineOppRematch");
                }
                break;

            case "go":                             // مهمان: میزبان دست بعد رو شروع کرد
                if (st.role === "guest" && st.phase === "playing" && gameOver &&
                    (d.first === "X" || d.first === "O")) {
                    startRound(d.first);
                }
                break;

            case "chat":
                if (typeof window.chatReceive === "function") window.chatReceive(d);
                break;

            case "bye":
                opponentGone("onlineOppLeft");
                break;
        }
    }

    function onConnClosed(conn) {
        if (conn !== st.conn) return;
        if (st.phase === "playing") {
            opponentGone("onlineLost");
        } else if (st.role === "host") {
            // مهمان قبل از شروع بازی رفت: میزبان دوباره منتظر می‌مونه
            st.conn = null;
            st.role = null;
        } else if (st.phase === "joining" || st.phase === "searching") {
            fail("onlineErrTimeout");
        }
    }

    function opponentGone(key) {
        if (st.phase !== "playing") return;
        if (midGame() && typeof window.accountForfeit === "function") window.accountForfeit(key === "onlineOppLeft" ? "bye" : "claim");
        st.phase = "ended";
        onlineAlive = false;
        if (!gameOver) {
            gameOver = true;
            selectedIndex = null;
            render(null);
        } else {
            restartButton.disabled = true;     // دست تموم شده بود؛ خط برنده رو نگه می‌داریم
        }
        setStatus(key);
    }

    // ---------- شروع بازی ----------
    function startRound(first) {
        st.round++;
        st.moves = 0;
        st.rematchMe = false;
        st.rematchOpp = false;
        resetBoardState();
        startGame(first);
        setStatus("onlineYouAre", humanPlayer);
    }

    function startOnlineGame(piece, botLevel) {
        st.phase = "playing";
        st.lastSeen = Date.now();
        st.round = 1;
        st.moves = 0;
        onlineAlive = true;

        gameMode = "online";
        humanPlayer = piece;
        botPlayer = other(piece);
        setupDone = true;
        scores = { X: 0, O: 0, draw: 0 };
        lastStarter = null;

        hideOnlineMenu();
        el.modeMenu.classList.add("hidden");
        el.difficultyMenu.classList.add("hidden");
        el.sideMenu.classList.add("hidden");
        scoreboard.classList.remove("hidden");
        startPanel.classList.add("hidden");

        resetBoardState();
        updateScoreboard();
        if (botLevel) window.onlineBotSetup(botLevel);
        startGame("X");                // دست اول همیشه X شروع می‌کنه (میزبان)
        setStatus("onlineYouAre", piece);

        // ضربان: هر چند ثانیه «زنده‌ام» می‌فرسته و چک می‌کنه حریف هنوز هست
        if (!botLevel) every(function () {
            if (st.phase !== "playing") return;
            send({ t: "ping" });
            if (Date.now() - st.lastSeen > DEAD_AFTER) opponentGone("onlineLost");
        }, PING_EVERY);
    }

    function hostGo() {
        var first = computeNextStarter() || "X";
        send({ t: "go", first: first });
        startRound(first);
    }

    function requestRematch() {
        if (st.phase !== "playing" || !gameOver || !onlineAlive) return;
        if (st.bot) { startRound(computeNextStarter() || "X"); return; }
        st.rematchMe = true;
        send({ t: "rematch" });
        if (st.rematchOpp && st.role === "host") hostGo();
        else setStatus("onlineWaitRematch");
    }

    // ---------- میزبان: پذیرفتن مهمان ----------
    function onIncoming(conn) {
        var tok = token;
        conn.on("open", function () {
            if (tok !== token) { try { conn.close(); } catch (e) {} return; }

            // اتاق پره: به مهمان دوم می‌گیم و قطع می‌کنیم
            if (st.conn || st.phase === "playing" || st.phase === "ended") {
                try { conn.send({ t: "busy" }); } catch (e) {}
                later(function () { try { conn.close(); } catch (e) {} }, 400);
                return;
            }

            st.conn = conn;
            st.role = "host";
            st.g = randomGid();
            attach(conn);
            try { conn.send({ t: "welcome", p: myProfile(), g: st.g }); } catch (e) {}

            // اگه مهمان تایید نکرد، دوباره آزاد میشیم
            later(function () {
                if (tok === token && st.conn === conn && st.phase !== "playing") {
                    st.conn = null;
                    st.role = null;
                    try { conn.close(); } catch (e) {}
                }
            }, JOIN_CONFIRM_TIMEOUT);
        });
    }

    // ---------- مهمان ----------
    function becomeGuest(conn) {
        setOpp(welcomeProfile);
        st.g = (typeof welcomeG === "string" && /^[A-Za-z0-9]{6,20}$/.test(welcomeG)) ? welcomeG : null;
        st.conn = conn;
        st.role = "guest";
        attach(conn);
        startOnlineGame("O");
        send({ t: "joined", p: myProfile() });
    }

    // وصل شدن به یه پیر دیگه؛ نتیجه: welcome | busy | notfound | fail
    function dial(tok, id, ms, done) {
        var conn;
        try {
            conn = st.client.connect(id, { reliable: true, serialization: "json" });
        } catch (e) {
            done("fail", null);
            return;
        }
        var finished = false, timer;
        function fin(r) {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            st.pendingFail = null;
            done(r, conn);
        }
        timer = later(function () { try { conn.close(); } catch (e) {} fin("fail"); }, ms);
        st.pendingFail = function (reason) { fin(reason); };
        conn.on("data", function (d) {
            if (finished || !d) return;
            if (d.t === "welcome") { welcomeProfile = d.p; welcomeG = d.g; fin("welcome"); }
            else if (d.t === "busy") fin("busy");
        });
        conn.on("close", function () { fin("fail"); });
        conn.on("error", function () { fin("fail"); });
    }

    function makeClient(tok, ready) {
        withLib(function () {
            if (tok !== token) return;
            var c = newPeer();
            st.client = c;
            c.on("error", function (e) {
                if (tok !== token) return;
                if (e && e.type === "peer-unavailable") {
                    if (st.pendingFail) st.pendingFail("notfound");
                } else if (st.phase === "joining" || st.phase === "searching") {
                    fail(errKeyFor(e));
                }
            });
            whenOpen(c, tok, ready, function () { fail("onlineErrServer"); });
        }, function () {
            if (tok === token) fail("onlineErrLib");
        });
    }

    var inviteCb = null;

    // ---------- ساخت اتاق ----------
    function randomCode() {
        var out = "";
        var arr = new Uint32Array(CODE_LENGTH);
        if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
        else for (var i = 0; i < CODE_LENGTH; i++) arr[i] = Math.floor(Math.random() * 4294967296);
        for (var j = 0; j < CODE_LENGTH; j++) out += CODE_ALPHABET.charAt(arr[j] % CODE_ALPHABET.length);
        return out;
    }

    function createRoom(attempt) {
        attempt = attempt || 0;
        if (attempt > 5) { fail("onlineErrServer"); return; }

        cleanup();
        var tok = token;
        st.phase = "creating";
        showWait(false);
        setMsg("onlineLoading");

        withLib(function () {
            if (tok !== token) return;
            var code = randomCode();
            var peer = newPeer(ID_PREFIX + code);
            st.peer = peer;
            st.code = code;

            peer.on("open", function () {
                if (tok !== token) return;
                st.phase = "waiting";
                st.role = null;
                el.code.textContent = code;
                showWait(true);
                setMsg("onlineWaitingFriend");
                if (inviteCb) { var f = inviteCb; inviteCb = null; try { f(code); } catch (e) {} }
            });
            peer.on("connection", onIncoming);
            peer.on("error", function (e) {
                if (tok !== token) return;
                if (e && e.type === "unavailable-id" && st.phase === "creating") createRoom(attempt + 1);
                else if (st.phase !== "playing") fail(errKeyFor(e));
            });
            later(function () {
                if (tok === token && st.phase === "creating") fail("onlineErrServer");
            }, OPEN_TIMEOUT);
        }, function () {
            if (tok === token) fail("onlineErrLib");
        });
    }

    // ---------- ورود با کد ----------
    function joinRoom(code) {
        cleanup();
        var tok = token;
        st.phase = "joining";
        showWait(false);
        setMsg("onlineJoining");

        makeClient(tok, function () {
            dial(tok, ID_PREFIX + code, DIAL_TIMEOUT, function (r, conn) {
                if (tok !== token) { try { conn && conn.close(); } catch (e) {} return; }
                if (r === "welcome") becomeGuest(conn);
                else if (r === "busy") fail("onlineErrFull");
                else if (r === "notfound") fail("onlineErrNotFound");
                else fail("onlineErrTimeout");
            });
        });
    }

    // ---------- حریف تصادفی ----------
    function slotId(i) { return ID_PREFIX + "q" + (i + 1); }

    function findRandom() {
        cleanup();
        var tok = token;
        st.phase = "searching";
        showWait(false);
        setMsg("onlineSearching");
        makeClient(tok, function () { scan(tok, 0, 0); });
    }

    // از صف ۱ شروع می‌کنیم: اگه خالی بود صاحبش میشیم و منتظر می‌مونیم،
    // اگه کسی منتظر بود بهش وصل میشیم، اگه مشغول بود صف بعدی
    function scan(tok, i, retry) {
        if (tok !== token) return;
        if (i >= QUEUE_SLOTS) { fail("onlineErrLobby"); return; }

        var id = slotId(i);
        var p = newPeer(id);
        var claimed = false;
        st.peer = p;

        p.on("open", function () {
            if (tok !== token) { try { p.destroy(); } catch (e) {} return; }
            claimed = true;
            st.phase = "waiting";
            st.slot = i;
            setMsg("onlineSearching");
            if (i > 0) later(function () { recheckLower(tok, i); }, RECHECK_EVERY);
            later(function () { if (tok === token && st.phase === "waiting" && !st.conn) startBot(tok); }, BOT_MIN + Math.floor(Math.random() * (BOT_MAX - BOT_MIN + 1)));
        });
        p.on("connection", onIncoming);
        p.on("error", function (e) {
            if (tok !== token || p !== st.peer) return;
            if (!claimed && e && e.type === "unavailable-id") {
                try { p.destroy(); } catch (x) {}
                st.peer = null;
                dial(tok, id, SLOT_TIMEOUT, function (r, conn) {
                    if (tok !== token) { try { conn && conn.close(); } catch (x) {} return; }
                    if (r === "welcome") { becomeGuest(conn); return; }
                    try { conn && conn.close(); } catch (x) {}
                    if (r !== "busy" && retry < 1) scan(tok, i, retry + 1);   // صاحب صف رفته بود؛ یه بار دیگه
                    else scan(tok, i + 1, 0);
                });
            } else if (!claimed) {
                fail(errKeyFor(e));
            }
        });
        later(function () {
            if (tok === token && !claimed && st.peer === p && !p.open && st.phase === "searching") {
                fail("onlineErrServer");
            }
        }, OPEN_TIMEOUT + SLOT_TIMEOUT);
    }

    // بعد از چند ثانیه‌ی تصادفی اگه کسی وصل نشده بود، بازی با یه حریف خودکار شروع می‌شه
    function startBot(tok) {
        if (tok !== token || st.phase !== "waiting" || st.conn) return;
        var old = st.peer;
        st.peer = null;
        try { old && old.destroy(); } catch (x) {}
        var piece = Math.random() < 0.5 ? "X" : "O";
        var bot = BOTS[Math.floor(Math.random() * BOTS.length)];
        setOpp({ n: bot.n, bot: true, a: bot.a });
        startOnlineGame(piece, bot.l);
    }

    // اگه صف‌های کمتر از ما خالی شدن یا کسی اونجا منتظره، بهشون سر می‌زنیم تا دو نفر همدیگه رو گم نکنن
    function recheckLower(tok, k) {
        if (tok !== token || st.phase !== "waiting" || st.conn || st.slot !== k) return;
        var j = 0;
        (function next() {
            if (tok !== token || st.phase !== "waiting" || st.conn) return;
            if (j >= k) { later(function () { recheckLower(tok, k); }, RECHECK_EVERY); return; }
            dial(tok, slotId(j), SLOT_TIMEOUT, function (r, conn) {
                if (tok !== token || st.phase !== "waiting" || st.conn) {
                    try { conn && conn.close(); } catch (x) {}
                    return;
                }
                if (r === "welcome") {
                    var old = st.peer;
                    st.peer = null;
                    try { old && old.destroy(); } catch (x) {}
                    becomeGuest(conn);
                    return;
                }
                try { conn && conn.close(); } catch (x) {}
                if (r === "notfound") {                  // صف پایین‌تر خالیه: میریم اونجا
                    var old2 = st.peer;
                    st.peer = null;
                    try { old2 && old2.destroy(); } catch (x) {}
                    st.phase = "searching";
                    scan(tok, j, 0);
                    return;
                }
                j++;
                next();
            });
        })();
    }

    // ---------- رابط کاربری ----------
    // کد رو تمیز می‌کنه؛ اگه کل لینک دعوت چسبونده شده باشه، کدش رو درمیاره
    function normalizeCode(v) {
        v = String(v || "");
        var m = /room=([A-Za-z0-9]{5})/i.exec(v);
        if (m) v = m[1];
        return v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH);
    }

    $("modeOnline").addEventListener("click", function () {
        cleanup();
        showHome();
        setTimeout(function () { try { el.input.focus({ preventScroll: true }); } catch (e) {} }, 50);
    });

    $("onlineCreate").addEventListener("click", function () { createRoom(0); });

    $("onlineRandom").addEventListener("click", findRandom);
    $("onlineJoinCard").addEventListener("click", function () {
        var row = $("online-join-row");
        row.classList.toggle("hidden");
        if (!row.classList.contains("hidden")) { try { el.input.focus({ preventScroll: false }); } catch (e) {} }
    });
    $("olcCrown").addEventListener("click", function () { var b = $("lb-row"); if (b) b.click(); });
    $("olcTabLb").addEventListener("click", function () { var b = $("lb-row"); if (b) b.click(); });
    $("olcTabSet").addEventListener("click", function () { var b = $("menu-open"); if (b) b.click(); });

    function submitJoin() {
        var code = normalizeCode(el.input.value);
        if (code.length !== CODE_LENGTH) {
            cleanup();
            showWait(false);
            setMsg("onlineErrCode", true);
            return;
        }
        joinRoom(code);
    }
    $("onlineJoin").addEventListener("click", submitJoin);
    el.input.addEventListener("input", function () {
        var pos = el.input.selectionStart;
        el.input.value = normalizeCode(el.input.value);
        try { el.input.setSelectionRange(pos, pos); } catch (e) {}
    });
    el.input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") submitJoin();
    });

    el.cancel.addEventListener("click", function () {
        cleanup();
        showHome();
    });

    $("onlineBack").addEventListener("click", function () {
        cleanup();
        hideOnlineMenu();
        el.modeMenu.classList.remove("hidden");
    });

    el.copy.addEventListener("click", function () {
        if (!st.code) return;
        copyText(SHARE_URL + "?room=" + st.code).then(function () {
            copiedUntil = Date.now() + 1800;
            renderCopy();
            setTimeout(renderCopy, 1850);
        }).catch(function () {});
    });

    // ---------- توابعی که account.js (دوستان) صدا می‌زنه ----------
    // بازیکن توی منوی اصلی یا منوی آنلاین باشه آزاده؛ وسط بازی یا انتخاب سطح «مشغوله»
    window.onlineBusy = function () {
        return el.modeMenu.classList.contains("hidden") && el.menu.classList.contains("hidden");
    };
    window.onlineJoinCode = function (code) {
        code = normalizeCode(code);
        if (!code || window.onlineBusy()) return false;
        joinRoom(code);
        return true;
    };
    window.onlineInviteCreate = function (cb) {
        if (window.onlineBusy()) return false;
        inviteCb = cb;
        createRoom(0);
        return true;
    };
    window.onlineGameId = function () {
        return st.g && st.phase === "playing" ? st.g : null;
    };
    window.onlineGameKey = function () {
        return st.g && st.phase === "playing" ? st.g + "-" + st.round : null;
    };

    // ---------- توابعی که script.js صدا می‌زنه ----------
    window.onlineSend = function (m) {
        if (m && (m.t === "move" || m.t === "place")) st.moves = (st.moves || 0) + 1;
        return send(m);
    };
    // وسط بازی یعنی دست تموم نشده و حداقل دو حرکت انجام شده
    function midGame() { return st.phase === "playing" && !gameOver && (st.moves || 0) >= 2; }
    window.onlineRequestRematch = requestRematch;
    window.onlineRefresh = function () {
        renderMsg();
        renderStatus();
        renderCopy();
    };
    // منوی اصلی / خروج: به حریف خبر می‌دیم و همه‌چیز رو می‌بندیم
    window.onlineLeave = function () {
        var playing = st.phase === "playing" || st.phase === "ended";
        if (window.onlineBotClear) window.onlineBotClear();
        if (midGame() && typeof window.accountForfeit === "function") window.accountForfeit("leave");
        if (st.conn && st.conn.open) send({ t: "bye" });
        cleanup(playing ? 400 : 0);
        hideOnlineMenu();
        setMsg(null);
        setStatus(null);
        gameModeOnlineReset();
        opponentName = null;
        welcomeProfile = null;
        welcomeG = null;
    };
    function gameModeOnlineReset() {
        if (gameMode === "online") gameMode = null;
    }

    window.addEventListener("pagehide", function () {
        if (midGame() && typeof window.accountForfeit === "function") window.accountForfeit("leave");
        if (st.conn && st.conn.open) { try { st.conn.send({ t: "bye" }); } catch (e) {} }
    });

    // ---------- لینک دعوت: ...?room=ABCDE ----------
    (function autoJoin() {
        var m = /[?&]room=([A-Za-z0-9]{5})(?:&|$)/.exec(location.search || "");
        if (!m) return;
        try { history.replaceState(null, "", location.pathname); } catch (e) {}
        el.input.value = m[1].toUpperCase();
        joinRoom(m[1].toUpperCase());
    })();

    renderMsg();
    renderCopy();
})();
