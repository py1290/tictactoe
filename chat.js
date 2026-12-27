// چت و استیکر داخل بازی آنلاین: استیکرهای آیکونی، جمله‌های آماده، و پیام کوتاه
(function () {
    "use strict";
    var STICKERS = [
        { i: "thumb", c: "#60a5fa" }, { i: "laugh", c: "#fbbf24" }, { i: "smile", c: "#34d399" }, { i: "frown", c: "#a78bfa" },
        { i: "wow", c: "#f472b6" }, { i: "flame", c: "#fb923c" }, { i: "heart", c: "#fb7185" }, { i: "crown", c: "#facc15" }
    ];
    var QUICK = 6, MAX_LEN = 40, SEND_GAP = 1200, RECV_GAP = 600, SHOW_MS = 4500;

    function tr(k) { return typeof t === "function" ? t(k) : k; }
    function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }

    var btn = mk("button", "hidden"); btn.id = "chat-btn"; btn.type = "button"; btn.setAttribute("data-icon", "message");
    var tray = mk("div", "hidden"); tray.id = "chat-tray";
    var feed = mk("div"); feed.id = "chat-feed"; feed.setAttribute("aria-live", "polite");
    document.body.appendChild(feed); document.body.appendChild(btn); document.body.appendChild(tray);

    var muted = false, lastSend = 0, lastRecv = 0, chatTok = 5, chatT = Date.now();
    var hist = [], histBox = null;          // تاریخچه‌ی کامل چت همین بازی (فقط برای خودت)
    var recent = [];                       // آخرین پیام‌های دریافتی (برای مدرک گزارش)

    // فیلتر ساده‌ی فحش توی پیام‌های دریافتی (انگلیسی و فارسی)
    var BAD_EN = ["fuck", "shit", "bitch", "cunt", "pussy", "nigg", "whore", "slut", "jende", "koskesh", "kosnane", "kosmadar", "kirkhar", "madarjende"];
    var BAD_FA = ["جنده", "کسکش", "کصکش", "کسمادر", "کسننه", "کیرخر", "کیرم", "کیری", "مادرجنده", "حرومزاده", "پدرسگ", "گاییدم", "کونی"];
    function normText(x) {
        return String(x).toLowerCase()
            .replace(/[\u200c\u200d\u064b-\u065f\u0640]/g, "").replace(/ك/g, "ک").replace(/ي/g, "ی").replace(/ى/g, "ی")
            .replace(/[\s._*\-]+/g, "")
            .replace(/[0134578]/g, function (c) { return { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b" }[c]; });
    }
    function isBad(x) {
        var n = normText(x), i;
        for (i = 0; i < BAD_EN.length; i++) if (n.indexOf(BAD_EN[i]) >= 0) return true;
        for (i = 0; i < BAD_FA.length; i++) if (n.indexOf(BAD_FA[i]) >= 0) return true;
        return false;
    }
    function logRecent(d) {
        var line = "";
        if (typeof d.s === "number") line = "[sticker " + d.s + "]";
        else if (typeof d.q === "number" && d.q >= 0 && d.q < QUICK) line = tr("chatQ" + d.q);
        else if (typeof d.m === "string") line = d.m.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, MAX_LEN);
        if (!line) return;
        recent.push(line);
        if (recent.length > 6) recent.shift();
    }
    // گزارش به ادمین: فقط وقتی پیام شماره/لینک/حرف سیاسی داره، چند خط آخر چت فرستاده میشه
    var FLAG_POL = /سیاست|سیاسی|انتخابات|رای دادن|رأی|جمهوری|حکومت|رژیم|تحریم|اعتراض|خامنه|پهلوی|ترامپ|نتانیاهو|جنگ|دولت|\b(politic\w*|election|vote|government|regime|sanction\w*|trump|putin|biden|war)\b/i;
    var FLAG_LINK = /(https?:\/\/|www\.|t\.me\/|\b[\w-]+\.(com|ir|net|org|io|me|xyz|info|link)\b)/i;
    function maybeFlag(text, who, own) {
        var s = String(text).replace(/[۰-۹]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 1776); })
                            .replace(/[٠-٩]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 1632); });
        var hit = /\d{7,}/.test(s.replace(/[\s\-().+]/g, "")) || FLAG_LINK.test(s) || FLAG_POL.test(s);
        if (!hit || typeof window.chatFlag !== "function") return;
        var lines = recent.slice(-6);
        if (own) lines.push(String(text).slice(0, 200));
        window.chatFlag(who || "", lines);
    }
    function histRender() {
        if (!histBox) return;
        histBox.innerHTML = "";
        hist.forEach(function (h) {
            var r = mk("div", "ch-row" + (h.mine ? " mine" : ""));
            var w = mk("span", "ch-who"); w.textContent = h.who;
            r.appendChild(w); r.appendChild(h.node.cloneNode(true));
            histBox.appendChild(r);
        });
        histBox.scrollTop = histBox.scrollHeight;
    }
    function histPush(who, content, mine) {
        if (!content || !content.cloneNode) return;
        hist.push({ who: who, mine: !!mine, node: content.cloneNode(true) });
        if (hist.length > 200) hist.shift();
        histRender();
    }
    window.chatRecent = function () { return recent.slice(); };
    window.chatSetMuted = function (v) { muted = !!v; if (muted) feed.innerHTML = ""; build(); };

    function whoName() { return typeof opponentName !== "undefined" && opponentName ? opponentName : tr("accGuestName"); }
    function chatState() { return typeof window.accountChatState === "function" ? window.accountChatState() : "ok"; }
    function openProfile() { if (typeof window.accountOpenOpp === "function") { tray.classList.add("hidden"); window.accountOpenOpp(); } }
    function build() {
        tray.innerHTML = "";
        var top = mk("div", "ct-top");
        var mute = mk("button", "ct-ic"); mute.type = "button"; mute.id = "chat-mute";
        mute.setAttribute("data-icon", muted ? "mute" : "volume");
        mute.title = tr(muted ? "chatUnmute" : "chatMute"); mute.setAttribute("aria-label", mute.title);
        var title = mk("button", "ct-title ct-who"); title.type = "button"; title.id = "chat-who"; title.textContent = whoName();
        var close = mk("button", "ct-ic"); close.type = "button"; close.id = "chat-close"; close.setAttribute("data-icon", "close"); close.setAttribute("aria-label", "close");
        top.appendChild(mute); top.appendChild(title); top.appendChild(close);

        var grid = mk("div", "ct-stickers");
        STICKERS.forEach(function (s, i) {
            var b = mk("button", "ct-sticker"); b.type = "button"; b.dataset.s = i;
            b.style.setProperty("--sc", s.c);
            b.innerHTML = '<i class="gl" style="--ic:var(--i-' + s.i + ')"></i>';
            grid.appendChild(b);
        });
        var quick = mk("div", "ct-quick");
        for (var q = 0; q < QUICK; q++) {
            var c = mk("button", "ct-chip"); c.type = "button"; c.dataset.q = q; c.textContent = tr("chatQ" + q);
            quick.appendChild(c);
        }
        var row = mk("form", "ct-row"); row.id = "chat-form";
        var inp = mk("input"); inp.id = "chat-input"; inp.maxLength = MAX_LEN; inp.placeholder = tr("chatPh"); inp.autocomplete = "off";
        var send = mk("button", "ct-send"); send.type = "submit"; send.setAttribute("data-icon", "send"); send.setAttribute("aria-label", tr("chatSend"));
        row.appendChild(inp); row.appendChild(send);

        histBox = mk("div"); histBox.id = "chat-hist";
        tray.appendChild(top); tray.appendChild(histBox); tray.appendChild(grid); tray.appendChild(quick); tray.appendChild(row);
        histRender();
        btn.title = tr("chatBtn"); btn.setAttribute("aria-label", tr("chatBtn"));
    }

    function bubble(who, content, mine) {
        var b = mk("div", "cb" + (mine ? " mine" : ""));
        var n = mk("span", "cb-who"); n.textContent = who;
        if (!mine) { n.setAttribute("role", "button"); n.tabIndex = 0; n.addEventListener("click", openProfile); }
        b.appendChild(n); b.appendChild(content);
        histPush(who, content, mine);
        feed.appendChild(b);
        while (feed.children.length > 3) feed.removeChild(feed.firstChild);
        setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, SHOW_MS);
    }
    function contentFor(m) {
        if (typeof m.s === "number" && m.s >= 0 && m.s < STICKERS.length) {
            var st = STICKERS[m.s], w = mk("span", "cb-sticker");
            w.style.setProperty("--sc", st.c);
            w.innerHTML = '<i class="gl" style="--ic:var(--i-' + st.i + ')"></i>';
            return w;
        }
        var s = mk("span", "cb-text");
        if (typeof m.q === "number" && m.q >= 0 && m.q < QUICK) s.textContent = tr("chatQ" + m.q);
        else if (typeof m.m === "string") s.textContent = m.m.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, MAX_LEN);
        else return null;
        return s.textContent ? s : null;
    }

    function doSend(m) {
        var now = Date.now();
        // سطل توکن: ۵ پیام پشت‌سرهم، بعد هر ۲ ثانیه یکی
        chatTok = Math.min(5, chatTok + (now - chatT) / 2000); chatT = now;
        if (chatTok < 1 || now - lastSend < 400) return;
        chatTok -= 1;
        lastSend = now;
        if (chatState() !== "ok") return;
        if (typeof onlineSend === "function") onlineSend({ t: "chat", s: m.s, q: m.q, m: m.m });
        if (typeof m.m === "string") maybeFlag(m.m, "", true);
        var c = contentFor(m);
        if (c && chatState() === "ok") bubble(tr("youSuffix").replace(/[()\s]/g, "") || "You", c, true);
    }

    window.chatReceive = function (d) {
        if (!d || typeof d !== "object") return;
        if (chatState() !== "ok") return;      // مهمان نه می‌فرسته نه می‌گیره
        logRecent(d);
        if (typeof d.m === "string") maybeFlag(d.m, whoName(), false);
        if (muted) return;
        var now = Date.now();
        if (now - lastRecv < RECV_GAP) return;
        lastRecv = now;
        var c = contentFor(d);
        if (c && typeof d.m === "string" && isBad(d.m)) c.textContent = "***";
        if (c) bubble(whoName(), c, false);
    };

    btn.addEventListener("click", function () {
        var s = chatState();
        if (s === "guest-me") { if (window.accountToast) window.accountToast(tr("chatNeedAccount")); if (typeof window.accountSignup === "function") window.accountSignup(); return; }
        if (s === "guest-opp") { if (window.accountToast) window.accountToast(tr("chatOppGuest")); return; }
        var w = document.getElementById("chat-who"); if (w) w.textContent = whoName();
        tray.classList.toggle("hidden");
    });
    tray.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b) return;
        if (b.id === "chat-who") openProfile();
        else if (b.id === "chat-close") tray.classList.add("hidden");
        else if (b.id === "chat-mute") { muted = !muted; if (muted) feed.innerHTML = ""; build(); }
        else if (b.dataset.s !== undefined) { doSend({ s: parseInt(b.dataset.s, 10) }); tray.classList.add("hidden"); }
        else if (b.dataset.q !== undefined) { doSend({ q: parseInt(b.dataset.q, 10) }); tray.classList.add("hidden"); }
    });
    tray.addEventListener("submit", function (e) {
        e.preventDefault();
        var i = document.getElementById("chat-input");
        var v = (i.value || "").replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, MAX_LEN);
        if (!v) return;
        doSend({ m: v });
        i.value = "";
        tray.classList.add("hidden");
    });

    // فقط وقتی بازی آنلاین جریان داره دکمه دیده میشه
    var wasOn = false;
    setInterval(function () {
        var on = typeof gameMode !== "undefined" && gameMode === "online" && typeof onlineAlive !== "undefined" && onlineAlive;
        if (on === wasOn) return;
        wasOn = on;
        btn.classList.toggle("hidden", !on);
        if (!on) { tray.classList.add("hidden"); feed.innerHTML = ""; recent = []; hist = []; histRender(); }
    }, 300);

    var prev = window.onlineRefresh;
    window.onlineRefresh = function () { if (prev) prev(); build(); };
    build();
})();
