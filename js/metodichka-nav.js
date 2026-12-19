/* Методичка: ленивая подгрузка глав, переходы по якорям, поиск, карточки терминов, словарь и возврат к месту чтения.
   Работает поверх metodichka.html + data/metodichka/* (scripts/build_metodichka.py). Тексты не меняет. */
(function () {
  "use strict";
  if (!document.querySelector(".m-chapter")) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var MANIFEST = { chapters: [] };
  try { MANIFEST = JSON.parse(($("#m-manifest") || {}).textContent || "{}") || { chapters: [] }; } catch (e) {}
  var CH_SRC = {};
  (MANIFEST.chapters || []).forEach(function (c) { CH_SRC[c.id] = c.src; });

  var ANCHOR_TO_CH = {};
  try {
    var am = JSON.parse(($("#m-anchors") || {}).textContent || "{}");
    Object.keys(am).forEach(function (cid) {
      ANCHOR_TO_CH[cid] = cid;
      (am[cid] || []).forEach(function (aid) { ANCHOR_TO_CH[aid] = cid; });
    });
  } catch (e) {}

  var TERMS = null, TERMS_LOAD = null;
  function loadTerms() {
    if (TERMS) return Promise.resolve(TERMS);
    var inlineEl = $("#m-terms");
    if (inlineEl) {
      try { TERMS = JSON.parse(inlineEl.textContent || "{}"); } catch (e) { TERMS = {}; }
      return Promise.resolve(TERMS);
    }
    if (!MANIFEST.terms) { TERMS = {}; return Promise.resolve(TERMS); }
    if (!TERMS_LOAD) {
      TERMS_LOAD = fetch(MANIFEST.terms).then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
        TERMS = d || {}; return TERMS;
      }).catch(function () { TERMS_LOAD = null; return {}; });
    }
    return TERMS_LOAD;
  }

  var coarse = matchMedia("(hover: none), (pointer: coarse)").matches;
  var BLOCK = "p,li,td,th,pre,h3,h4,h5,h6,summary,blockquote,.m-anchor";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(s) { return String(s).toLowerCase().replace(/ё/g, "е"); }
  var ENDS = ["иями","ями","ами","иях","ого","его","ому","ему","ыми","ими","ией","ость","ости","ться","ешь","ете","ает","яет","ует","ают","яют","уют","ах","ях","ов","ев","ей","ий","ый","ой","ая","яя","ое","ее","ые","ие","ую","юю","ом","ем","ам","ям","ия","ию","ии","ть","ет","ит","ут","ют","ат","ят","а","я","о","е","ы","и","у","ю","ь","й"];
  function stem(w) {
    if (!/[а-я]/.test(w) || w.length <= 3) return w;
    if (w.length >= 6 && /(ок|ек|ец)$/.test(w)) return w.slice(0, -2);
    for (var i = 0; i < ENDS.length; i++) if (w.endsWith(ENDS[i]) && w.length - ENDS[i].length >= 3) return w.slice(0, -ENDS[i].length);
    return w;
  }
  function wordRx(w) {
    var e = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
    if (/[а-я]/.test(w)) return new RegExp("(^|[^а-яa-z0-9_])" + e(stem(w)), "g");
    return new RegExp("(^|[^a-z0-9_])" + e(w) + "(?![a-z0-9_])", "g");
  }
  function rxHits(low, rx, out) {
    rx.lastIndex = 0; var m;
    while ((m = rx.exec(low))) {
      var st = m.index + m[1].length, en = st + m[0].length - m[1].length;
      if (/[а-я]/.test(low.slice(st, en))) while (en < low.length && /[а-яa-z0-9_]/.test(low[en])) en++;
      out.push([st, en]); if (rx.lastIndex === m.index) rx.lastIndex++;
    }
  }
  function mk(h) { var d = document.createElement("div"); d.innerHTML = h.trim(); return d.firstChild; }

  /* ---------- кэши DOM (сбрасываются при подгрузке новой главы) ---------- */
  var HEADS = null, BLOCKS = null, ANCH = null, SCROLL_HEADS = null;
  function invalidateDomCaches() { HEADS = null; BLOCKS = null; ANCH = null; SCROLL_HEADS = null; }
  function heads() { return HEADS || (HEADS = $$(".m-chapter > summary h2, .m-body h3, .m-body h4, .m-body h5")); }
  function blocks() { return BLOCKS || (BLOCKS = $$(".m-chapter > summary, .m-body :is(" + BLOCK + ")")); }

  /* ---------- длинные «Состав раздела»: свернуть до 10 пунктов ---------- */
  function initNavboxes(root) {
    $$(".m-navbox", root || document).forEach(function (box) {
      if (box.dataset.nbInit) return;
      box.dataset.nbInit = "1";
      var n = $$("li", box).length; if (n <= 10) return;
      box.classList.add("m-navbox-cut");
      var b = mk('<button type="button" class="m-navbox-more">Показать весь состав (' + n + ")</button>");
      b.addEventListener("click", function () { var cut = box.classList.toggle("m-navbox-cut"); b.textContent = cut ? "Показать весь состав (" + n + ")" : "Свернуть состав"; });
      box.appendChild(b);
    });
  }

  /* ---------- ленивая подгрузка глав ---------- */
  var CH_PROMISES = {};
  function ensureChapter(chId) {
    var d = document.getElementById(chId);
    if (!d) return Promise.resolve(null);
    var body = d.querySelector(".m-body");
    if (!body || body.dataset.loaded === "1") return Promise.resolve(d);
    if (CH_PROMISES[chId]) return CH_PROMISES[chId];
    var src = CH_SRC[chId] || d.getAttribute("data-src");
    if (!src) { body.dataset.loaded = "1"; return Promise.resolve(d); }
    CH_PROMISES[chId] = fetch(src).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    }).then(function (html) {
      body.innerHTML = html;
      body.dataset.loaded = "1";
      invalidateDomCaches();
      initNavboxes(body);
      if (window.motoHighlight) window.motoHighlight(body);
      return d;
    }).catch(function () {
      delete CH_PROMISES[chId];
      body.innerHTML = '<p class="m-loading">Не удалось загрузить главу. Попробуйте открыть её ещё раз.</p>';
      return null;
    });
    return CH_PROMISES[chId];
  }

  $$(".m-chapter").forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) ensureChapter(d.id);
    });
  });

  /* ---------- раскрыть главу и «Решение», где лежит элемент ---------- */
  function openTo(el) { for (var p = el; p; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) p.open = true; }
  function flash(el) {
    if (!el) return; if (el.classList.contains("m-anchor")) el = el.nextElementSibling || el.parentElement;
    el.classList.remove("m-flash"); void el.offsetWidth; el.classList.add("m-flash");
    setTimeout(function () { el.classList.remove("m-flash"); }, 1800);
  }
  function sectionOf(el) {
    var hs = heads(), lo = 0, hi = hs.length - 1, best = null;
    var before = function (h) { var pos = h.compareDocumentPosition(el); return h === el || (pos & Node.DOCUMENT_POSITION_FOLLOWING) || (pos & Node.DOCUMENT_POSITION_CONTAINED_BY); };
    while (lo <= hi) { var mid = (lo + hi) >> 1; if (before(hs[mid])) { best = hs[mid]; lo = mid + 1; } else hi = mid - 1; }
    return best ? best.textContent.replace(/\s+/g, " ").trim() : "";
  }
  function short(s, n) { s = s || ""; return s.length > n ? s.slice(0, n - 1) + "…" : s; }

  /* ---------- блоки: запоминание и восстановление места чтения ---------- */
  function blockOf(el) { var b = el && el.closest && el.closest(BLOCK); return b && b.closest(".m-chapter") ? b : (el && el.closest && el.closest(".m-chapter > summary")); }
  function visibleBlock() {
    var x = Math.min(innerWidth - 24, Math.max(24, ($(".m-chapter") || document.body).getBoundingClientRect().left + 40));
    var hdr = $(".site-header"), top = hdr ? hdr.getBoundingClientRect().bottom + 12 : 80;
    for (var y = top; y < innerHeight * 0.6; y += 24) {
      var el = document.elementFromPoint(x, y), b = el && blockOf(el);
      if (b) return b;
    }
    return null;
  }
  function savePlace(fromEl) {
    var b = (fromEl && blockOf(fromEl)) || visibleBlock();
    var ch = b && b.closest(".m-chapter");
    var st = Object.assign({}, history.state || {});
    st.mch = ch ? ch.id : "";
    st.mb = b ? blocks().indexOf(b) : -1; st.mt = b ? Math.round(b.getBoundingClientRect().top) : 0;
    st.my = Math.round(scrollY); st.ml = b ? short(sectionOf(b), 60) : "";
    history.replaceState(st, "", location.href);
  }
  function jump(y) { try { scrollTo({ top: y, behavior: "instant" }); } catch (e) { scrollTo(0, y); } }
  function settle(fn) {
    var user = false, evs = ["wheel", "touchstart", "pointerdown", "keydown"];
    var mark = function () { user = true; };
    evs.forEach(function (n) { addEventListener(n, mark, { passive: true, capture: true }); });
    var run = function () { if (!user) fn(); };
    requestAnimationFrame(function () { run(); requestAnimationFrame(run); });
    [150, 350, 700, 1200].forEach(function (t) { setTimeout(run, t); });
    setTimeout(function () { evs.forEach(function (n) { removeEventListener(n, mark, { capture: true }); }); }, 1300);
  }
  function restoreJump(st) {
    var b = st.mb >= 0 ? blocks()[st.mb] : null;
    if (b) jump(b.getBoundingClientRect().top + scrollY - st.mt); else if (typeof st.my === "number") jump(st.my);
  }
  function restorePlace(st) {
    clearMarks();
    var b = st.mb >= 0 ? blocks()[st.mb] : null;
    if (b) { openTo(b); jump(b.getBoundingClientRect().top + scrollY - st.mt); flash(b); }
    else if (typeof st.my === "number") jump(st.my);
  }

  /* ---------- переход по внутренней ссылке с запоминанием места и автоподгрузкой главы ---------- */
  function goEl(el, opts) {
    if (!el) return false;
    opts = opts || {};
    var b0 = (opts.from && blockOf(opts.from)) || visibleBlock();
    var label = opts.dict ? "словарю" : (b0 ? short(sectionOf(b0), 48) : "");
    hideCard(); clearMarks();
    savePlace(opts.from);
    if (opts.dict) { var s0 = Object.assign({}, history.state || {}); s0.dict = opts.dict; history.replaceState(s0, "", location.href); }
    var depth = ((history.state && history.state.md) || 0) + 1;
    var hid = el.id || opts.anchor || "";
    history.pushState({ md: depth, mfrom: label }, "", hid ? "#" + encodeURIComponent(hid) : location.href);
    openTo(el);
    var hit = null;
    if (opts.words) {
      if (opts.zone && el.classList.contains("m-anchor")) markRange(el, opts.words);
      else markWords(el.classList.contains("m-anchor") ? el.parentElement : el, opts.words);
      hit = marked[0] || null;
    }
    scrollToHit(el, hit, opts.center);
    flash(hit ? (blockOf(hit) || hit) : el); showBack();
    if (hit) hit.classList.add("hit-cur");
    return true;
  }

  function findBlockInChapter(chEl, anchorId, snippet) {
    if (!chEl) return null;
    var startEl = anchorId ? document.getElementById(anchorId) : null;
    if (snippet) {
      var want = norm(snippet).slice(0, 80);
      var cands = $$(".m-body :is(p,li,td,th,pre,summary,blockquote,h3,h4,h5,h6)", chEl);
      var best = null;
      for (var i = 0; i < cands.length; i++) {
        var el = cands[i];
        if (el.closest(".m-navbox,.m-index")) continue;
        var t = norm(el.textContent.replace(/\s+/g, " ").trim());
        if (t.indexOf(want) === 0 || (want.length >= 20 && t.indexOf(want) >= 0)) {
          best = el;
          if (!startEl || (startEl.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) return el;
        }
      }
      if (best) return best;
    }
    return startEl || chEl;
  }

  function go(target, opts) {
    opts = opts || {};
    if (typeof target === "string") {
      var existing = document.getElementById(target);
      var chId = ANCHOR_TO_CH[target] || (existing && existing.closest(".m-chapter") && existing.closest(".m-chapter").id);
      if (existing && (!chId || existing.id === chId)) {
        if (chId) {
          existing.open = true;
          ensureChapter(chId);
        }
        return goEl(existing, opts);
      }
      if (existing) return goEl(existing, opts);
      if (chId) {
        var d = document.getElementById(chId);
        if (d) d.open = true;
        return ensureChapter(chId).then(function () {
          var el = document.getElementById(target) || d;
          return goEl(el, opts);
        });
      }
      return false;
    }
    if (target && target.ch && !target.nodeType) {
      var d2 = document.getElementById(target.ch);
      if (d2) d2.open = true;
      return ensureChapter(target.ch).then(function (chEl) {
        var el = findBlockInChapter(chEl, target.anchor, target.snippet);
        return goEl(el, Object.assign({}, opts, { anchor: target.anchor }));
      });
    }
    return goEl(target, opts);
  }

  function scrollToHit(el, hit, center) {
    var tgt = hit || el;
    function place() {
      if (hit) { var r = hit.getBoundingClientRect(); jump(Math.max(0, r.top + scrollY - innerHeight * 0.38)); }
      else tgt.scrollIntoView({ block: center ? "center" : "start", behavior: "instant" });
      return scrollY;
    }
    place();
    var user = false, evs = ["wheel", "touchstart", "pointerdown", "keydown"];
    var mark = function () { user = true; };
    evs.forEach(function (n) { addEventListener(n, mark, { passive: true, capture: true }); });
    setTimeout(function () { evs.forEach(function (n) { removeEventListener(n, mark, { capture: true }); }); }, 1300);
    function again() {
      if (user) return;
      var r = tgt.getBoundingClientRect(), hdr = $(".site-header"), top = hdr ? hdr.getBoundingClientRect().bottom + 10 : 60;
      var ok = hit ? (r.top >= top && r.bottom <= innerHeight - 20) : (center || Math.abs(r.top - 110) < 60);
      if (!ok) place();
    }
    requestAnimationFrame(function () { again(); requestAnimationFrame(again); });
    setTimeout(again, 150); setTimeout(again, 350); setTimeout(again, 700); setTimeout(again, 1200);
  }

  function markRange(el, ws) {
    clearMarks();
    var as = ANCH || (ANCH = $$(".m-anchor")), k = as.indexOf(el), end = k >= 0 ? as[k + 1] : null;
    var bl = blocks(), i = 0, acc = [], last = null, rx = wordRx(ws[0]);
    for (; i < bl.length; i++) if (el.compareDocumentPosition(bl[i]) & Node.DOCUMENT_POSITION_FOLLOWING) break;
    for (; i < bl.length && acc.length < 40; i++) {
      var b = bl[i];
      if (end && (end.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING || b === end)) break;
      if (last && (last.contains(b) || b.contains(last))) continue;
      rx.lastIndex = 0; if (!rx.test(norm(b.textContent))) continue;
      last = b; openTo(b);
      var keep = marked; marked = []; markWords(b, ws, true); acc = acc.concat(marked); marked = keep;
    }
    if (!acc.length) {
      var ch = el.closest(".m-chapter");
      for (; i < bl.length; i++) {
        var b2 = bl[i]; if (ch && !ch.contains(b2)) break;
        rx.lastIndex = 0; if (!rx.test(norm(b2.textContent)) || (b2.tagName !== "PRE" && b2.closest(".m-navbox,.m-index"))) continue;
        openTo(b2); var kp = marked; marked = []; markWords(b2, ws, true); acc = marked; marked = kp; break;
      }
    }
    marked = marked.concat(acc);
  }

  function revealHash(h) {
    if (!h) return Promise.resolve(false);
    var chId = ANCHOR_TO_CH[h];
    var el = document.getElementById(h);
    if (el && !chId) {
      openTo(el); el.scrollIntoView({ behavior: "instant" });
      settle(function () { var r = el.getBoundingClientRect(); if (Math.abs(r.top) > 4) el.scrollIntoView({ behavior: "instant" }); });
      return Promise.resolve(true);
    }
    if (!chId) return Promise.resolve(false);
    var d = document.getElementById(chId);
    if (d) d.open = true;
    return ensureChapter(chId).then(function () {
      var target = document.getElementById(h) || d;
      if (!target) return false;
      openTo(target);
      target.scrollIntoView({ behavior: "instant" });
      flash(target);
      settle(function () { var r = target.getBoundingClientRect(); if (Math.abs(r.top) > 4) target.scrollIntoView({ behavior: "instant" }); });
      return true;
    });
  }

  addEventListener("popstate", function (e) {
    var st = e.state || {};
    hideCard();
    if (DX && !st.dict && DX.isOpen()) DX.close(true);
    if (typeof st.mb === "number" || typeof st.my === "number") {
      var p = st.mch ? ensureChapter(st.mch) : Promise.resolve();
      p.then(function () { restorePlace(st); settle(function () { restoreJump(st); }); if (st.dict && DX) DX.open(st.dict); });
    } else {
      if (openDictFromHash()) return;
      var h = decodeURIComponent(location.hash.slice(1));
      if (h) revealHash(h);
    }
    showBack();
  });

  addEventListener("hashchange", function () {
    if (openDictFromHash()) return;
    var h = decodeURIComponent(location.hash.slice(1));
    if (h) revealHash(h);
  });

  /* ---------- кнопка «← Вернуться к чтению» ---------- */
  var back = mk('<button type="button" class="m-back" id="m-back" hidden><span class="m-back-a">← Вернуться к чтению</span><small></small></button>');
  document.body.appendChild(back);
  function showBack() {
    var st = history.state || {}, d = st.md || 0;
    if (!d) { back.hidden = true; return; }
    var prev = st.mfrom || "";
    back.querySelector("small").textContent = prev ? "к «" + prev + "»" + (d > 1 ? " · ещё " + (d - 1) : "") : (d > 1 ? "шагов назад: " + d : "");
    back.hidden = false;
  }
  back.addEventListener("click", function () { history.back(); });

  /* ---------- клики по внутренним ссылкам методички ---------- */
  var panel = document.getElementById("m-panel");
  var fab = document.getElementById("m-fab");
  var secBtn = document.getElementById("m-sec");
  function setPanel(o) {
    if (!panel || !secBtn) return;
    panel.hidden = !o;
    secBtn.setAttribute("aria-expanded", String(o));
    if (o) { var c = panel.querySelector("a.cur"); if (c) c.scrollIntoView({ block: "center" }); }
  }
  if (secBtn) secBtn.onclick = function () { setPanel(panel.hidden); };
  var pclose = document.getElementById("m-pclose");
  if (pclose) pclose.onclick = function () { setPanel(false); };
  var mtop = document.getElementById("m-top");
  if (mtop) mtop.onclick = function () { setPanel(false); var t = document.getElementById("m-toc"); if (t) { t.open = true; t.scrollIntoView({ behavior: "smooth" }); } };
  var mopen = document.getElementById("m-open");
  if (mopen) mopen.onclick = function () { $$(".m-chapter").forEach(function (d) { d.open = true; ensureChapter(d.id); }); };
  var mclose = document.getElementById("m-close");
  if (mclose) mclose.onclick = function () { $$(".m-chapter").forEach(function (d) { d.open = false; }); };

  function onScroll() {
    if (!fab) return;
    fab.hidden = scrollY < 600;
    if (!panel || panel.hidden) return;
    var hs = SCROLL_HEADS || (SCROLL_HEADS = $$(".m-chapter, .m-body h3"));
    var cur = null;
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i];
      if (h.tagName === "H3" && !h.closest(".m-chapter").open) continue;
      if (h.getBoundingClientRect().top < 140) cur = h.id; else break;
    }
    panel.querySelectorAll("a").forEach(function (a) { a.classList.toggle("cur", a.getAttribute("href") === "#" + cur); });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !a.closest(".m-chapter, .m-toc, .m-panel, .m-card, .m-tools, .m-fab")) return;
    var id = decodeURIComponent(a.getAttribute("href").slice(1)); if (!id) return;
    if (!document.getElementById(id) && !ANCHOR_TO_CH[id]) return;
    if (a.closest(".m-panel")) setPanel(false);
    if (a.classList.contains("m-term") && coarse && !a.closest(".m-card")) {
      e.preventDefault();
      loadTerms().then(function () { showCard(a, true); });
      return;
    }
    e.preventDefault();
    var inText = a.closest(".m-body");
    go(id, { from: inText ? a : null });
  });

  /* ---------- карточка термина: наведение (ПК) или нажатие (телефон) ---------- */
  var card = mk('<div class="m-card" id="m-card" role="dialog" aria-label="Термин" hidden></div>');
  document.body.appendChild(card);
  var cardFor = null, showT = 0, hideT = 0;
  function showCard(a, sheet) {
    var t = TERMS && TERMS[a.dataset.t]; if (!t) return;
    cardFor = a;
    card.innerHTML = '<button type="button" class="m-card-x" aria-label="Закрыть">✕</button>' +
      '<div class="m-card-h"><code>' + esc(t.n) + '</code></div>' +
      (t.s ? '<div class="m-card-st">' + esc(t.s) + (t.l ? " · " + esc(t.l) : "") + "</div>" : "") +
      '<div class="m-card-d">' + t.d + "</div>" +
      '<div class="m-card-b"><button type="button" class="m-card-go" data-a="open">Открыть объяснение →</button> <button type="button" class="m-card-go" data-a="dict">📖 В словаре</button></div>';
    card.hidden = false;
    if (sheet || innerWidth < 700) { card.classList.add("sheet"); card.style.left = card.style.top = ""; }
    else {
      card.classList.remove("sheet");
      var r = a.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
      var left = Math.min(innerWidth - w - 12, Math.max(12, r.left)), top = r.bottom + 8;
      if (top + h > innerHeight - 12) top = r.top - h - 8;
      card.style.left = left + scrollX + "px"; card.style.top = top + scrollY + "px";
    }
  }
  function hideCard() { card.hidden = true; cardFor = null; }
  card.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("m-card-x")) { hideCard(); return; }
    var a = cardFor, t = a && TERMS && TERMS[a.dataset.t];
    if (b.dataset.a === "open" && t && t.m) go(t.m, { from: a });
    if (b.dataset.a === "dict" && t) { hideCard(); openDict(t.n); }
  });
  if (!coarse) {
    document.addEventListener("mouseover", function (e) {
      var a = e.target.closest && e.target.closest("a.m-term"); if (!a) return;
      clearTimeout(hideT); clearTimeout(showT);
      showT = setTimeout(function () { loadTerms().then(function () { if (a.matches(":hover")) showCard(a, false); }); }, 260);
    });
    document.addEventListener("mouseout", function (e) {
      var a = e.target.closest && e.target.closest("a.m-term"); if (!a) return;
      clearTimeout(showT); hideT = setTimeout(hideCard, 380);
    });
    card.addEventListener("mouseenter", function () { clearTimeout(hideT); });
    card.addEventListener("mouseleave", function () { hideT = setTimeout(hideCard, 300); });
  }
  document.addEventListener("click", function (e) { if (!card.hidden && !card.contains(e.target) && !e.target.closest("a.m-term")) hideCard(); }, true);

  /* ---------- поиск по всем главам (ленивый индекс data/metodichka/search-index.json) ---------- */
  var ov = mk('<div class="m-search" id="m-search" role="dialog" aria-modal="true" aria-label="Поиск по методичке" hidden>' +
    '<div class="m-search-box"><div class="m-search-head"><input type="search" id="m-q" placeholder="Слово, метод, термин: monotonic, срез, дедлайн…" autocomplete="off" enterkeyhint="search" aria-label="Что найти">' +
    '<button type="button" class="m-search-x" aria-label="Закрыть поиск">✕</button></div>' +
    '<div class="m-search-hint">Ищу по всем главам, включая свёрнутые «Решения». Enter — первый результат, Esc — закрыть.</div>' +
    '<div class="m-res" id="m-res"></div></div></div>');
  document.body.appendChild(ov);
  var q = $("#m-q", ov), res = $("#m-res", ov), IDX = null, IDX_LOAD = null, KB = null, items = [], sel = -1, opener = null;

  function loadSearchIdx() {
    if (IDX) return Promise.resolve(IDX);
    if (IDX_LOAD) return IDX_LOAD;
    if (!MANIFEST.search) { IDX = []; return Promise.resolve(IDX); }
    IDX_LOAD = fetch(MANIFEST.search).then(function (r) { return r.json(); }).then(function (d) {
      var chs = d.ch || [], secs = d.sec || [];
      IDX = (d.items || []).map(function (row) {
        var raw = row[4] || "";
        return {
          ch: chs[row[0]] || "",
          anchor: row[1] || "",
          sec: secs[row[2]] || "",
          h: !!(row[3] & 1),
          pre: !!(row[3] & 2),
          raw: raw,
          t: norm(raw),
          code: row[5] ? norm(row[5]) : ((row[3] & 2) ? norm(raw) : "")
        };
      });
      if (!ov.hidden && q.value.trim()) search(q.value);
      return IDX;
    }).catch(function () { IDX_LOAD = null; return []; });
    return IDX_LOAD;
  }

  function loadKb() {
    if (KB) return; KB = [];
    fetch("data/kb.json").then(function (r) { return r.json(); }).then(function (d) { KB = (d || []).map(function (x) { return { n: x.title || "", d: x.what || "", t: norm((x.title || "") + " " + (x.what || "")) }; }); if (!ov.hidden && q.value.trim()) search(q.value); }).catch(function () {});
  }
  function words(s) { return norm(s).split(/[\s,;()]+/).map(function (w) { return w.replace(/^[.]+|[.]+$/g, ""); }).filter(function (w) { return w.length > 1 || /\d/.test(w); }).slice(0, 6); }
  function hlStr(s, ws) {
    var low = norm(s), marks = [];
    ws.forEach(function (w) { rxHits(low, wordRx(w), marks); });
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var out = "", pos = 0;
    marks.forEach(function (m) { if (m[0] < pos) return; out += esc(s.slice(pos, m[0])) + "<mark>" + esc(s.slice(m[0], m[1])) + "</mark>"; pos = m[1]; });
    return out + esc(s.slice(pos));
  }
  function snip(raw, t, ws) {
    var first = Infinity; ws.forEach(function (w) { var h = []; rxHits(t, wordRx(w), h); if (h.length && h[0][0] < first) first = h[0][0]; });
    if (first === Infinity) first = 0;
    var a = Math.max(0, first - 60), b = Math.min(raw.length, first + 140);
    return hlStr((a > 0 ? "…" : "") + raw.slice(a, b) + (b < raw.length ? "…" : ""), ws);
  }
  function search(s) {
    var ws = words(s); items = []; sel = -1;
    if (!ws.length) { res.innerHTML = ""; return; }
    if (!IDX) {
      res.innerHTML = '<div class="m-none">Загружаю индекс поиска…</div>';
      loadSearchIdx();
      return;
    }
    var rxs = ws.map(wordRx), ident = ws.filter(function (w) { return /^[a-z_][a-z0-9_.]*$/.test(w); });
    var subs = ws.map(function (w) { return /[а-я]/.test(w) ? stem(w) : w; });
    var all = function (t) {
      for (var j = 0; j < subs.length; j++) if (t.indexOf(subs[j]) < 0) return false;
      for (var i = 0; i < rxs.length; i++) { rxs[i].lastIndex = 0; if (!rxs[i].test(t)) return false; } return true;
    };
    var html = "";
    var add = function (target, inner, wantWords, href) {
      items.push({ target: target, words: wantWords, href: href });
      html += '<a class="m-r" href="' + (href || "#") + '"' + (href ? ' target="_blank" rel="noopener"' : "") + ' data-i="' + (items.length - 1) + '">' + inner + "</a>";
    };
    var dh = DX ? DX.find(s, 6) : [];
    if (dh.length) {
      html += '<div class="m-grp">Словарь — откроется карточка</div>';
      dh.forEach(function (c) { add({ dict: c.id }, "<b>📖 " + hlStr(c.n, ws) + "</b> — " + esc(String(c.d).replace(/<[^>]+>/g, "").replace(/`/g, "").slice(0, 150)) + '<span class="m-w">' + esc(c.c) + "</span>", null); });
    }
    var hh = [], ph = [];
    IDX.forEach(function (it) {
      if (!all(it.t)) return;
      if (it.h) { hh.push(it); return; }
      var sc = 0; rxs.forEach(function (r) { var h = []; rxHits(it.t, r, h); sc += Math.min(h.length, 5); });
      if (it.raw.length > 1500) sc -= 1;
      if (ident.length) {
        var inCode = it.code && ident.every(function (w) { return wordRx(w).test(it.code); });
        if (inCode) sc += it.pre ? 1 : 4;
      } else if (it.pre) sc -= 2;
      ph.push([sc, it]);
    });
    if (hh.length) {
      html += '<div class="m-grp">Разделы</div>';
      hh.slice(0, 10).forEach(function (it) {
        add({ ch: it.ch, anchor: it.anchor, snippet: it.raw }, hlStr(it.raw, ws), ws);
      });
    }
    ph.sort(function (a, b) { return b[0] - a[0]; });
    html += '<div class="m-grp">В тексте' + (ph.length ? " · " + ph.length + (ph.length > 50 ? ", показаны 50" : "") : "") + "</div>";
    if (!ph.length) html += '<div class="m-none">В тексте не нашлось. Попробуйте начало слова или другое слово.</div>';
    ph.slice(0, 50).forEach(function (p) {
      var it = p[1];
      add({ ch: it.ch, anchor: it.anchor, snippet: it.raw }, '<span class="m-w">' + esc(short(it.sec, 70)) + "</span>" + snip(it.raw, it.t, ws), ws);
    });
    if (KB && KB.length) {
      var kh = KB.filter(function (x) { return all(x.t); }).slice(0, 5);
      if (kh.length) { html += '<div class="m-grp">В Словаре сайта</div>'; kh.forEach(function (x) { add(null, "<b>" + hlStr(x.n, ws) + "</b> — " + esc(short(x.d, 140)) + '<span class="m-w">откроется в новой вкладке</span>', null, "slovar.html#t=" + encodeURIComponent(x.n)); }); }
    }
    res.innerHTML = html;
  }
  function openSearch() {
    opener = document.activeElement; hideCard();
    ov.hidden = false; document.documentElement.classList.add("m-search-on");
    loadSearchIdx(); loadKb(); loadDict();
    setTimeout(function () { q.focus(); q.select(); }, 30);
    if (q.value.trim()) search(q.value);
  }
  function closeSearch() { if (ov.hidden) return; ov.hidden = true; document.documentElement.classList.remove("m-search-on"); if (opener && opener.focus) opener.focus(); }
  var qT = 0;
  q.addEventListener("input", function () { clearTimeout(qT); qT = setTimeout(function () { search(q.value); }, 90); });
  q.addEventListener("keydown", function (e) {
    var rs = $$(".m-r", res);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, Math.min(rs.length - 1, sel + (e.key === "ArrowDown" ? 1 : -1))); rs.forEach(function (r, i) { r.classList.toggle("sel", i === sel); }); if (rs[sel]) rs[sel].scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter") { e.preventDefault(); clearTimeout(qT); search(q.value); var r = $$(".m-r", res)[Math.max(0, sel)]; if (r) r.click(); }
  });
  res.addEventListener("click", function (e) {
    var r = e.target.closest(".m-r"); if (!r) return;
    var it = items[+r.dataset.i]; if (!it || it.href) return;
    e.preventDefault(); closeSearch();
    if (it.target && it.target.dict) { openDict(it.target.dict); return; }
    go(it.target, { words: it.words, center: true });
  });
  $(".m-search-x", ov).addEventListener("click", closeSearch);
  ov.addEventListener("click", function (e) { if (e.target === ov) closeSearch(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { hideCard(); closeSearch(); setPanel(false); return; }
    var typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "");
    if ((e.key === "/" && !typing) || ((e.ctrlKey || e.metaKey) && (e.key || "").toLowerCase() === "k")) { e.preventDefault(); openSearch(); }
  });
  ["m-sbtn", "m-sfab"].forEach(function (id) { var b = document.getElementById(id); if (b) b.addEventListener("click", openSearch); });

  /* ---------- подсветка найденных слов в тексте ---------- */
  var marked = [];
  function clearMarks() { marked.forEach(function (m) { var p = m.parentNode; if (p) { p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); } }); marked = []; }
  function markWords(el, ws, keep) {
    if (!keep) clearMarks(); if (!el || !ws || !ws.length) return;
    var rxs = ws.map(wordRx);
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [];
    while (tw.nextNode()) if (!tw.currentNode.parentNode.closest(".ux-copy,button")) nodes.push(tw.currentNode);
    nodes.forEach(function (n) {
      var s = n.textContent, low = norm(s), ms = [];
      rxs.forEach(function (r) { rxHits(low, r, ms); });
      if (!ms.length) return; ms.sort(function (a, b) { return a[0] - b[0]; });
      var f = document.createDocumentFragment(), pos = 0;
      ms.forEach(function (m) { if (m[0] < pos) return; f.appendChild(document.createTextNode(s.slice(pos, m[0]))); var k = document.createElement("mark"); k.className = "m-hit"; k.textContent = s.slice(m[0], m[1]); f.appendChild(k); marked.push(k); pos = m[1]; });
      f.appendChild(document.createTextNode(s.slice(pos))); n.parentNode.replaceChild(f, n);
    });
  }

  /* ---------- словарь терминов (строго ленивая загрузка по требованию) ---------- */
  var DX = null, DXLOAD = null, DXWANT = null;
  function ensureDictAssets() {
    var ver = window.__DV || "1";
    if (!document.querySelector('link[href*="dict-ui.css"]')) {
      var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "dict-ui.css?v=" + ver; document.head.appendChild(l);
    }
    if (window.DictUI) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = "js/dict-ui.js?v=" + ver; s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
  }
  function loadDict() {
    if (DXLOAD) return DXLOAD;
    DXLOAD = Promise.all([
      ensureDictAssets(),
      fetch("data/dictionary.json?v=" + (window.__DV || "1")).then(function (r) { return r.json(); })
    ]).then(function (arr) {
      var d = arr[1];
      DX = window.DictUI.init({
        data: d, page: "slovar-terminov.html",
        go: function (id, o) {
          go(id, { dict: o.dict, words: o.words, zone: true });
        },
        search: function (w) { openSearch(); q.value = w; search(w); }
      });
      var byGl = {}; DX.cards.forEach(function (c) { (c.g || []).forEach(function (g) { if (!byGl[g] || c.full) byGl[g] = c.id; }); });
      DX.cardFor = function (g) { return byGl[g] || ("g-" + g); };
      if (!ov.hidden && q.value.trim()) search(q.value);
      if (DXWANT !== null) { var w = DXWANT; DXWANT = null; DX.open(w); }
      return DX;
    }).catch(function () { DXLOAD = null; });
    return DXLOAD;
  }
  function openDict(what) { if (DX) DX.open(what || ""); else { DXWANT = what || ""; loadDict(); } }
  function openDictFromHash() {
    var m = /^#dict(?:=(.*))?$/.exec(location.hash || ""); if (!m) return false;
    openDict(m[1] ? decodeURIComponent(m[1]) : ""); return true;
  }
  ["m-dbtn", "m-dfab"].forEach(function (id) { var b = document.getElementById(id); if (b) b.addEventListener("click", function () { openDict(""); }); });

  /* ---------- старт: без фоновой загрузки словаря и без лишних глав ---------- */
  var firstCh = $(".m-chapter");
  if (openDictFromHash()) {
    if (firstCh) { firstCh.open = true; ensureChapter(firstCh.id); }
  } else if (location.hash.length > 1) {
    var h0 = decodeURIComponent(location.hash.slice(1));
    revealHash(h0).then(function (ok) {
      if (!ok && firstCh) { firstCh.open = true; ensureChapter(firstCh.id); }
    });
  } else if (firstCh) {
    firstCh.open = true;
    ensureChapter(firstCh.id);
  }
  showBack();
  window.__mnav = { go: go, search: search, openSearch: openSearch, dict: function () { return DX; }, openDict: openDict, ensureChapter: ensureChapter };
})();
