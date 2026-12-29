/* Telegram Mini App · py.motomov.ru/tg · Atmosphere 🧊
   Read-only over the site's data: /data/novosti.json, /data/novosti/items/<id>.json,
   /data/novosti/digest/meta.json, /data/kb.json, /data/spravochnik.json, /data/python-glossary.json, /put.html.
   Notes & bookmarks: Telegram.WebApp.CloudStorage inside Telegram, localStorage otherwise. */
(function () {
  "use strict";
  var TG = window.Telegram && window.Telegram.WebApp;
  var inTG = !!(TG && TG.initData);
  function ver(v) { try { return !!(TG && TG.isVersionAtLeast && TG.isVersionAtLeast(v)); } catch (e) { return false; } }
  if (TG) {
    try { TG.ready(); TG.expand(); } catch (e) {}
    if (inTG && ver("6.1")) { try { TG.setHeaderColor("bg_color"); TG.setBackgroundColor("bg_color"); } catch (e) {} }
  }
  function haptic(kind) {
    if (!inTG || !ver("6.1") || !TG.HapticFeedback) return;
    try {
      if (kind === "tab") TG.HapticFeedback.selectionChanged();
      else if (kind === "ok") TG.HapticFeedback.notificationOccurred("success");
      else if (kind === "warn") TG.HapticFeedback.notificationOccurred("warning");
      else TG.HapticFeedback.impactOccurred("light");
    } catch (e) {}
  }

  var EX_COUNT = 189;
  var METODICHKA = [{"id": "ch-00", "t": "00. Введение и шесть умений оркестратора", "s": [{"id": "ch-00-учебный-путь-по-адонину-порядок-для-новичка", "t": "Учебный путь по Адонину — порядок для новичка"}, {"id": "ch-00-что-оркестратор-делает-руками-в-коде", "t": "Что оркестратор делает руками в коде"}, {"id": "ch-00-правила-работы-с-этой-методичкой", "t": "Правила работы с этой методичкой"}, {"id": "ch-00-структура-методички-файлы", "t": "Структура методички (файлы)"}]}, {"id": "ch-01", "t": "01. Основы Python — Ступень 1. Порядок мысли", "s": [{"id": "ch-01-1-1-переменные-и-типы-данных", "t": "1.1. Переменные и типы данных"}, {"id": "ch-01-1-2-управление-потоком-выполнения", "t": "1.2. Управление потоком выполнения"}, {"id": "ch-01-1-3-функции", "t": "1.3. Функции"}, {"id": "ch-01-1-4-коллекции-узлы-системы", "t": "1.4. Коллекции — узлы системы"}, {"id": "ch-01-1-5-строки", "t": "1.5. Строки"}, {"id": "ch-01-1-6-файлы-и-json", "t": "1.6. Файлы и JSON"}, {"id": "ch-01-1-7-исключения-маленький-тормоз", "t": "1.7. Исключения — маленький тормоз"}, {"id": "ch-01-1-8-основы-объектно-ориентированного-программирования-", "t": "1.8. Основы объектно-ориентированного программирования (ООП)"}, {"id": "ch-01-1-9-модули-импорты-виртуальное-окружение-и-pip", "t": "1.9. Модули, импорты, виртуальное окружение и pip"}, {"id": "ch-01-1-10-чтение-traceback-и-отладка", "t": "1.10. Чтение traceback и отладка"}, {"id": "ch-01-контрольная-точка-ступени-1", "t": "Контрольная точка Ступени 1"}]}, {"id": "ch-02", "t": "02. Средний уровень — язык проверки (Ступень 3)", "s": [{"id": "ch-02-2-1-аннотации-типов-type-hints", "t": "2.1. Аннотации типов (type hints)"}, {"id": "ch-02-2-2-pydantic-валидация-контракта", "t": "2.2. Pydantic — валидация контракта"}, {"id": "ch-02-2-3-генераторы-и-итераторы", "t": "2.3. Генераторы и итераторы"}, {"id": "ch-02-2-4-декораторы-на-уровне-чтения-и-простого-использован", "t": "2.4. Декораторы (на уровне чтения и простого использования)"}, {"id": "ch-02-2-5-логирование-след-системы", "t": "2.5. Логирование — след системы"}, {"id": "ch-02-2-6-pytest-автоматическая-проверка-трёх-случаев", "t": "2.6. Pytest — автоматическая проверка трёх случаев"}, {"id": "ch-02-2-7-работа-с-датами-и-регулярными-выражениями-кратко", "t": "2.7. Работа с датами и регулярными выражениями (кратко)"}, {"id": "ch-02-2-8-контекстные-менеджеры-with-__enter__-__exit__-и-co", "t": "2.8. Контекстные менеджеры: with, __enter__/__exit__ и contextlib"}, {"id": "ch-02-2-9-async-await-на-уровне-понимания", "t": "2.9. async/await на уровне понимания"}, {"id": "ch-02-контрольная-точка-ступени-3", "t": "Контрольная точка Ступени 3"}]}, {"id": "ch-03", "t": "03. Вызов модели и отказ (Ступень 4)", "s": [{"id": "ch-03-3-1-переменные-окружения-и-ключ-вне-кода", "t": "3.1. Переменные окружения и ключ вне кода"}, {"id": "ch-03-3-2-http-запрос-к-api-модели", "t": "3.2. HTTP-запрос к API модели"}, {"id": "ch-03-3-3-простой-поиск-по-своим-файлам-зародыш-rag", "t": "3.3. Простой поиск по своим файлам (зародыш RAG)"}, {"id": "ch-03-3-4-полный-отказ-если-источника-нет", "t": "3.4. Полный отказ, если источника нет"}, {"id": "ch-03-3-5-повтор-при-временных-ошибках", "t": "3.5. Повтор при временных ошибках"}, {"id": "ch-03-контрольная-точка-ступени-4", "t": "Контрольная точка Ступени 4"}]}, {"id": "ch-04", "t": "04. Схема, а не чат (Ступень 6)", "s": [{"id": "ch-04-4-1-состояние-агента", "t": "4.1. Состояние агента"}, {"id": "ch-04-4-2-ручной-цикл-с-потолком-чистый-python", "t": "4.2. Ручной цикл с потолком (чистый Python)"}, {"id": "ch-04-4-3-langgraph-граф-состояний", "t": "4.3. LangGraph — граф состояний"}, {"id": "ch-04-4-4-журнал-шага", "t": "4.4. Журнал шага"}, {"id": "ch-04-4-5-mcp-кратко", "t": "4.5. MCP (кратко)"}, {"id": "ch-04-контрольная-точка-ступени-6", "t": "Контрольная точка Ступени 6"}]}, {"id": "ch-05", "t": "05. Надёжность, потолок и стоимость (Ступень 7)", "s": [{"id": "ch-05-5-1-класс-бюджета-потолок", "t": "5.1. Класс бюджета (потолок)"}, {"id": "ch-05-5-2-подсчёт-токенов-и-стоимости", "t": "5.2. Подсчёт токенов и стоимости"}, {"id": "ch-05-5-3-кэш-повторного-вопроса", "t": "5.3. Кэш повторного вопроса"}, {"id": "ch-05-5-4-circuit-breaker-предохранитель", "t": "5.4. Circuit breaker (предохранитель)"}, {"id": "ch-05-5-5-запасной-путь", "t": "5.5. Запасной путь"}, {"id": "ch-05-5-6-fastapi-и-docker-один-контейнер", "t": "5.6. FastAPI и Docker (один контейнер)"}, {"id": "ch-05-контрольная-точка-ступени-7", "t": "Контрольная точка Ступени 7"}]}, {"id": "ch-06", "t": "06. Практический скелет контура и чеклисты", "s": [{"id": "ch-06-скелет-который-растёт-по-ступеням", "t": "Скелет, который растёт по ступеням"}, {"id": "ch-06-минимальный-рабочий-пример-собирается-постепенно", "t": "Минимальный рабочий пример (собирается постепенно)"}, {"id": "ch-06-чеклисты-готовности", "t": "Чеклисты готовности"}, {"id": "ch-06-чего-сознательно-нет-в-цепочке", "t": "Чего сознательно нет в цепочке"}, {"id": "ch-06-следующий-конкретный-шаг", "t": "Следующий конкретный шаг"}]}];
  var BASICS = [
 {
  "t": "Типы данных",
  "d": "int, float, str, bool, None и коллекции",
  "tip": "type(x) показывает тип; списки, словари и множества изменяемы, кортежи и строки — нет.",
  "code": "for v in (42, 3.14, \"hi\", True, None, [1], (1,), {\"a\": 1}, {1}):\n    print(type(v).__name__, end=\" \")",
  "out": "int float str bool NoneType list tuple dict set "
 },
 {
  "t": "Условия: if / elif / else",
  "d": "проверка сверху вниз до первого True",
  "tip": "Отступ 4 пробела — часть синтаксиса; после условия ставится двоеточие.",
  "code": "t = 7\nif t < 0:\n    print(\"мороз\")\nelif t < 15:\n    print(\"прохладно\")\nelse:\n    print(\"тепло\")",
  "out": "прохладно"
 },
 {
  "t": "Тернарный оператор и сравнения",
  "d": "A if условие else B, цепочки 0 < x < 30",
  "tip": "Пустые строка, список, 0 и None считаются False.",
  "code": "age = 20\nstatus = \"взрослый\" if age >= 18 else \"ребёнок\"\nprint(status)\nprint(0 < age < 30, bool(\"\"), bool([0]))",
  "out": "взрослый\nTrue False True"
 },
 {
  "t": "Циклы: for, while, continue",
  "d": "range, перебор, остановка",
  "tip": "range(1, 4) даёт 1, 2, 3 — правая граница не входит; break выходит из цикла.",
  "code": "for i in range(1, 4):\n    if i == 2:\n        continue\n    print(\"шаг\", i)\nn = 3\nwhile n > 0:\n    n -= 1\nprint(\"осталось\", n)",
  "out": "шаг 1\nшаг 3\nосталось 0"
 },
 {
  "t": "Генераторы списков и словарей",
  "d": "[x for x in ... if ...]",
  "tip": "Удобно для фильтра и преобразования в одну строку; сложную логику лучше писать обычным циклом.",
  "code": "nums = range(6)\nsq = [x * x for x in nums if x % 2 == 0]\nages = {\"Аня\": 30, \"Боб\": 17}\nadults = {k: v for k, v in ages.items() if v >= 18}\nprint(sq, adults)",
  "out": "[0, 4, 16] {'Аня': 30}"
 },
 {
  "t": "Функции: def и return",
  "d": "параметры, значения по умолчанию, именованные аргументы",
  "tip": "Без return функция возвращает None; print — это не результат.",
  "code": "def area(w, h=1):\n    \"\"\"Площадь прямоугольника.\"\"\"\n    return w * h\n\nprint(area(3, 4), area(5), area(h=2, w=6))",
  "out": "12 5 12"
 },
 {
  "t": "f-строки и форматирование",
  "d": "f\"{x:.2f}\", проценты, выравнивание",
  "tip": "{x!r} показывает значение как в коде, с кавычками.",
  "code": "name, score = \"Рой\", 0.8765\nprint(f\"{name}: {score:.1%}\")\nprint(f\"{42:>6}|{3.14159:.2f}|{name!r}\")",
  "out": "Рой: 87.6%\n    42|3.14|'Рой'"
 },
 {
  "t": "Исключения: try / except / else / finally",
  "d": "ловим ожидаемую ошибку, а не все подряд",
  "tip": "Ловите конкретный тип (ValueError), а не голый except.",
  "code": "try:\n    x = int(\"12a\")\nexcept ValueError as e:\n    print(\"Ошибка:\", e)\nelse:\n    print(\"число\", x)\nfinally:\n    print(\"готово\")",
  "out": "Ошибка: invalid literal for int() with base 10: '12a'\nготово"
 },
 {
  "t": "Файлы: with open(...)",
  "d": "запись и чтение текста",
  "tip": "with сам закрывает файл; всегда указывайте encoding=\"utf-8\".",
  "code": "with open(\"notes.txt\", \"w\", encoding=\"utf-8\") as f:\n    f.write(\"строка 1\\nстрока 2\\n\")\n\nwith open(\"notes.txt\", encoding=\"utf-8\") as f:\n    for line in f:\n        print(line.strip())",
  "out": "строка 1\nстрока 2"
 }
];

  /* ------------------------------------------------------------ helpers */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (attrs[k] != null) e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lmKind(l) {
    if (/^(Что это)/.test(l)) return "what";
    if (/^(Не путать)/.test(l)) return "nc";
    if (/^(Помни|Важно)/.test(l)) return "tip";
    return "why";
  }
  function ib(kind, label, bodyHtml) { return '<div class="ib ' + kind + '"><span class="il">' + esc(label) + '</span><div class="it">' + bodyHtml + "</div></div>"; }
  function norm(s) { return String(s || "").toLowerCase().replace(/ё/g, "е"); }
  function debounce(fn, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); }; }
  function hl(text, q) {
    var s = esc(text); if (!q) return s;
    var words = q.split(/\s+/).filter(function (w) { return w.length > 1; }).slice(0, 4);
    words.forEach(function (w) {
      var rx = new RegExp("(" + esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/е/g, "[её]") + ")", "gi");
      s = s.replace(/(<[^>]+>)|([^<]+)/g, function (m, tag, txt) { return tag || txt.replace(rx, "<mark>$1</mark>"); });
    });
    return s;
  }
  function inline(text) {
    // escape, then **bold**, `code`, [text](url), bare URLs
    var s = esc(text);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, function (m, t, u) { return '<a href="' + u + '" data-ext="1">' + t + "</a>"; });
    s = s.replace(/(^|[\s(«])(https?:\/\/[^\s<»)]+[^\s<»).,;:!?])/g, function (m, p, u) { return p + '<a href="' + u + '" data-ext="1">' + u.replace(/^https?:\/\//, "") + "</a>"; });
    return s;
  }
  var cache = {};
  var OFF_CACHE = "atm-tg-offline";
  function fromCache(url) {
    if (!window.caches) return Promise.reject(new Error("offline"));
    return caches.match(url, { ignoreSearch: true }).then(function (r) { if (!r) throw new Error("нет сети и нет сохранённой копии: " + url); return r; });
  }
  function fetchOrCache(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status + " " + url); return r; }, function () { return fromCache(url); });
  }
  function getJSON(url) {
    if (!cache[url]) cache[url] = fetchOrCache(url).then(function (r) { return r.json(); });
    return cache[url];
  }
  function getText(url) {
    if (!cache[url]) cache[url] = fetchOrCache(url).then(function (r) { return r.text(); });
    return cache[url];
  }
  function openLink(url) {
    var abs = new URL(url, location.href).href;
    if (inTG) {
      try {
        if (/^https:\/\/t\.me\//.test(abs)) TG.openTelegramLink(abs); else TG.openLink(abs);
        return;
      } catch (e) {}
    }
    window.open(abs, "_blank", "noopener");
  }
  var toastT;
  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 1700); }
  function skel(n) { var s = ""; for (var i = 0; i < n; i++) s += '<div class="skel"></div>'; return s; }
  function errBox(e) { return '<div class="empty">Не удалось загрузить данные 😕<br><small>' + esc(e && e.message || e) + "</small></div>"; }
  function issueLabel(id) {
    var m = /^(\d{4})-(\d{2})-(\d{2})-(utro|vecher)$/.exec(id || ""); if (!m) return id || "";
    return m[3] + "." + m[2] + " " + (m[4] === "utro" ? "утро" : "вечер");
  }

  /* ------------------------------------------------------------ storage */
  var Store = (function () {
    var cloud = inTG && ver("6.9") && TG.CloudStorage;
    var LS = "atm_tg_";
    function p(fn) { return new Promise(function (res, rej) { var done = false; var t = setTimeout(function () { if (!done) rej(new Error("timeout")); }, 4000); fn(function (err, v) { done = true; clearTimeout(t); err ? rej(err) : res(v); }); }); }
    var MIRROR = "atm_mir_";
    function readLocal(prefix) { var out = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(prefix) === 0 && /^(n|b|p)_/.test(k.slice(prefix.length))) { try { out[k.slice(prefix.length)] = JSON.parse(localStorage.getItem(k)); } catch (e) {} } } } catch (e) {} return out; }
    function lsKeys() { var out = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(LS) === 0) out.push(k.slice(LS.length)); } return out; }
    var api = {
      kind: cloud ? "Telegram CloudStorage — синхронизируется между вашими устройствами" : "localStorage этого браузера",
      all: function () {
        if (cloud) {
          return p(function (cb) { TG.CloudStorage.getKeys(cb); }).then(function (keys) {
            keys = (keys || []).filter(function (k) { return /^(n|b|p)_/.test(k); });
            if (!keys.length) return {};
            var chunks = [], out = {};
            for (var i = 0; i < keys.length; i += 50) chunks.push(keys.slice(i, i + 50));
            return Promise.all(chunks.map(function (ch) { return p(function (cb) { TG.CloudStorage.getItems(ch, cb); }); })).then(function (rs) {
              rs.forEach(function (r) { for (var k in r) { try { if (r[k]) out[k] = JSON.parse(r[k]); } catch (e) {} } });
              try { for (var k2 in out) localStorage.setItem(MIRROR + k2, JSON.stringify(out[k2])); } catch (e) {}
              return out;
            });
          }).catch(function () { return readLocal(MIRROR); });   // offline / Telegram unreachable: last known copy
        }
        return Promise.resolve(readLocal(LS));
      },
      set: function (k, v) {
        var s = JSON.stringify(v);
        if (cloud) { try { localStorage.setItem(MIRROR + k, s); } catch (e) {} return p(function (cb) { TG.CloudStorage.setItem(k, s, cb); }); }
        try { localStorage.setItem(LS + k, s); } catch (e) { return Promise.reject(e); }
        return Promise.resolve(true);
      },
      del: function (k) {
        if (cloud) { try { localStorage.removeItem(MIRROR + k); } catch (e) {} return p(function (cb) { TG.CloudStorage.removeItem(k, cb); }); }
        try { localStorage.removeItem(LS + k); } catch (e) {}
        return Promise.resolve(true);
      }
    };
    return api;
  })();
  var DB = {};             // key -> object
  var dbReady = Store.all().then(function (o) { DB = o || {}; }).catch(function () { DB = {}; });
  function safeId(s) { return String(s).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 100) || String(Date.now()); }
  function bmKey(type, id) { return "b_" + type + "_" + safeId(id); }
  function isBm(type, id) { return !!DB[bmKey(type, id)]; }
  function toggleBm(type, id, title, sub) {
    var k = bmKey(type, id);
    if (DB[k]) { delete DB[k]; Store.del(k).catch(function () {}); toast("Убрано из закладок"); haptic("tap"); return false; }
    DB[k] = { type: type, id: id, title: String(title || "").slice(0, 300), sub: String(sub || "").slice(0, 300), ts: Date.now() };
    Store.set(k, DB[k]).catch(function () { toast("Не удалось сохранить"); });
    toast("⭐ В закладках · вкладка «Заметки»"); haptic("ok"); return true;
  }
  function starBtn(type, id, title, sub) {
    var b = el("button", { type: "button", "class": "star" + (isBm(type, id) ? " on" : ""), "aria-label": "В закладки" }, isBm(type, id) ? "⭐" : "☆");
    b.addEventListener("click", function (ev) { ev.stopPropagation(); ev.preventDefault(); var on = toggleBm(type, id, title, sub); b.classList.toggle("on", on); b.textContent = on ? "⭐" : "☆"; if (state.tab === "notes") renderNotes(); });
    return b;
  }

  /* ------------------------------------------------------------ tabs */
  var state = { tab: "news" };
  var SUB = { news: "сводки ИИ каждое утро в 07:00 МСК", dict: "словарь терминов из выпусков", py: "база по Python: шпаргалки и ссылки", notes: "ваши заметки и закладки" };
  var tools = $("#tools"), toolbars = {};
  function toolbar(tab, html, cls) { var d = el("div", { "class": "tools " + (cls || ""), "data-tab": tab }, html); d.style.display = state.tab === tab ? "" : "none"; tools.appendChild(d); toolbars[tab] = d; return d; }
  var inited = {};
  function show(tab, silent) {
    state.tab = tab;
    document.querySelectorAll(".view").forEach(function (v) { v.classList.toggle("on", v.dataset.tab === tab); });
    document.querySelectorAll("#tabbar button").forEach(function (b) { b.classList.toggle("on", b.dataset.tab === tab); });
    for (var t in toolbars) toolbars[t].style.display = toolbars[t].dataset.tab === tab ? "" : "none";
    $("#hSub").textContent = SUB[tab];
    if (!silent) haptic("tab");
    if (!inited[tab]) { inited[tab] = true; ({ news: initNews, dict: initDict, py: initPy, notes: initNotes })[tab](); }
    else if (tab === "notes") renderNotes();
    window.scrollTo(0, 0);
    try { history.replaceState(null, "", "#" + tab); } catch (e) {}
  }
  $("#tabbar").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b && b.dataset.tab !== state.tab) show(b.dataset.tab); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-ext], a[data-site]"); if (!a) return;
    e.preventDefault(); openLink(a.getAttribute("href"));
  });

  /* ------------------------------------------------------------ NEWS */
  var NEWS_CATS = [
    ["", "Все темы"],
    ["models", "Модели", /модел|веса|бенчмарк|vlm|open-source|открыт/],
    ["agents", "Агенты", /агент/],
    ["chips", "Чипы и железо", /чип|железо|edge|hbm|nvidia|ускорит|полупровод|npu/],
    ["infra", "Инфраструктура и энергия", /инфра|энерг|цод|дата-центр|датацентр|гигаватт|api/],
    ["security", "Безопасность и регуляторика", /регулятор|безопасн|уязвим|safety|правила|закон|шифр|кибер|взлом|суд|экспорт/],
    ["robots", "Роботы, био, космос", /робот|био|космос|physical|spacex|антител/],
    ["research", "Исследования", /исследован|наука/]
  ];
  var PERIODS = [["", "За всё время"], ["7", "7 дней"], ["30", "30 дней"], ["utro", "Только утро ☀️"], ["vecher", "Только вечер 🌙"]];
  var news = { all: [], meta: {}, shown: 30, list: [] };
  function initNews() {
    var tb = toolbar("news", '<div class="search"><input id="nQ" type="search" placeholder="Поиск по выпускам" enterkeyhint="search"></div>' +
      '<select id="nCat" aria-label="Тема">' + NEWS_CATS.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>"; }).join("") + "</select>");
    var tb2 = el("div", { "class": "tools" }, '<select id="nPer" aria-label="Период" style="max-width:none;flex:1">' + PERIODS.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>"; }).join("") + "</select>");
    tb2.dataset.tab = "news"; tools.appendChild(tb2); toolbars.news2 = tb2; tb2.style.display = state.tab === "news" ? "" : "none";
    var v = $("#v-news"); v.innerHTML = skel(4);
    Promise.all([getJSON("/data/novosti.json"), getJSON("/data/novosti/digest/meta.json").catch(function () { return { items: {} }; })]).then(function (r) {
      news.all = (r[0] || []).filter(function (x) { return x && x.id; });
      news.meta = (r[1] && r[1].items) || {};
      news.all.forEach(function (x) {
        var m = news.meta[x.id] || {};
        x._tags = m.t || [];
        x._n = m.n; x._g = m.g;
        x._hay = norm([x.title, x.summary, x.topic, x._tags.join(" "), x.dateLabel].join(" "));
        x._cat = norm([x.title, x.topic, x._tags.join(" ")].join(" "));
      });
      renderNews();
    }).catch(function (e) { v.innerHTML = errBox(e); });
    $("#nQ").addEventListener("input", debounce(function () { news.shown = 30; renderNews(); }, 140));
    $("#nCat").addEventListener("change", function () { news.shown = 30; haptic("tab"); renderNews(); });
    $("#nPer").addEventListener("change", function () { news.shown = 30; haptic("tab"); renderNews(); });
  }
  function shortTitle(t) { return String(t || "").replace(/^Новости ИИ\s*·\s*\d{2}\.\d{2}\.\d{4}\s*·\s*/, ""); }
  function renderNews() {
    var q = norm($("#nQ").value.trim()), cat = $("#nCat").value, per = $("#nPer").value;
    var rx = null; NEWS_CATS.forEach(function (c) { if (c[0] === cat) rx = c[2] || null; });
    var now = Date.now();
    news.list = news.all.filter(function (x) {
      if (rx && !rx.test(x._cat)) return false;
      if (per === "utro" || per === "vecher") { if (!new RegExp("-" + per + "$").test(x.id)) return false; }
      else if (per) { var d = Date.parse(x.date + "T12:00:00+03:00"); if (isNaN(d) || now - d > (+per + 0.5) * 864e5) return false; }
      if (q) { var ws = q.split(/\s+/); for (var i = 0; i < ws.length; i++) if (x._hay.indexOf(ws[i]) < 0) return false; }
      return true;
    });
    var v = $("#v-news"); v.innerHTML = "";
    v.appendChild(el("div", { "class": "count" }, "Выпусков: " + news.list.length + (news.list.length !== news.all.length ? " из " + news.all.length : "") + " · свежие сверху"));
    if (!news.list.length) { v.appendChild(el("div", { "class": "empty" }, "Ничего не нашлось. Попробуйте другое слово или тему.")); return; }
    news.list.slice(0, news.shown).forEach(function (x) {
      var isU = /-utro$/.test(x.id);
      var c = el("div", { "class": "card tap", role: "button", tabindex: "0" });
      var row = el("div", { "class": "row" });
      var g = el("div", { "class": "grow" });
      g.innerHTML = '<div class="meta"><span class="badge">' + (isU ? "☀️ утро" : "🌙 вечер") + "</span><span>" + esc(x.dateLabel || x.date) + "</span>" + (x._n ? "<span>· " + x._n + " новостей</span>" : "") + "</div>" +
        "<h3>" + hl(shortTitle(x.title), q) + "</h3>" + '<p class="clip">' + hl(x.summary, q) + "</p>" +
        (x._tags.length ? '<div class="chips">' + x._tags.slice(0, 5).map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("") + "</div>" : "");
      row.appendChild(g); row.appendChild(starBtn("news", x.id, shortTitle(x.title), x.dateLabel)); c.appendChild(row);
      c.addEventListener("click", function () { haptic("tap"); openIssue(x.id); });
      c.addEventListener("keydown", function (e) { if (e.key === "Enter") openIssue(x.id); });
      v.appendChild(c);
    });
    if (news.list.length > news.shown) {
      var m = el("button", { type: "button", "class": "more" }, "Показать ещё (" + (news.list.length - news.shown) + ")");
      m.addEventListener("click", function () { news.shown += 30; renderNews(); }); v.appendChild(m);
    }
  }

  /* ------------------------------------------------------------ READER */
  var reader = $("#reader"), rBody = $("#rBody"), rStar = $("#rStar"), readerOpen = false, rCur = null, scrollKeep = 0;
  function backHandler() { closeReader(); }
  function openReaderShell(title) {
    scrollKeep = window.scrollY;
    $("#rTitle").textContent = title || "";
    rBody.innerHTML = skel(5); reader.scrollTop = 0;
    reader.classList.add("on"); reader.setAttribute("aria-hidden", "false"); readerOpen = true;
    document.body.style.overflow = "hidden";
    if (inTG && ver("6.1") && TG.BackButton) { try { TG.BackButton.onClick(backHandler); TG.BackButton.show(); } catch (e) {} }
  }
  function closeReader() {
    if (!readerOpen) return;
    reader.classList.remove("on"); reader.setAttribute("aria-hidden", "true"); readerOpen = false;
    document.body.style.overflow = ""; window.scrollTo(0, scrollKeep);
    if (inTG && ver("6.1") && TG.BackButton) { try { TG.BackButton.offClick(backHandler); TG.BackButton.hide(); } catch (e) {} }
    haptic("tap");
  }
  $("#rBack").addEventListener("click", closeReader);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeReader(); });
  function setStar() { if (!rCur) return; var on = isBm(rCur.type, rCur.id); rStar.textContent = on ? "⭐" : "☆"; }
  rStar.addEventListener("click", function () { if (!rCur) return; toggleBm(rCur.type, rCur.id, rCur.title, rCur.sub); setStar(); if (state.tab === "news") renderNews(); });

  function openIssue(id) {
    var base = news.all.find ? news.all.find(function (x) { return x.id === id; }) : null;
    openReaderShell((/-utro$/.test(id) ? "☀️ " : "🌙 ") + issueLabel(id));
    rCur = { type: "news", id: id, title: base ? shortTitle(base.title) : issueLabel(id), sub: base ? base.dateLabel : "" }; setStar();
    getJSON("/data/novosti/items/" + encodeURIComponent(id) + ".json").then(function (it) {
      rCur.title = shortTitle(it.title); rCur.sub = it.dateLabel || ""; setStar();
      rBody.innerHTML = renderBody(it);
      rBody.querySelectorAll("[data-jump]").forEach(function (a) {
        a.addEventListener("click", function (e) { e.preventDefault(); var t = document.getElementById(a.dataset.jump); if (t) { if (t.tagName === "DETAILS") t.open = true; reader.scrollTo({ top: t.offsetTop - 60, behavior: "smooth" }); } });
      });
      var nb = $("#rNote"); if (nb) nb.addEventListener("click", function () { closeReader(); show("notes"); openNoteForm({ title: "К выпуску " + issueLabel(id), tag: "новости", text: rCur.title + "\n" + location.origin + "/brief?id=" + id + "\n\n" }); });
    }).catch(function (e) { rBody.innerHTML = errBox(e); });
  }
  function renderBody(it) {
    var b = it.body || [], out = [], toc = [], inGloss = false, glossOpen = false, termOpen = false, n = 0;
    out.push('<p class="lead">' + esc(it.dateLabel || it.date) + (it.topic ? " · " + esc(it.topic) : "") + "</p>");
    out.push("<h1>" + esc(shortTitle(it.title)) + "</h1>");
    if (it.summary) out.push('<p class="lead">' + inline(it.summary) + "</p>");
    out.push("%%TOC%%");
    b.forEach(function (line, i) {
      line = String(line);
      if (/^#\s/.test(line) && i === 0) return; // page title duplicates h1
      var m;
      if ((m = /^##\s+(.*)/.exec(line)) && !/^###/.test(line)) {
        if (termOpen) { out.push("</div></details>"); termOpen = false; }
        if (glossOpen) { out.push("</div></details>"); glossOpen = false; }
        var t = m[1].trim(), aid = "s" + (++n);
        if (/^(\d+\.\s*)?Словар/i.test(t)) {
          inGloss = true; glossOpen = true;
          toc.push([aid, "📖 Словарь"]);
          out.push('<details class="acc gloss" id="' + aid + '"><summary><span class="t">📖 ' + esc(t) + '<span class="s">нажмите, чтобы раскрыть объяснения терминов</span></span></summary><div class="acc-body">');
        } else {
          inGloss = false; toc.push([aid, t.replace(/^\d+\.\s*/, "")]);
          out.push('<h2 id="' + aid + '">' + esc(t) + "</h2>");
        }
        return;
      }
      if ((m = /^###\s+(.*)/.exec(line))) {
        var tt = m[1].trim(), tags = [];
        tt = tt.replace(/\s*\[([^\]]+)\]/g, function (x, g) { tags.push(g); return ""; }).trim();
        if (inGloss) {
          if (termOpen) out.push("</div></details>");
          out.push('<details class="acc"><summary><span class="t">' + esc(tt) + '</span></summary><div class="acc-body">'); termOpen = true;
        } else {
          out.push("<h3>" + inline(tt) + "</h3>" + (tags.length ? '<div class="chips">' + tags.map(function (g) { return '<span class="chip">' + esc(g) + "</span>"; }).join("") + "</div>" : ""));
        }
        return;
      }
      if ((m = /^Источник(и)?:\s*(.*)$/i.exec(line))) {
        var urls = m[2].match(/https?:\/\/[^\s,;]+/g) || [];
        if (urls.length) { out.push(urls.map(function (u) { return '<a class="src" href="' + esc(u) + '" data-ext="1">🔗 <span>' + esc(u.replace(/^https?:\/\/(www\.)?/, "")) + "</span></a>"; }).join(" ")); return; }
      }
      var lm = /^(Что это|Зачем в сегодняшней сводке|Зачем важно|Зачем|Не путать с|Кто и что|Почему важно|Контекст):\s*(.*)$/.exec(line);
      if (lm) { out.push(ib(lmKind(lm[1]), lm[1], inline(lm[2]))); return; }
      if (/^[-•]\s+/.test(line)) { out.push("<p>• " + inline(line.replace(/^[-•]\s+/, "")) + "</p>"); return; }
      out.push("<p>" + inline(line) + "</p>");
    });
    if (termOpen) out.push("</div></details>");
    if (glossOpen) out.push("</div></details>");
    out.push('<div class="btns"><button class="btn ghost" id="rNote" type="button">📝 Заметка к выпуску</button><a class="btn ghost" data-site="1" href="/brief?id=' + esc(it.id) + '">🌐 Открыть на сайте</a></div>');
    var tocHtml = toc.length > 1 ? '<nav class="toc">' + toc.map(function (t) { return '<a href="#' + t[0] + '" data-jump="' + t[0] + '">' + esc(t[1]) + "</a>"; }).join("") + "</nav>" : "";
    return out.join("\n").replace("%%TOC%%", tocHtml);
  }

  /* ------------------------------------------------------------ DICTIONARY */
  var DICT_CATS = [
    ["", "Все категории"],
    ["agents", "Агенты", /^(агент|агенты|автоматизация)$/],
    ["models", "Модели и ИИ", /^(модел|модели|модель|ии|бенчмарки|обучение|метрика)$/],
    ["infra", "Инфраструктура и энергия", /^(инфра|инфраструктура|энергия)$/],
    ["chips", "Чипы и железо", /^(чип|чипы|железо)$/],
    ["security", "Безопасность и регуляторика", /^(безопасность|регуляторика|правила|регулирование|криптография)$/],
    ["robots", "Роботы", /^(робот|роботы|робототехника)$/],
    ["science", "Наука, био, космос", /^(исследование|исследования|наука|био|космос|математика)$/],
    ["business", "Рынок и продукты", /^(рынок|бизнес|продукт|организации)$/],
    ["tools", "RAG, инструменты, Python", /^(rag|инструменты|инструмент|стек|python|motomov|инженерия)$/],
    ["other", "Другое", null]
  ];
  var dict = { all: [], list: [], shown: 40 };
  function dictCat(tag) {
    var t = norm(tag);
    for (var i = 1; i < DICT_CATS.length - 1; i++) if (DICT_CATS[i][2].test(t)) return DICT_CATS[i][0];
    return "other";
  }
  function initDict() {
    toolbar("dict", '<div class="search"><input id="dQ" type="search" placeholder="Поиск по 1300+ терминам" enterkeyhint="search"></div>');
    var tb2 = el("div", { "class": "tools two", "data-tab": "dict" }, '<select id="dCat" aria-label="Категория">' + DICT_CATS.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>"; }).join("") + '</select><select id="dLet" aria-label="Буква"><option value="">Все буквы</option></select>');
    tools.appendChild(tb2); toolbars.dict2 = tb2; tb2.style.display = state.tab === "dict" ? "" : "none";
    var v = $("#v-dict"); v.innerHTML = skel(6);
    getJSON("/data/kb.json").then(function (kb) {
      dict.all = (kb || []).filter(function (x) { return x && x.title; }).map(function (x) {
        var first = (x.title.trim()[0] || "").toUpperCase().replace("Ё", "Е");
        if (!/[A-ZА-Я]/.test(first)) first = "#";
        return { id: x.id, title: x.title, tag: x.tag || "", what: x.what || "", why: x.why || "", nc: x.notConfuse || "", text: x.text || "", source: x.source || "", updated: x.updated || "",
          cat: dictCat(x.tag || ""), letter: first, _t: norm(x.title), _hay: norm([x.title, x.what, x.why, x.notConfuse, x.text && !x.what ? x.text : "", x.tag].join(" ")) };
      }).sort(function (a, b) { return a.title.localeCompare(b.title, "ru"); });
      var letters = {}; dict.all.forEach(function (x) { letters[x.letter] = (letters[x.letter] || 0) + 1; });
      var ls = Object.keys(letters).sort(function (a, b) { var ca = /[А-Я]/.test(a), cb = /[А-Я]/.test(b); if (ca !== cb) return ca ? -1 : 1; return a.localeCompare(b, "ru"); });
      $("#dLet").innerHTML = '<option value="">Все буквы</option>' + ls.map(function (l) { return '<option value="' + l + '">' + l + " (" + letters[l] + ")</option>"; }).join("");
      var cc = {}; dict.all.forEach(function (x) { cc[x.cat] = (cc[x.cat] || 0) + 1; });
      Array.prototype.forEach.call($("#dCat").options, function (o) { if (o.value) o.textContent += " (" + (cc[o.value] || 0) + ")"; });
      renderDict();
    }).catch(function (e) { v.innerHTML = errBox(e); });
    $("#dQ").addEventListener("input", debounce(function () { dict.shown = 40; renderDict(); }, 140));
    $("#dCat").addEventListener("change", function () { dict.shown = 40; haptic("tab"); renderDict(); });
    $("#dLet").addEventListener("change", function () { dict.shown = 40; haptic("tab"); renderDict(); });
  }
  function termCard(x, q) {
    var d = el("details", { "class": "acc" });
    d.innerHTML = '<summary><span class="t">' + hl(x.title, q) + '<span class="s">' + esc(x.tag) + (x.updated ? " · " + esc(x.updated.split("-").reverse().join(".")) : "") + "</span></span></summary>";
    var body = el("div", { "class": "acc-body" });
    var h = "";
    if (x.what) h += ib("what", "Что это", hl(x.what, q));
    if (x.why) h += ib("why", "Зачем упомянуто", hl(x.why, q));
    if (x.nc) h += ib("nc", "Не путать с", hl(x.nc, q));
    if (!x.what && x.text) h += '<p class="note-text">' + hl(x.text, q) + "</p>";
    body.innerHTML = h;
    var btns = el("div", { "class": "btns" });
    var bm = el("button", { type: "button", "class": "btn ghost" });
    var paint = function () { bm.textContent = isBm("term", x.id) ? "⭐ В заметках" : "☆ В заметки"; };
    paint(); bm.addEventListener("click", function () { toggleBm("term", x.id, x.title, x.what || x.text); paint(); });
    btns.appendChild(bm);
    if (/^\d{4}-\d{2}-\d{2}-(utro|vecher)$/.test(x.source)) {
      var s = el("button", { type: "button", "class": "btn ghost" }, "📰 Выпуск " + issueLabel(x.source));
      s.addEventListener("click", function () { if (!inited.news) { inited.news = true; initNews(); } openIssue(x.source); });
      btns.appendChild(s);
    }
    body.appendChild(btns); d.appendChild(body);
    d.addEventListener("toggle", function () { if (d.open) haptic("tap"); });
    return d;
  }
  function renderDict() {
    var q = norm($("#dQ").value.trim()), cat = $("#dCat").value, let_ = $("#dLet").value;
    var ws = q ? q.split(/\s+/) : [];
    var list = dict.all.filter(function (x) {
      if (cat && x.cat !== cat) return false;
      if (let_ && x.letter !== let_) return false;
      for (var i = 0; i < ws.length; i++) if (x._hay.indexOf(ws[i]) < 0) return false;
      return true;
    });
    if (q) list.sort(function (a, b) { var sa = a._t.indexOf(q) === 0 ? 0 : a._t.indexOf(q) > 0 ? 1 : 2, sb = b._t.indexOf(q) === 0 ? 0 : b._t.indexOf(q) > 0 ? 1 : 2; return sa - sb || a.title.localeCompare(b.title, "ru"); });
    dict.list = list;
    var v = $("#v-dict"); v.innerHTML = "";
    v.appendChild(el("div", { "class": "count" }, "Терминов: " + list.length + (list.length !== dict.all.length ? " из " + dict.all.length : "") + " · нажмите, чтобы раскрыть"));
    if (!list.length) { v.appendChild(el("div", { "class": "empty" }, "Такого термина пока нет в словаре.")); return; }
    var frag = document.createDocumentFragment();
    list.slice(0, dict.shown).forEach(function (x) { frag.appendChild(termCard(x, q)); });
    v.appendChild(frag);
    if (list.length > dict.shown) {
      var m = el("button", { type: "button", "class": "more" }, "Показать ещё 40 (осталось " + (list.length - dict.shown) + ")");
      m.addEventListener("click", function () { dict.shown += 40; renderDict(); }); v.appendChild(m);
    }
  }

  /* ------------------------------------------------------------ PYTHON */
  var PY_SRC = [["", "Всё"], ["basics", "Основы (шпаргалка)"], ["sprav", "Справочник Python"], ["metod", "Методичка"], ["gloss", "Словарь Python"], ["put", "Утренние дорожки"], ["ex", "Упражнения «Сделай сам» (" + EX_COUNT + ")"]];
  var py = { sprav: null, gloss: null, put: null, loaded: false };
  function initPy() {
    toolbar("py", '<div class="search"><input id="pQ" type="search" placeholder="print, словарь, исключения…" enterkeyhint="search"></div>' +
      '<select id="pSrc" aria-label="Раздел">' + PY_SRC.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>"; }).join("") + "</select>");
    var v = $("#v-py"); v.innerHTML = skel(5);
    Promise.all([
      getJSON("/data/spravochnik.json").catch(function () { return null; }),
      getJSON("/data/python-glossary.json").catch(function () { return []; }),
      getText("/put").then(parsePut).catch(function () { return []; })
    ]).then(function (r) { py.sprav = r[0]; py.gloss = r[1] || []; py.put = r[2] || []; py.loaded = true; renderPy(); });
    $("#pQ").addEventListener("input", debounce(renderPy, 140));
    $("#pSrc").addEventListener("change", function () { haptic("tab"); renderPy(); });
  }
  function parsePut(html) {
    var doc = new DOMParser().parseFromString(html, "text/html");
    return Array.prototype.map.call(doc.querySelectorAll("a.put-road"), function (a) {
      var l = a.querySelector(".put-road-label"), s = a.querySelector("strong"), sp = a.querySelectorAll("span");
      return { href: "/" + a.getAttribute("href").replace(/^\//, "").replace(/\.html$/, ""), label: l ? l.textContent.trim() : "", title: s ? s.textContent.trim() : a.textContent.trim(), sub: sp.length > 1 ? sp[sp.length - 1].textContent.trim() : "" };
    });
  }
  function unesc(t) { return String(t).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&"); }
  function codeBox(code) {
    return '<div class="codebox"><div class="codebox-h"><span class="cl">Код</span><span class="chbtns"><button type="button" class="copybtn wrapbtn" data-wrap="1" aria-label="Перенос строк" aria-pressed="true">↵ Перенос</button><button type="button" class="copybtn" data-copy="1" aria-label="Скопировать код">📋 Копировать</button></span></div><pre><code>' + esc(code) + "</code></pre></div>";
  }
  function codeBlock(code, out) {
    var isErr = /^\s*(Traceback|\w*Error\b|Ошибка)/.test(String(out || ""));
    return codeBox(code) + (out ? '<div class="outbox"><span class="ol">' + (isErr ? "Вывод (ошибка):" : "Вывод:") + "</span><pre>" + esc(out) + "</pre></div>" : "");
  }
  // wrap preference (global, remembered)
  var wrapOn = true; try { wrapOn = localStorage.getItem("atm_wrap") !== "0"; } catch (e) {}
  function applyWrap() { document.documentElement.setAttribute("data-wrap", wrapOn ? "on" : "off"); document.querySelectorAll("[data-wrap]").forEach(function (b) { if (b.tagName === "BUTTON") b.setAttribute("aria-pressed", wrapOn ? "true" : "false"); }); }
  applyWrap();
  new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { applyWrap(); return; } }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", function (e) {
    var w = e.target.closest("button[data-wrap]"); if (!w) return;
    e.stopPropagation(); wrapOn = !wrapOn; try { localStorage.setItem("atm_wrap", wrapOn ? "1" : "0"); } catch (x) {}
    applyWrap(); haptic("tab"); toast(wrapOn ? "Перенос строк включён" : "Перенос выключен — прокрутка вбок");
  });
  function sigBlock(sig) { return sig ? '<div class="sig"><span class="il">Как записывается</span><code>' + esc(sig) + "</code></div>" : ""; }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} document.body.removeChild(ta); return ok;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]"); if (!b) return;
    e.stopPropagation();
    var code = b.closest(".codebox").querySelector("pre").textContent;
    copyText(code).then(function () { b.textContent = "✓ Скопировано"; b.classList.add("done"); toast("Код скопирован"); haptic("ok"); setTimeout(function () { b.textContent = "📋 Копировать"; b.classList.remove("done"); }, 1600); });
  });
  function acc(title, sub, bodyHtml, q, open) {
    var d = el("details", { "class": "acc" });
    if (open) d.open = true;
    d.innerHTML = '<summary><span class="t">' + hl(title, q) + (sub ? '<span class="s">' + hl(sub, q) + "</span>" : "") + '</span></summary><div class="acc-body">' + bodyHtml + "</div>";
    d.addEventListener("toggle", function () { if (d.open) haptic("tap"); });
    return d;
  }
  function match(q, parts) { if (!q) return true; var h = norm(parts.join(" ")); return q.split(/\s+/).every(function (w) { return h.indexOf(w) >= 0; }); }
  function renderPy() {
    if (!py.loaded) return;
    var q = norm($("#pQ").value.trim()), src = $("#pSrc").value, v = $("#v-py"); v.innerHTML = "";
    var total = 0;
    if (!src && !q) {
      v.appendChild(el("div", { "class": "sec-title" }, "Открыть целиком"));
      v.appendChild(el("div", { "class": "grid2" },
        '<a class="tile" data-site="1" href="/metodichka"><b>📘 Методичка</b><span>7 глав, от основ до агентов</span></a>' +
        '<a class="tile" data-site="1" href="/spravochnik"><b>📗 Справочник</b><span>' + (py.sprav ? py.sprav.entries.length : 160) + " функций и методов</span></a>" +
        '<a class="tile" data-site="1" href="/slovar-python"><b>📙 Словарь Python</b><span>' + py.gloss.length + " терминов курса</span></a>" +
        '<a class="tile" data-site="1" href="/put"><b>🛤 Дорожки</b><span>' + py.put.length + " разборов с кодом</span></a>" +
        '<button type="button" class="tile tilebtn" data-goto-ex="1" style="grid-column:1/-1"><b>✍️ Упражнения «Сделай сам» · ' + EX_COUNT + '</b><span>задания из Методички с подсказками и решениями · выполнено: ' + exDoneCount() + " из " + EX_COUNT + "</span></button>"));
      var gx = v.querySelector("[data-goto-ex]"); if (gx) gx.addEventListener("click", function () { $("#pSrc").value = "ex"; haptic("tab"); renderPy(); window.scrollTo(0, 0); });
    }
    function section(title, items) { if (!items.length) return; total += items.length; v.appendChild(el("div", { "class": "sec-title" }, esc(title) + " · " + items.length)); items.forEach(function (n) { v.appendChild(n); }); }
    // basics
    if (!src || src === "basics") {
      section("Основы — шпаргалка", BASICS.filter(function (b) { return match(q, [b.t, b.d, b.code]); }).map(function (b) {
        return acc(b.t, b.d, codeBlock(b.code, b.out) + (b.tip ? ib("tip", "Помни", esc(b.tip)) : ""), q);
      }));
    }
    // spravochnik
    if ((!src || src === "sprav") && py.sprav) {
      var groups = py.sprav.groups || [];
      groups.forEach(function (g) {
        var ents = py.sprav.entries.filter(function (e) { return e.group === g.id && match(q, [e.name, e.sig, e.text, e.note, g.title]); });
        if (!ents.length) return;
        if (!q && src !== "sprav") { // compact: one accordion per group
          total += ents.length;
          var body = ents.map(function (e) { return '<p><code>' + esc(e.sig || e.name) + "</code><br>" + esc(e.text) + "</p>"; }).join("") + '<div class="btns"><button type="button" class="btn ghost" data-open-group="' + esc(g.title) + '">Подробно с примерами ›</button></div>';
          v.appendChild(acc("📗 " + g.title, (g.hint || "") + " · " + ents.length, body, q));
          return;
        }
        section("📗 " + g.title, ents.map(function (e) {
          return acc(e.name, e.text, ib("what", "Что делает", esc(e.text)) + sigBlock(e.sig) + (e.code ? codeBlock(e.code, e.out) : "") + (e.note ? ib("tip", "Важно", esc(e.note)) : "") +
            (e.url ? '<p><a data-ext="1" href="' + esc(e.url) + '">📄 Документация Python</a></p>' : ""), q);
        }));
      });
      v.querySelectorAll("[data-open-group]").forEach(function (b) { b.addEventListener("click", function () { $("#pSrc").value = "sprav"; $("#pQ").value = ""; renderPy(); var t = Array.prototype.find.call(v.querySelectorAll(".sec-title"), function (s) { return s.textContent.indexOf(b.dataset.openGroup) >= 0; }); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 130, behavior: "smooth" }); }); });
    }
    // metodichka
    if (!src || src === "metod") {
      var ms = [];
      METODICHKA.forEach(function (ch) {
        var secs = ch.s.filter(function (s) { return match(q, [s.t, ch.t]); });
        if (!secs.length && !match(q, [ch.t])) return;
        var body = (secs.length ? secs : ch.s).map(function (s) { return '<p><a data-site="1" href="/metodichka#' + encodeURIComponent(s.id) + '">› ' + hl(s.t, q) + "</a></p>"; }).join("") +
          '<div class="btns"><a class="btn ghost" data-site="1" href="/metodichka#' + ch.id + '">Открыть главу</a></div>';
        ms.push(acc("📘 " + ch.t, ch.s.length + " разделов", body, q, !!q));
      });
      section("Методичка", ms);
    }
    // glossary
    if (!src || src === "gloss") {
      var gl = py.gloss.filter(function (x) { return match(q, [x.title, x.what, x.aliases, x.module]); });
      if (!q && !src) gl = gl.slice(0, 8);
      section("Словарь Python" + (!q && !src ? " (первые 8)" : ""), gl.map(function (x) {
        return acc(x.title, [x.tag, x.module].filter(Boolean).join(" · "), ib("what", "Что это", hl(x.what, q)) + (x.why ? ib("why", "Зачем", esc(x.why)) : "") + (x.notConfuse ? ib("nc", "Не путать с", esc(x.notConfuse)) : ""), q);
      }));
      if (!q && !src && py.gloss.length > 8) { var mb = el("button", { type: "button", "class": "more" }, "Весь словарь Python (" + py.gloss.length + ")"); mb.addEventListener("click", function () { $("#pSrc").value = "gloss"; renderPy(); window.scrollTo(0, 0); }); v.appendChild(mb); }
    }
    // put
    if (!src || src === "put") {
      var pl = py.put.filter(function (x) { return match(q, [x.title, x.sub, x.label]); });
      if (!q && !src) pl = pl.slice(0, 5);
      section("Утренние дорожки" + (!q && !src ? " (свежие)" : ""), pl.map(function (x) {
        var c = el("a", { "class": "card tap", href: x.href, "data-site": "1", style: "display:block;color:inherit" });
        c.innerHTML = '<div class="meta">' + esc(x.label) + "</div><h3>" + hl(x.title, q) + "</h3>" + (x.sub ? '<p class="clip">' + hl(x.sub, q) + "</p>" : "");
        return c;
      }));
      if (!q && !src && py.put.length > 5) { var mp = el("button", { type: "button", "class": "more" }, "Все дорожки (" + py.put.length + ")"); mp.addEventListener("click", function () { $("#pSrc").value = "put"; renderPy(); window.scrollTo(0, 0); }); v.appendChild(mp); }
    }
    if (src === "ex") { renderExercises(v, q); return; }
    if (!total) v.appendChild(el("div", { "class": "empty" }, "Ничего не нашлось. Попробуйте «print», «dict», «файл» или «исключение»."));
  }

  /* ------------------------------------------------------------ EXERCISES («Сделай сам») */
  var ex = { list: null, loading: null, filter: "all", shown: 25 };
  function loadEx() {
    if (ex.list) return Promise.resolve(ex.list);
    if (!ex.loading) ex.loading = getText("/js/tg-exercises.js?v=3").then(function (t) { var w = {}; (new Function("window", t))(w); ex.list = w.__TG_EX || []; return ex.list; });
    return ex.loading;
  }
  function exDone() { var o = DB.p_ex; return (o && o.ids) || []; }
  function exDoneCount() { return exDone().length; }
  function exIsDone(id) { return exDone().indexOf(id) >= 0; }
  function exSetDone(id, on) {
    var ids = exDone().filter(function (x) { return x !== id; }); if (on) ids.push(id);
    DB.p_ex = { ids: ids, ts: Date.now() };
    Store.set("p_ex", DB.p_ex).catch(function () { toast("Не удалось сохранить прогресс"); });
    haptic(on ? "ok" : "tap");
  }
  function exBody(html) {   // sanitized HTML from the build: turn <pre> into code boxes
    return html.replace(/<pre>([\s\S]*?)<\/pre>/g, function (m, c) { return codeBox(unesc(c)); });
  }
  function exTitle(x) { return /^Упражнение «сделай сам»|^Сделай сам/i.test(x.title) ? "Сделай сам · " + x.sec.replace(/^\d+\.\d+\.\s*/, "") : x.title.replace(/^Упражнение\s*/i, "№ "); }
  function renderExercises(v, q) {
    v.innerHTML = skel(4);
    Promise.all([loadEx(), dbReady]).then(function (r) {
      var list = r[0];
      if ($("#pSrc").value !== "ex") return;
      v.innerHTML = "";
      var done = exDone().filter(function (id) { return list.some(function (x) { return x.id === id; }); }).length;
      var pct = Math.round(100 * done / (list.length || 1));
      var head = el("div", { "class": "card exhead" });
      head.innerHTML = '<div class="meta"><b style="color:var(--text)">Мой прогресс</b><span id="exProg">' + done + " из " + list.length + " · " + pct + '%</span></div><div class="bar"><i id="exBar" style="width:' + pct + '%"></i></div>' +
        '<div class="seg" style="margin-top:10px"><button type="button" data-exf="all" class="' + (ex.filter === "all" ? "on" : "") + '">Все</button><button type="button" data-exf="todo" class="' + (ex.filter === "todo" ? "on" : "") + '">Не сделаны</button><button type="button" data-exf="done" class="' + (ex.filter === "done" ? "on" : "") + '">Выполнены</button></div>';
      head.addEventListener("click", function (e) { var b = e.target.closest("[data-exf]"); if (!b) return; ex.filter = b.dataset.exf; ex.shown = 25; haptic("tab"); renderExercises(v, q); });
      v.appendChild(head);
      var rows = list.filter(function (x) {
        var d = exIsDone(x.id);
        if (ex.filter === "todo" && d) return false; if (ex.filter === "done" && !d) return false;
        return match(q, [x.title, x.sec, x.ch, x.task.replace(/<[^>]+>/g, " ")]);
      });
      v.appendChild(el("div", { "class": "count" }, "Упражнений: " + rows.length + (rows.length !== list.length ? " из " + list.length : "") + " · по порядку Методички"));
      if (!rows.length) { v.appendChild(el("div", { "class": "empty" }, ex.filter === "done" ? "Пока ничего не отмечено выполненным." : "Ничего не нашлось.")); return; }
      var lastSec = null;
      rows.slice(0, ex.shown).forEach(function (x) {
        if (x.sec !== lastSec) { lastSec = x.sec; v.appendChild(el("div", { "class": "sec-title" }, esc(x.chn + " · " + x.sec))); }
        var d = el("details", { "class": "acc exitem" + (exIsDone(x.id) ? " done" : "") });
        var task = '<div class="ib what"><span class="il">Задание</span><div class="it">' + exBody(x.task) + "</div></div>";
        var hint = x.hint ? '<details class="acc inner"><summary><span class="t">💡 Подсказка</span></summary><div class="acc-body">' + exBody(x.hint) + "</div></details>" : "";
        var sol = x.sol ? '<details class="acc inner"><summary><span class="t">✅ Решение</span><span class="s">сначала попробуйте сами</span></summary><div class="acc-body">' + exBody(x.sol) + "</div></details>" : "";
        d.innerHTML = '<summary><span class="t"><span class="exmark">' + (exIsDone(x.id) ? "✓" : "○") + "</span> " + hl(exTitle(x), q) + '<span class="s">' + esc(x.chn + " · " + x.sec) + "</span></span></summary>" +
          '<div class="acc-body">' + task + hint + sol +
          '<label class="chk"><input type="checkbox"' + (exIsDone(x.id) ? " checked" : "") + '><span>Выполнено ✓</span></label>' +
          '<div class="btns"><a class="btn ghost" data-site="1" href="/metodichka#' + encodeURIComponent(x.secid) + '">📘 Раздел в Методичке</a></div></div>';
        d.querySelector(".chk input").addEventListener("change", function (e) {
          exSetDone(x.id, e.target.checked); d.classList.toggle("done", e.target.checked); d.querySelector(".exmark").textContent = e.target.checked ? "✓" : "○";
          var n = exDone().filter(function (id) { return list.some(function (y) { return y.id === id; }); }).length, p2 = Math.round(100 * n / list.length);
          var pe = $("#exProg"), pb = $("#exBar"); if (pe) pe.textContent = n + " из " + list.length + " · " + p2 + "%"; if (pb) pb.style.width = p2 + "%";
          toast(e.target.checked ? "Отмечено: выполнено ✓" : "Снята отметка");
        });
        d.addEventListener("toggle", function () { if (d.open) haptic("tap"); });
        v.appendChild(d);
      });
      if (rows.length > ex.shown) {
        var m = el("button", { type: "button", "class": "more" }, "Показать ещё 25 (осталось " + (rows.length - ex.shown) + ")");
        m.addEventListener("click", function () { ex.shown += 25; renderExercises(v, q); }); v.appendChild(m);
      }
    }).catch(function (e) { v.innerHTML = errBox(e); });
  }

  /* ------------------------------------------------------------ OFFLINE */
  var OFF = { urls: null, busy: false };
  function offTs() { try { return +localStorage.getItem("atm_off_ts") || 0; } catch (e) { return 0; } }
  function fmtTs(ts) { var d = new Date(ts), z = function (n) { return (n < 10 ? "0" : "") + n; }; return z(d.getDate()) + "." + z(d.getMonth() + 1) + " " + z(d.getHours()) + ":" + z(d.getMinutes()); }
  function offList() {
    return getJSON("/data/novosti.json").then(function (all) {
      var ids = (all || []).slice(0, 10).map(function (x) { return x.id; });
      var shell = ["/tg", "/js/tg-app.js", "/css/tg-app.css", "/js/tg-exercises.js", "/data/novosti.json", "/data/novosti/digest/meta.json"];
      var data = ids.map(function (id) { return "/data/novosti/items/" + id + ".json"; }).concat(["/data/spravochnik.json", "/data/python-glossary.json", "/put", "/data/kb.json"]);
      return shell.concat(data).map(function (u) { return { url: u, mode: "cors" }; }).concat([{ url: "https://telegram.org/js/telegram-web-app.js", mode: "no-cors" }]);
    });
  }
  function offStatus() {
    var el_ = $("#offStatus"), pill = $("#offBtn"); if (!pill) return;
    var offline = navigator.onLine === false, ts = offTs();
    pill.classList.toggle("is-off", offline); pill.classList.toggle("is-ok", !offline && !!ts);
    pill.textContent = offline ? "⚡ Офлайн-режим" : (ts ? "📥 Офлайн ✓" : "📥 Офлайн");
    if (el_) el_.innerHTML = offline ? '<b>Нет сети.</b> Работаем из сохранённой копии.' + (ts ? " Копия от " + fmtTs(ts) + "." : " Но копия не сохранялась — данные могут быть недоступны.") : (ts ? "✓ Готово к офлайну · " + fmtTs(ts) : "Копия ещё не сохранена.");
  }
  function registerSW() {
    if (!("serviceWorker" in navigator)) return Promise.resolve(false);
    return navigator.serviceWorker.register("/tg-sw.js", { scope: "/tg" }).then(function () { return true; }, function () { return false; });
  }
  function saveOffline() {
    if (OFF.busy) return; OFF.busy = true;
    var btn = $("#offSave"), prog = $("#offProg"), bar = $("#offBar"), msg = $("#offMsg");
    btn.disabled = true; prog.style.display = ""; msg.textContent = "Готовим список…";
    if (!window.caches) { msg.textContent = "Этот браузер не поддерживает офлайн-хранилище."; btn.disabled = false; OFF.busy = false; return; }
    offList().then(function (items) {
      return caches.open(OFF_CACHE).then(function (c) {
        var done = 0, fail = 0, bytes = 0, i = 0, conc = 3;
        function step() {
          if (i >= items.length) return Promise.resolve();
          var it = items[i++];
          msg.textContent = "Сохраняем " + (done + fail + 1) + " из " + items.length + "…";
          return fetch(it.url, { cache: "reload", mode: it.mode }).then(function (r) {
            if (!(r.ok || r.type === "opaque")) throw new Error(r.status);
            return r.clone().blob().then(function (b) { bytes += b.size; return c.put(it.url, r); });
          }).then(function () { done++; }, function () { fail++; }).then(function () { bar.style.width = Math.round(100 * (done + fail) / items.length) + "%"; return step(); });
        }
        var ws = []; for (var k = 0; k < conc; k++) ws.push(step());
        return Promise.all(ws).then(function () { return { done: done, fail: fail, bytes: bytes, total: items.length }; });
      });
    }).then(function (r) {
      return registerSW().then(function (sw) {
        if (r.done >= r.total - 1) { try { localStorage.setItem("atm_off_ts", String(Date.now())); } catch (e) {} haptic("ok"); }
        msg.innerHTML = r.fail ? "Сохранено " + r.done + " из " + r.total + ". Не удалось: " + r.fail + " — повторите при хорошем интернете." :
          "Сохранено файлов: " + r.done + " (~" + Math.max(1, Math.round(r.bytes / 1048576 * 10) / 10) + " МБ)." + (sw ? "" : " Запуск без сети в этой версии приложения может не работать — но данные внутри открытого мини-приложения будут доступны.");
        offStatus();
      });
    }).catch(function (e) { msg.textContent = "Ошибка сохранения: " + (e && e.message || e); }).then(function () { btn.disabled = false; btn.textContent = "Обновить копию"; OFF.busy = false; setTimeout(function () { prog.style.display = "none"; bar.style.width = "0"; }, 1200); });
  }
  function clearOffline() {
    var go = function (ok) { if (!ok) return; (window.caches ? caches.delete(OFF_CACHE) : Promise.resolve()).then(function () {
      try { localStorage.removeItem("atm_off_ts"); } catch (e) {}
      if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { if (/\/tg-sw\.js$/.test((r.active && r.active.scriptURL) || "")) r.unregister(); }); });
      $("#offMsg").textContent = "Сохранённая копия удалена."; $("#offSave").textContent = "Сохранить для офлайна"; offStatus(); }); };
    if (inTG && ver("6.2") && TG.showConfirm) TG.showConfirm("Удалить сохранённую офлайн-копию?", go); else go(window.confirm("Удалить сохранённую офлайн-копию?"));
  }
  function initOffline() {
    var pill = $("#offBtn"), sheet = $("#offSheet"); if (!pill || !sheet) return;
    pill.addEventListener("click", function () { sheet.classList.add("on"); offStatus(); haptic("tap"); });
    $("#offClose").addEventListener("click", function () { sheet.classList.remove("on"); });
    sheet.addEventListener("click", function (e) { if (e.target === sheet) sheet.classList.remove("on"); });
    $("#offSave").addEventListener("click", saveOffline);
    $("#offClear").addEventListener("click", clearOffline);
    window.addEventListener("online", function () { offStatus(); toast("Сеть вернулась"); });
    window.addEventListener("offline", function () { offStatus(); toast("Нет сети — работаем офлайн"); });
    if (offTs()) { $("#offSave").textContent = "Обновить копию"; registerSW(); }
    else if (window.caches) caches.has(OFF_CACHE).then(function (h) { if (h) { $("#offSave").textContent = "Обновить копию"; } });
    offStatus();
  }

  /* ------------------------------------------------------------ NOTES */
  var notesSeg = "notes";
  function initNotes() {
    toolbar("notes", '<div class="seg" style="flex:1"><button type="button" data-seg="notes" class="on">📝 Мои заметки</button><button type="button" data-seg="bm">⭐ Закладки</button></div>');
    toolbars.notes.addEventListener("click", function (e) { var b = e.target.closest("[data-seg]"); if (!b) return; notesSeg = b.dataset.seg; toolbars.notes.querySelectorAll("[data-seg]").forEach(function (x) { x.classList.toggle("on", x === b); }); haptic("tab"); renderNotes(); });
    $("#v-notes").innerHTML = skel(3);
    dbReady.then(renderNotes);
  }
  function items(prefix) { return Object.keys(DB).filter(function (k) { return k.indexOf(prefix) === 0 && DB[k]; }).map(function (k) { var o = DB[k]; o._k = k; return o; }).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }); }
  function renderNotes() {
    if (!inited.notes) return;
    var v = $("#v-notes"); v.innerHTML = "";
    if (notesSeg === "notes") {
      var add = el("button", { type: "button", "class": "btn", style: "width:100%;margin-top:12px" }, "＋ Новая заметка");
      add.addEventListener("click", function () { openNoteForm({}); });
      v.appendChild(add);
      v.appendChild(el("div", { id: "noteForm" }));
      var ns = items("n_");
      if (!ns.length) v.appendChild(el("div", { "class": "empty" }, "Заметок пока нет.<br>Сохраняйте мысли, идеи и выводы из сводок — всё хранится в вашем Telegram."));
      ns.forEach(function (n) {
        var c = el("div", { "class": "card" });
        c.innerHTML = '<div class="meta">' + (n.tag ? '<span class="chip">#' + esc(n.tag) + "</span>" : "") + "<span>" + new Date(n.ts).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) + "</span></div>" +
          "<h3>" + esc(n.title || "Без названия") + '</h3><p class="note-text">' + inline(n.text || "") + "</p>";
        var bt = el("div", { "class": "btns" });
        var e1 = el("button", { type: "button", "class": "btn ghost" }, "✏️ Изменить"); e1.addEventListener("click", function () { openNoteForm(n); });
        var e2 = el("button", { type: "button", "class": "btn danger" }, "🗑 Удалить");
        e2.addEventListener("click", function () {
          var go = function (ok) { if (!ok) return; delete DB[n._k]; Store.del(n._k).catch(function () {}); haptic("warn"); toast("Заметка удалена"); renderNotes(); };
          if (inTG && ver("6.2") && TG.showConfirm) TG.showConfirm("Удалить заметку «" + (n.title || "без названия").slice(0, 60) + "»?", go); else go(window.confirm("Удалить заметку?"));
        });
        bt.appendChild(e1); bt.appendChild(e2); c.appendChild(bt); v.appendChild(c);
      });
    } else {
      var bs = items("b_");
      if (!bs.length) v.appendChild(el("div", { "class": "empty" }, "Закладок пока нет.<br>Нажмите ☆ у выпуска или «В заметки» у термина."));
      var groups = [["news", "📰 Выпуски"], ["term", "📖 Термины"]];
      groups.forEach(function (g) {
        var list = bs.filter(function (b) { return b.type === g[0]; }); if (!list.length) return;
        v.appendChild(el("div", { "class": "sec-title" }, g[1] + " · " + list.length));
        list.forEach(function (b) {
          var c = el("div", { "class": "card tap" }), row = el("div", { "class": "row" }), gr = el("div", { "class": "grow" });
          gr.innerHTML = '<div class="meta">' + esc(g[0] === "news" ? issueLabel(b.id) : "термин") + "</div><h3>" + esc(b.title) + "</h3>" + (b.sub ? '<p class="clip">' + esc(b.sub) + "</p>" : "");
          var rm = el("button", { type: "button", "class": "star on", "aria-label": "Убрать" }, "✕");
          rm.addEventListener("click", function (e) { e.stopPropagation(); delete DB[b._k]; Store.del(b._k).catch(function () {}); haptic("tap"); toast("Убрано из закладок"); renderNotes(); });
          row.appendChild(gr); row.appendChild(rm); c.appendChild(row);
          c.addEventListener("click", function () {
            haptic("tap");
            if (b.type === "news") { if (!inited.news) { inited.news = true; initNews(); } openIssue(b.id); }
            else openTerm(b.id);
          });
          v.appendChild(c);
        });
      });
    }
    v.appendChild(el("div", { "class": "storage" }, "Хранилище: " + esc(Store.kind) + "."));
  }
  function openTerm(id) {
    getJSON("/data/kb.json").then(function (kb) {
      var x = (kb || []).find(function (t) { return t.id === id; });
      if (!x) { toast("Термин не найден"); return; }
      openReaderShell("📖 Термин"); rCur = { type: "term", id: x.id, title: x.title, sub: x.what || x.text }; setStar();
      rBody.innerHTML = "<h1>" + esc(x.title) + '</h1><p class="lead">' + esc(x.tag || "") + "</p>" +
        (x.what ? ib("what", "Что это", inline(x.what)) : "") + (x.why ? ib("why", "Зачем упомянуто", inline(x.why)) : "") +
        (x.notConfuse ? ib("nc", "Не путать с", inline(x.notConfuse)) : "") + (!x.what && x.text ? '<p class="note-text">' + inline(x.text) + "</p>" : "") +
        (/^\d{4}-\d{2}-\d{2}-(utro|vecher)$/.test(x.source || "") ? '<div class="btns"><button type="button" class="btn ghost" id="tSrc">📰 Выпуск ' + issueLabel(x.source) + "</button></div>" : "");
      var s = $("#tSrc"); if (s) s.addEventListener("click", function () { if (!inited.news) { inited.news = true; initNews(); } openIssue(x.source); });
    });
  }
  function openNoteForm(n) {
    var box = $("#noteForm"); if (!box) { notesSeg = "notes"; renderNotes(); box = $("#noteForm"); }
    box.innerHTML = '<div class="card form"><input id="fT" maxlength="120" placeholder="Заголовок"><input id="fG" maxlength="30" placeholder="Тег (например: агенты, python, идея)">' +
      '<textarea id="fX" maxlength="3500" placeholder="Текст заметки"></textarea><div class="btns"><button type="button" class="btn" id="fS">Сохранить</button><button type="button" class="btn ghost" id="fC">Отмена</button></div></div>';
    $("#fT").value = n.title || ""; $("#fG").value = n.tag || ""; $("#fX").value = n.text || "";
    $("#fC").addEventListener("click", function () { box.innerHTML = ""; });
    $("#fS").addEventListener("click", function () {
      var t = $("#fT").value.trim(), x = $("#fX").value.trim(), g = $("#fG").value.trim().replace(/^#/, "");
      if (!t && !x) { toast("Заметка пустая"); haptic("warn"); return; }
      var k = n._k || ("n_" + Date.now().toString(36));
      var o = { title: t.slice(0, 120), tag: g.slice(0, 30), text: x.slice(0, 3500), ts: Date.now() };
      DB[k] = o; Store.set(k, o).then(function () { toast("Сохранено ✓"); }).catch(function () { toast("Не удалось сохранить"); });
      haptic("ok"); renderNotes();
    });
    $("#fT").focus(); box.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ------------------------------------------------------------ boot */
  initOffline();
  // Warm up the glossary (1.7 MB JSON) in the background after the news list is painted,
  // only on a decent connection, so opening «Словарь» is instant.
  function idlePrefetch() {
    var c = navigator.connection || {};
    if (c.saveData || /(^|-)2g$/.test(c.effectiveType || "")) return;
    var go = function () { if (!cache["/data/kb.json"]) getJSON("/data/kb.json").catch(function () { delete cache["/data/kb.json"]; }); };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 4000 }); else setTimeout(go, 1800);
  }
  getJSON("/data/novosti.json").then(function () { setTimeout(idlePrefetch, 600); }, function () {});
  var start = (location.hash || "").replace("#", "");
  var sp = inTG && TG.initDataUnsafe && TG.initDataUnsafe.start_param;
  if (sp && /^(news|dict|py|notes)$/.test(sp)) start = sp;
  show(/^(news|dict|py|notes)$/.test(start) ? start : "news", true);
  if (sp && /^\d{4}-\d{2}-\d{2}-(utro|vecher)$/.test(sp)) openIssue(sp);
})();
