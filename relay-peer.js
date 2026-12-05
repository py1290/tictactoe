// جایگزین PeerJS: همون رابط (new Peer / connect / on / send) ولی روی WebSocket و سرور واسط خودمون.
// بازیکن‌ها دیگه مستقیم به هم وصل نمی‌شن (بدون WebRTC)، پس با اینترنت موبایل هم کار می‌کنه
// و IP حریف دیده نمی‌شه.
//
(function () {
    "use strict";
    // آدرس سرور از config.js خونده میشه
    var url = window.TTT_RELAY_URL || (window.TTT_CONFIG && window.TTT_CONFIG.relay) || "";
    if (!url || window.Peer) return;       // آدرس نذاشتی: بذار PeerJS معمولی استفاده بشه

    var PING_EVERY = 20000;
    function rnd(n) {
        var a = "abcdefghijklmnopqrstuvwxyz0123456789", s = "";
        var b = new Uint8Array(n);
        (window.crypto || window.msCrypto).getRandomValues(b);
        for (var i = 0; i < n; i++) s += a[b[i] % a.length];
        return s;
    }

    function EE() { this._h = {}; }
    EE.prototype.on = function (e, f) { (this._h[e] = this._h[e] || []).push(f); return this; };
    EE.prototype.emit = function (e, a) {
        (this._h[e] || []).slice().forEach(function (f) {
            try { f(a); } catch (x) { if (window.console) console.error(x); }
        });
    };

    function Conn(peer, remote, cid) {
        EE.call(this);
        this.peer = remote; this.cid = cid; this.open = false; this._p = peer;
    }
    Conn.prototype = Object.create(EE.prototype);
    Conn.prototype.send = function (d) {
        if (this.open) this._p._tx({ k: "data", cid: this.cid, d: d });
    };
    Conn.prototype.close = function () {
        var was = this.open;
        this.open = false;
        this._p._tx({ k: "close", cid: this.cid });
        delete this._p.conns[this.cid];
        if (was) this.emit("close");
    };

    function Peer(id) {
        EE.call(this);
        this.id = id || "p-" + rnd(12);
        this.open = false; this.destroyed = false; this.conns = {};
        var self = this, ws;
        try { ws = new WebSocket(url.replace(/\/+$/, "") + "/ws"); } catch (e) {
            setTimeout(function () { self.emit("error", { type: "network" }); }, 0);
            return;
        }
        this._ws = ws;
        ws.onopen = function () {
            self._tx({ k: "reg", id: self.id });
            self._ping = setInterval(function () { self._tx({ k: "ping" }); }, PING_EVERY);
        };
        ws.onmessage = function (ev) {
            var m;
            try { m = JSON.parse(ev.data); } catch (e) { return; }
            self._rx(m);
        };
        ws.onclose = ws.onerror = function () { self._lost(); };
    }
    Peer.prototype = Object.create(EE.prototype);
    Peer.prototype._tx = function (m) {
        var ws = this._ws;
        if (ws && ws.readyState === 1) { try { ws.send(JSON.stringify(m)); } catch (e) {} }
    };
    Peer.prototype._rx = function (m) {
        var c = m.cid && this.conns[m.cid], self = this;
        switch (m.k) {
            case "open":
                this.open = true;
                this.emit("open", this.id);
                break;
            case "taken":
                this.emit("error", { type: "unavailable-id" });
                this.destroy();
                break;
            case "conn":                     // یکی به ما وصل شد
                c = new Conn(this, m.from, m.cid);
                this.conns[m.cid] = c;
                this.emit("connection", c);
                this._tx({ k: "ack", cid: m.cid });
                c.open = true;
                setTimeout(function () { c.emit("open"); }, 0);
                break;
            case "ack":
                if (c) { c.open = true; c.emit("open"); }
                break;
            case "data":
                if (c) c.emit("data", m.d);
                break;
            case "close":
                if (c) { var was = c.open; c.open = false; delete this.conns[m.cid]; if (was) c.emit("close"); }
                break;
            case "unavail":
                this.emit("error", { type: "peer-unavailable" });
                if (c) { delete this.conns[m.cid]; c.emit("close"); }
                break;
        }
    };
    Peer.prototype.connect = function (rid) {
        var cid = rnd(10), c = new Conn(this, rid, cid);
        this.conns[cid] = c;
        this._tx({ k: "conn", to: rid, cid: cid });
        return c;
    };
    Peer.prototype._lost = function () {
        if (this._gone) return;
        this._gone = true;
        clearInterval(this._ping);
        if (this.destroyed) return;
        var wasOpen = this.open;
        this.open = false;
        for (var k in this.conns) { var c = this.conns[k]; c.open = false; c.emit("close"); }
        this.conns = {};
        if (!wasOpen) this.emit("error", { type: "network" });
        else this.emit("disconnected");
    };
    Peer.prototype.destroy = function () {
        if (this.destroyed) return;
        this.destroyed = true; this.open = false;
        clearInterval(this._ping);
        for (var k in this.conns) { var c = this.conns[k]; var was = c.open; c.open = false; if (was) c.emit("close"); }
        this.conns = {};
        try { if (this._ws) this._ws.close(); } catch (e) {}
        this.emit("close");
    };

    window.Peer = Peer;
    window.TTT_USING_RELAY = true;
})();
