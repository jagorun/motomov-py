/* Словарь терминов методички: панель с автодополнением и карточками.
   Общий модуль для офлайн-читалки и сайта py.motomov.ru/metodichka.
   DictUI.init({data, go(anchorId, {dict: cardId}), label(anchorId)}) */
(function (global) {
  "use strict";
  var EN = "qwertyuiop[]asdfghjkl;'zxcvbnm,.`", RU = "йцукенгшщзхъфывапролджэячсмитьбюё";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(s) {
    return String(s || "").toLowerCase().replace(/ё/g, "е").replace(/[`«»"“”]/g, "")
      .replace(/\(\s*\)/g, "").replace(/\(.*?\)/g, function (m) { return " " + m.slice(1, -1) + " "; })
      .replace(/^[.\s]+/, "").replace(/\s+/g, " ").trim();
  }
  function swapLayout(s) {
    var out = "", i, c, k;
    for (i = 0; i < s.length; i++) {
      c = s[i]; k = EN.indexOf(c);
      if (k >= 0) out += RU[k]; else { k = RU.indexOf(c); out += k >= 0 ? EN[k] : c; }
    }
    return out;
  }
  function inlineMd(s) { // `код` → <code>, остальное экранировано
    return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  }
  /* --- подсветка Python (та же палитра, что в читалке) --- */
  var KW = /^(False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)$/;
  var BI = /^(print|len|range|int|str|float|dict|list|set|tuple|bool|type|isinstance|enumerate|zip|sorted|reversed|min|max|sum|any|all|open|next|iter|map|filter|repr|super|object|round|abs|divmod|input|hash|id|getattr|hasattr|callable|Exception|ValueError|TypeError|KeyError|IndexError|RuntimeError)$/;
  var RX = /(#[^\n]*)|([rRbBfFuU]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(@[\w.]+)|(\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_]\w*)/g;
  function hl(src) {
    var out = "", last = 0, m, prev = "";
    RX.lastIndex = 0;
    while ((m = RX.exec(src))) {
      out += esc(src.slice(last, m.index)); last = RX.lastIndex;
      var s = esc(m[0]), cls = "";
      if (m[1]) cls = "c"; else if (m[2]) cls = "s"; else if (m[3]) cls = "d"; else if (m[4]) cls = "n";
      else if (KW.test(m[0])) cls = "k"; else if (prev === "def" || prev === "class") cls = "f"; else if (BI.test(m[0])) cls = "b";
      out += cls ? '<span class="dx-' + cls + '">' + s + "</span>" : s;
      if (m[5]) prev = m[0];
    }
    return out + esc(src.slice(last));
  }

  function DictUI(opts) {
    var self = this, D = opts.data || { cards: [] };
    var cards = D.cards || [];
    var byId = {}; cards.forEach(function (c) { byId[c.id] = c; });
    // ключи поиска
    cards.forEach(function (c) {
      var keys = [c.n].concat(c.a || []);
      c._k = keys.map(norm).filter(Boolean);
      c._t = norm(c.n + " " + (c.a || []).join(" ") + " " + String(c.d).replace(/<[^>]+>/g, ""));
    });
    this.cards = cards; this.byId = byId;

    function rank(c, q) {
      var best = 9, i, k;
      for (i = 0; i < c._k.length; i++) {
        k = c._k[i];
        if (k === q) return 0;
        if (k.indexOf(q) === 0) best = Math.min(best, 1);
        else if ((" " + k).indexOf(" " + q) >= 0 || k.indexOf("." + q) >= 0) best = Math.min(best, 2);
        else if (q.length >= 3 && k.indexOf(q) >= 0) best = Math.min(best, 3);
      }
      if (best === 9 && q.length >= 3 && c._t.indexOf(q) >= 0) best = 5;
      return best;
    }
    /* найти карточки: регистр, скобки, ё/е, раскладка клавиатуры — неважны */
    this.find = function (qs, limit) {
      var q = norm(qs); if (!q) return [];
      var tryQ = [q], sw = norm(swapLayout(q)); if (sw !== q) tryQ.push(sw);
      var res = [];
      cards.forEach(function (c) {
        var r = 9;
        tryQ.forEach(function (x, j) { var v = rank(c, x) + (j ? 0.5 : 0); if (v < r) r = v; });
        if (r < 9) res.push([r + (c.full ? 0 : 0.3), c]);
      });
      res.sort(function (a, b) { return a[0] - b[0] || a[1].n.length - b[1].n.length; });
      return res.slice(0, limit || 30).map(function (x) { return x[1]; });
    };

    /* ---------- разметка панели ---------- */
    var root = document.createElement("div");
    root.className = "dx"; root.hidden = true;
    root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Словарь терминов");
    root.innerHTML =
      '<div class="dx-box">' +
      '<div class="dx-head"><b class="dx-title">📖 Словарь</b>' +
      '<input class="dx-q" type="search" placeholder="range, API, append, f-строка, токен…" autocomplete="off" spellcheck="false" aria-label="Термин">' +
      '<button type="button" class="dx-x" aria-label="Закрыть словарь">✕</button></div>' +
      '<div class="dx-sug" role="listbox"></div>' +
      '<div class="dx-body"></div></div>';
    (opts.mount || document.body).appendChild(root);
    var q = root.querySelector(".dx-q"), sug = root.querySelector(".dx-sug"), body = root.querySelector(".dx-body");
    var sel = -1, cur = null, list = [];
    this.root = root;

    function cats() {
      var m = {}, order = [];
      cards.forEach(function (c) { if (!m[c.c]) { m[c.c] = []; order.push(c.c); } m[c.c].push(c); });
      return order.map(function (k) { return [k, m[k]]; });
    }
    function home() {
      cur = null;
      var full = cards.filter(function (c) { return c.full; }).length;
      var html = '<p class="dx-muted">' + cards.length + " терминов: " + full + " подробных карточек (определение, как пишется, картинка из жизни, пример с выводом, где применяется, типичная ошибка, задание с ответом) и " +
        (cards.length - full) + " кратких из указателя методички. Начни набирать — регистр, скобки и раскладка клавиатуры неважны.</p>" +
        (opts.page ? '<p class="dx-muted"><a class="dx-page" href="' + esc(opts.page) + '">Весь словарь на одной странице: А–Я и по разделам →</a></p>' : "");
      cats().forEach(function (kv) {
        html += '<details class="dx-cat"' + (kv[0] === "Встроенные функции" ? " open" : "") + '><summary>' + esc(kv[0]) + ' <span class="dx-muted">' + kv[1].length + "</span></summary><div class=\"dx-chips\">" +
          kv[1].slice().sort(function (a, b) { return a.n.localeCompare(b.n, "ru"); }).map(function (c) { return '<a href="#dict=' + encodeURIComponent(c.id) + '" data-card="' + esc(c.id) + '">' + esc(c.n) + "</a>"; }).join("") + "</div></details>";
      });
      body.innerHTML = html; body.scrollTop = 0;
    }
    function placesHtml(c) {
      if (!c.p || !c.p.length) return '<p class="dx-muted">Отдельного места в методичке пока нет.</p>';
      return '<ul class="dx-places">' + c.p.map(function (p) {
        return '<li><a href="#' + esc(p[0]) + '" data-place="' + esc(p[0]) + '">' + (p[2] ? "★ " : "") + esc(p[1]) + "</a></li>";
      }).join("") + "</ul>";
    }
    function show(c) {
      cur = c; hideSug();
      var html = '<article class="dx-card" data-id="' + esc(c.id) + '">' +
        '<div class="dx-cat-l">' + esc(c.c) + (c.full ? "" : " · кратко") + "</div>" +
        "<h2>" + esc(c.n) + "</h2>" +
        (c.a && c.a.length ? '<div class="dx-aka">Ещё ищут: ' + c.a.slice(0, 8).map(esc).join(", ") + "</div>" : "") +
        '<h3>Что это</h3><div class="dx-def">' + (c.full ? inlineMd(c.d) : c.d) + "</div>";
      if (c.sy) html += '<h3>Как пишется</h3><pre class="dx-code dx-syn"><code>' + hl(c.sy.replace(/\n$/, "")) + "</code></pre>";
      if (c.pi) html += '<h3>Картинка из жизни</h3><p class="dx-pic">' + inlineMd(c.pi) + "</p>";
      if (c.x) {
        html += '<h3>Пример</h3><pre class="dx-code"><button type="button" class="dx-cp">копировать</button><code>' + hl(c.x.replace(/\n$/, "")) + "</code></pre>";
        if (c.o) html += '<div class="dx-out-l">Вывод (пример запущен на Python 3.13):</div><pre class="dx-out">' + esc(c.o) + "</pre>";
      }
      if (c.u) html += "<h3>Где и когда применяется</h3><p>" + inlineMd(c.u) + "</p>";
      if (c.e) html += '<h3>Типичная ошибка</h3><p class="dx-err">' + inlineMd(c.e) + "</p>";
      if (c.t) {
        html += '<h3>Сделай сам</h3><div class="dx-task"><p>' + inlineMd(c.t) + "</p>" +
          '<details class="dx-ans"><summary>Показать ответ</summary>' + (c.ta ? "<p>" + inlineMd(c.ta) + "</p>" : "") +
          (c.tx ? '<pre class="dx-code"><button type="button" class="dx-cp">копировать</button><code>' + hl(c.tx.replace(/\n$/, "")) + "</code></pre>" : "") +
          (c.to ? '<div class="dx-out-l">Вывод:</div><pre class="dx-out">' + esc(c.to) + "</pre>" : "") + "</details></div>";
      }
      html += "<h3>Где в методичке</h3>" + placesHtml(c);
      var rel = (c.g || []).map(function (g) { return byId["g-" + g]; }).filter(Boolean);
      if (rel.length) html += '<h3>Связанные термины</h3><div class="dx-chips">' + rel.map(function (r) { return '<a href="#dict=' + encodeURIComponent(r.id) + '" data-card="' + esc(r.id) + '">' + esc(r.n) + "</a>"; }).join("") + "</div>";
      html += '<p class="dx-nav"><button type="button" class="dx-home">← все термины</button>' +
        (opts.search ? ' <button type="button" class="dx-find">🔍 найти все упоминания в тексте</button>' : "") + "</p></article>";
      body.innerHTML = html; body.scrollTop = 0;
      q.value = c.n.replace(/\s*\(.*$/, "");
    }
    function hideSug() { sug.innerHTML = ""; sug.hidden = true; sel = -1; list = []; }
    function suggest() {
      var v = q.value;
      if (!norm(v)) { hideSug(); if (!cur) home(); return; }
      list = self.find(v, 12);
      if (!list.length) { sug.hidden = false; sug.innerHTML = '<div class="dx-none">Не нашёл «' + esc(v) + '». Попробуй по-английски или начало слова.</div>'; return; }
      sug.hidden = false; sel = 0;
      sug.innerHTML = list.map(function (c, i) {
        return '<div class="dx-opt' + (i === 0 ? " sel" : "") + '" role="option" data-i="' + i + '"><b>' + esc(c.n) + '</b> <span class="dx-muted">' + esc(c.c) + "</span><div class=\"dx-od\">" +
          esc(String(c.d).replace(/<[^>]+>/g, "").replace(/`/g, "").slice(0, 110)) + "</div></div>";
      }).join("");
    }
    var t = 0;
    q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(suggest, 60); });
    q.addEventListener("keydown", function (e) {
      var os = sug.querySelectorAll(".dx-opt");
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && os.length) {
        e.preventDefault(); sel = Math.max(0, Math.min(os.length - 1, sel + (e.key === "ArrowDown" ? 1 : -1)));
        for (var i = 0; i < os.length; i++) os[i].classList.toggle("sel", i === sel);
        os[sel].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        e.preventDefault(); clearTimeout(t); if (!list.length) suggest();
        if (list.length) show(list[Math.max(0, sel)]);
      } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (!sug.hidden && list.length) hideSug(); else self.close(); }
    });
    sug.addEventListener("mousedown", function (e) { e.preventDefault(); });
    sug.addEventListener("click", function (e) { var o = e.target.closest(".dx-opt"); if (o) show(list[+o.dataset.i]); });
    root.addEventListener("click", function (e) {
      if (e.target === root) { self.close(); return; }
      var a = e.target.closest("a[data-card]");
      if (a) { e.preventDefault(); e.stopPropagation(); show(byId[a.dataset.card]); return; }
      var p = e.target.closest("a[data-place]");
      if (p) { e.preventDefault(); e.stopPropagation(); var cid = cur && cur.id; self.close(true); opts.go(p.dataset.place, { dict: cid, words: cur ? [self.keyOf(cur)] : null }); return; }
      if (e.target.closest(".dx-x")) { self.close(); return; }
      if (e.target.closest(".dx-home")) { q.value = ""; home(); q.focus(); return; }
      if (e.target.closest(".dx-find") && cur) { var w = cur.n.replace(/\s*\(.*$/, "").replace(/^`|`$/g, ""); self.close(true); opts.search(w); return; }
      var cp = e.target.closest(".dx-cp");
      if (cp) {
        var txt = cp.parentElement.querySelector("code").textContent;
        var ok = function () { cp.textContent = "скопировано ✓"; setTimeout(function () { cp.textContent = "копировать"; }, 1500); };
        if (navigator.clipboard && global.isSecureContext) navigator.clipboard.writeText(txt).then(ok, function () {});
        else { var ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (er) {} ta.remove(); }
      }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !root.hidden) self.close(); });

    var opener = null;
    /* слово, которое подсвечиваем в методичке: первый латинский идентификатор в названии, иначе первое слово */
    this.keyOf = function (c) {
      var n = c.n.replace(/\s*\(.*?\)/g, "").trim(), m = /[A-Za-z_][\w.]*/.exec(n);
      var k = m ? m[0] : (n.split(/\s+/)[0] || c.n);
      if (k.indexOf(".") > 0) k = k.split(".").pop() || k;
      return norm(k).replace(/[,;:]+$/, "");
    };
    this.isOpen = function () { return !root.hidden; };
    this.current = function () { return cur && cur.id; };
    this.open = function (what) {
      if (root.hidden) opener = document.activeElement;
      root.hidden = false; document.documentElement.classList.add("dx-on");
      var c = what && (byId[what] || null);
      if (!c && what) { var f = self.find(what, 1); if (f.length && norm(what) && f[0]._k.indexOf(norm(what)) >= 0) c = f[0]; else { q.value = what; home(); suggest(); } }
      if (c) show(c); else if (!what) { if (!cur) { q.value = ""; home(); } }
      if (!c || matchMedia("(pointer: fine)").matches) setTimeout(function () { q.focus(); if (!c) q.select(); }, 20);
    };
    this.close = function (silent) {
      if (root.hidden) return;
      root.hidden = true; document.documentElement.classList.remove("dx-on"); hideSug();
      if (!silent && opener && opener.focus) try { opener.focus({ preventScroll: true }); } catch (e) {}
    };
    home();
  }
  DictUI.norm = norm; DictUI.swapLayout = swapLayout;
  DictUI.init = function (opts) { return new DictUI(opts); };
  global.DictUI = DictUI;
})(window);
