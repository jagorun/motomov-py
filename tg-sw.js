/* Service worker ТОЛЬКО для Telegram Mini App (/tg). Scope: /tg.
   Обрабатывает лишь перечисленные пути мини-приложения; всё остальное на py.motomov.ru
   идёт мимо (в обработчике fetch нет respondWith → браузер работает как обычно).
   Стратегия: сеть в первую очередь (онлайн-пользователь всегда получает свежее),
   при отсутствии сети или таймауте — копия из кэша, которую пользователь сам сохранил
   кнопкой «📥 Офлайн». Новые файлы в кэш не добавляются: обновляются только сохранённые. */
const CACHE = "atm-tg-offline";
const EXACT = new Set(["/tg", "/js/tg-app.js", "/css/tg-app.css", "/js/tg-exercises.js", "/data/novosti.json",
  "/data/novosti/digest/meta.json", "/data/kb.json", "/data/spravochnik.json", "/data/python-glossary.json", "/put"]);
const PREFIX = ["/data/novosti/items/"];
const TG_SDK = "https://telegram.org/js/telegram-web-app.js";
const TIMEOUT_MS = 6000;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

function mine(url) {
  if (url.href.split("?")[0] === TG_SDK) return true;
  if (url.origin !== self.location.origin) return false;
  return EXACT.has(url.pathname) || PREFIX.some((p) => url.pathname.startsWith(p));
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (!mine(url)) return;                       // everything else: untouched
  event.respondWith(networkFirst(event, req, url));
});

async function networkFirst(event, req, url) {
  const cache = await caches.open(CACHE);
  const key = url.href.split("?")[0].replace(/#.*/, "");
  const cached = await cache.match(key, { ignoreSearch: true });
  const net = fetch(req).then((res) => {
    if (cached && (res.ok || res.type === "opaque")) {      // refresh only what the user saved
      event.waitUntil(cache.put(key, res.clone()).catch(() => {}));
    }
    return res;
  });
  if (!cached) return net;                       // nothing saved: plain network
  const timeout = new Promise((resolve) => setTimeout(() => resolve(null), TIMEOUT_MS));
  try {
    const res = await Promise.race([net, timeout]);
    if (res && (res.ok || res.type === "opaque")) return res;
    if (res && !res.ok) return cached;           // 4xx/5xx → saved copy
    net.catch(() => {});                         // slow network: serve saved copy now
    return cached;
  } catch (e) {
    return cached;                               // offline
  }
}
