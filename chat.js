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

    var muted = false, lastSend = 0, lastRecv = 0;

    function build() {
        tray.innerHTML = "";
        var top = mk("div", "ct-top");
        var mute = mk("button", "ct-ic"); mute.type = "button"; mute.id = "chat-mute";
        mute.setAttribute("data-icon", muted ? "mute" : "volume");
        mute.title = tr(muted ? "chatUnmute" : "chatMute"); mute.setAttribute("aria-label", mute.title);
        var title = mk("span", "ct-title"); title.textContent = tr("chatBtn");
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

        tray.appendChild(top); tray.appendChild(grid); tray.appendChild(quick); tray.appendChild(row);
        btn.title = tr("chatBtn"); btn.setAttribute("aria-label", tr("chatBtn"));
    }

    function bubble(who, content, mine) {
        var b = mk("div", "cb" + (mine ? " mine" : ""));
        var n = mk("span", "cb-who"); n.textContent = who;
        b.appendChild(n); b.appendChild(content);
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
        if (now - lastSend < SEND_GAP) return;
        lastSend = now;
        if (typeof onlineSend === "function") onlineSend({ t: "chat", s: m.s, q: m.q, m: m.m });
        var c = contentFor(m);
        if (c) bubble(tr("youSuffix").replace(/[()\s]/g, "") || "You", c, true);
    }

    window.chatReceive = function (d) {
        if (muted || !d || typeof d !== "object") return;
        var now = Date.now();
        if (now - lastRecv < RECV_GAP) return;
        lastRecv = now;
        var c = contentFor(d);
        if (c) bubble(typeof opponentName !== "undefined" && opponentName ? opponentName : tr("opponent"), c, false);
    };

    btn.addEventListener("click", function () { tray.classList.toggle("hidden"); });
    tray.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b) return;
        if (b.id === "chat-close") tray.classList.add("hidden");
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
        if (!on) { tray.classList.add("hidden"); feed.innerHTML = ""; }
    }, 300);

    var prev = window.onlineRefresh;
    window.onlineRefresh = function () { if (prev) prev(); build(); };
    build();
})();
