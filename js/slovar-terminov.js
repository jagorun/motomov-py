/* Страница «Словарь терминов методички»: список А–Я или по разделам, мгновенный поиск.
   Карточку показывает общий модуль js/dict-ui.js (тот же, что в методичке и офлайн-читалке). */
(function () {
  "use strict";
  var list = document.getElementById("st-list"); if (!list) return;
  var qi = document.getElementById("st-q"), cnt = document.getElementById("st-count"), lets = document.getElementById("st-letters"), fullCb = document.getElementById("st-full");
  var view = "az", DX = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function plain(s) { return String(s || "").replace(/<[^>]+>/g, "").replace(/`/g, "").replace(/&nbsp;/g, " "); }
  function letter(n) { var m = /[A-Za-zА-Яа-яЁё]/.exec(n.replace(/^[^A-Za-zА-Яа-яЁё]*/, "")); var L = m ? m[0].toUpperCase() : "#"; return L === "Ё" ? "Е" : L; }
  function row(c) {
    return '<a class="st-row" href="#dict=' + encodeURIComponent(c.id) + '" data-card="' + esc(c.id) + '"><b>' + esc(c.n) + "</b>" +
      (c.full ? ' <span class="st-full-b">подробно</span>' : "") + '<span class="st-c">' + esc(c.c) + "</span>" +
      '<span class="st-d">' + esc(plain(c.d).slice(0, 140)) + "</span></a>";
  }
  function render() {
    if (!DX) return;
    var q = qi.value.trim(), only = fullCb.checked;
    var cs = q ? DX.find(q, 400) : DX.cards.slice();
    if (only) cs = cs.filter(function (c) { return c.full; });
    var full = DX.cards.filter(function (c) { return c.full; }).length;
    cnt.textContent = q ? "Найдено: " + cs.length + (cs.length ? " (лучшие совпадения сверху)" : ". Попробуй по-английски или начало слова.")
      : DX.cards.length + " терминов, из них " + full + " с подробной карточкой.";
    var html = "", groups = [], by = {};
    if (q) { list.innerHTML = '<div class="st-grp">' + cs.map(row).join("") + "</div>"; lets.innerHTML = ""; return; }
    cs.forEach(function (c) { var k = view === "az" ? letter(c.n) : c.c; if (!by[k]) { by[k] = []; groups.push(k); } by[k].push(c); });
    if (view === "az") groups.sort(function (a, b) { var la = /[A-Z#]/.test(a), lb = /[A-Z#]/.test(b); return la !== lb ? (la ? 1 : -1) : a.localeCompare(b, "ru"); });
    groups.forEach(function (k, i) {
      by[k].sort(function (a, b) { return a.n.localeCompare(b.n, "ru"); });
      html += '<section class="st-grp" id="st-g' + i + '"><h2>' + esc(k) + ' <span class="st-n">' + by[k].length + "</span></h2>" + by[k].map(row).join("") + "</section>";
    });
    list.innerHTML = html;
    lets.innerHTML = groups.map(function (k, i) { return '<a href="#st-g' + i + '" data-g="' + i + '">' + esc(view === "az" ? k : k.split(" ")[0]) + "</a>"; }).join("");
  }
  var t = 0;
  qi.addEventListener("input", function () { clearTimeout(t); t = setTimeout(render, 40); });
  fullCb.addEventListener("change", render);
  document.getElementById("st-view").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-v]"); if (!b) return;
    view = b.dataset.v;
    [].forEach.call(this.querySelectorAll("button[data-v]"), function (x) { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    render();
  });
  lets.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-g]"); if (!a) return; e.preventDefault();
    var g = document.getElementById("st-g" + a.dataset.g); if (g) g.scrollIntoView({ block: "start" });
  });
  list.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-card]"); if (!a || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); DX.open(a.dataset.card);
    history.replaceState(null, "", "#dict=" + encodeURIComponent(a.dataset.card));
  });
  function start() {
    if (!window.__dxGlobal) return setTimeout(start, 30);
    window.__dxGlobal.load().then(function (d) { DX = d; render(); }).catch(function () { cnt.textContent = "Словарь не загрузился. Обнови страницу."; });
  }
  start();
})();
