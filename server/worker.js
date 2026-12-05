// Cloudflare Worker: سرور بازی دوز
//   /ws       -> سرور واسط حرکت‌های بازی آنلاین (WebSocket)
//   /social   -> دوستان، دعوت، آنلاین/آفلاین (WebSocket)
//   /api/...  -> حساب کاربری و رتبه‌بندی (HTTPS)
// همه‌ی این‌ها توی یک «Durable Object» اجرا میشن و داده‌ها توی دیتابیس SQLite خودش ذخیره میشه.
import { Hub } from "./hub.mjs";
import { App } from "./server.mjs";

// فقط از این سایت‌ها اجازه‌ی اتصال هست (برای جلوگیری از سوءاستفاده‌ی بقیه)
const ALLOWED_ORIGINS = [
    "https://py1290.github.io",
    "https://localhost",       // اپ اندروید (Capacitor)
    "http://localhost",
    "capacitor://localhost",
];
const originOk = (o) => ALLOWED_ORIGINS.includes(o);

export class HubDO {
    constructor(ctx) {
        this.hub = new Hub();
        this.app = new App(ctx.storage.sql, { originOk });
    }

    async fetch(request) {
        const path = new URL(request.url).pathname;
        if (request.headers.get("Upgrade") !== "websocket") {
            if (path.startsWith("/api/")) return this.app.handleHttp(request);
            return new Response("tictactoe server is running", { status: 200 });
        }
        const pair = new WebSocketPair();
        const client = pair[0], server = pair[1];
        server.accept();

        const sock = {
            send(obj) { try { server.send(JSON.stringify(obj)); } catch (e) {} },
            close() { try { server.close(1008, "closed"); } catch (e) {} },
        };
        if (path === "/social") {
            const app = this.app;
            app.add(sock);
            server.addEventListener("message", (ev) => { app.onMessage(sock, ev.data).catch(() => {}); });
            server.addEventListener("close", () => app.onClose(sock));
            server.addEventListener("error", () => app.onClose(sock));
        } else {
            const hub = this.hub;
            hub.add(sock);
            server.addEventListener("message", (ev) => hub.onMessage(sock, ev.data));
            server.addEventListener("close", () => hub.onClose(sock));
            server.addEventListener("error", () => hub.onClose(sock));
        }
        return new Response(null, { status: 101, webSocket: client });
    }
}

export default {
    async fetch(request, env) {
        const origin = request.headers.get("Origin");
        if (origin && !originOk(origin)) return new Response("forbidden", { status: 403 });
        return env.HUB.get(env.HUB.idFromName("main")).fetch(request);
    },
};
