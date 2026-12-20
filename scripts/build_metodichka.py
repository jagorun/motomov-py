#!/usr/bin/env python3
"""Собирает metodichka.html (лёгкая оболочка) + главы в data/metodichka/ из .md-файлов методички.

Запуск:  python3 scripts/build_metodichka.py [ПАПКА_С_MD]   (по умолчанию /workspace/metodichka-src)
Каждый файл NN-*.md = глава; заголовок «# ...» = название главы, «## ...» = пункты оглавления.
Только stdlib. Шапка берётся из novosti.html, чтобы совпадать с остальным сайтом.

Выходные файлы:
  metodichka.html                   — лёгкая оболочка: шапка, оглавление, манифест, карта якорей;
  data/metodichka/ch-NN.html        — HTML-фрагмент каждой главы (подгружается по требованию);
  data/metodichka/terms.json        — подсказки из «Указателя терминов» (подгружается лениво);
  data/metodichka/search-index.json — компактный индекс поиска по всем главам (подгружается при открытии поиска).

Навигационная разметка бота «Методичка Python» (необязательна, главы без неё собираются как раньше):
  <a id="x"></a>                       — якорь, становится целью внутренних ссылок;
  [текст](#x), [текст](NN-файл.md#x)   — внутренние ссылки (переход работает между всеми главами);
  <!-- nav:toc:start/end -->           — блок «Оглавление файла» / «Состав раздела»;
  <!-- nav:index:start/end -->         — «Указатель терминов»: из него берутся термины для
                                         подсказок и автоссылок на `код` (js/metodichka-nav.js);
  <details><summary>…</summary> … </details> — сворачиваемое «Решение».
Текст глав не меняется: добавляются только ссылки, якоря и обёртки.
"""
import html, re, sys, datetime, pathlib, json, hashlib
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/workspace/metodichka-src")
OUT = ROOT / "metodichka.html"
DATA_DIR = ROOT / "data" / "metodichka"

def esc(s): return html.escape(s, quote=True)
def sha8(data):
    b = data.encode("utf-8") if isinstance(data, str) else data
    return hashlib.sha256(b).hexdigest()[:8]

def inline(t):
    codes = []
    def keep(m):
        codes.append("<code>" + esc(m.group(1)) + "</code>"); return f"\x00{len(codes)-1}\x00"
    t = re.sub(r"`([^`]+)`", keep, t)
    t = esc(t)
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    t = re.sub(r"\[([^\]]+)\]\((?:(\d\d)-[\w.-]*?\.md)?#([\w-]+)\)", lambda m: f'<a class="m-xref" href="#{m.group(3)}">{m.group(1)}</a>', t)
    t = re.sub(r"\[([^\]]+)\]\((\d\d)-[\w.-]*?\.md\)", lambda m: f'<a class="m-xref" href="#ch-{m.group(2)}">{m.group(1)}</a>', t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    t = re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], t)
    return t

def slug(s, used):
    b = re.sub(r"[^\wа-яё]+", "-", s.lower()).strip("-")[:60] or "s"
    s2, i = b, 2
    while s2 in used: s2, i = f"{b}-{i}", i + 1
    used.add(s2); return s2

anchors = set()
KEYMAP = {}

def md_to_html(lines, prefix, used):
    out, toc, i, title = [], [], 0, None
    para = []
    def flush():
        if para: out.append("<p>" + "<br>".join(inline(x.rstrip()) for x in para) + "</p>"); para.clear()
    while i < len(lines):
        ln = lines[i].rstrip("\n")
        s = ln.strip()
        if s.startswith("```"):
            flush(); lang = s[3:].strip(); buf = []; i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                buf.append(lines[i].rstrip("\n")); i += 1
            i += 1
            cls = f' class="lang-{esc(lang)}"' if lang else ""
            out.append(f"<pre><code{cls}>{esc(chr(10).join(buf))}</code></pre>"); continue
        if s.startswith("<!--"):
            flush(); nv = re.match(r"<!--\s*nav:(toc|index):(start|end)\s*-->", s)
            if nv: out.append(('<div class="m-navbox">' if nv.group(1) == "toc" else '<div class="m-index">') if nv.group(2) == "start" else "</div>")
            while i < len(lines) and "-->" not in lines[i]: i += 1
            i += 1; continue
        am = re.match(r'^<a id="([\w-]+)"></a>$', s)
        if am:
            flush()
            if am.group(1) not in anchors: anchors.add(am.group(1)); out.append(f'<span class="m-anchor" id="{am.group(1)}"></span>')
            i += 1; continue
        dm = re.match(r"^<details>\s*<summary>(.*?)</summary>\s*$", s)
        if dm: flush(); out.append(f'<details class="m-sol"><summary>{inline(dm.group(1))}</summary>'); i += 1; continue
        if s == "</details>": flush(); out.append("</details>"); i += 1; continue
        m = re.match(r"^(#{1,6})\s+(.*)", ln)
        if m:
            flush(); lvl, txt = len(m.group(1)), m.group(2).strip()
            if lvl == 1 and title is None: title = txt; i += 1; continue
            lvl = max(lvl, 2) + 1  # внутри главы: ## -> h3
            sid = slug(prefix + "-" + txt, used)
            if lvl == 3: toc.append((sid, txt))
            out.append(f'<h{min(lvl,6)} id="{sid}">{inline(txt)}</h{min(lvl,6)}>'); i += 1; continue
        if re.match(r"^(-{3,}|\*{3,})$", s): flush(); out.append("<hr>"); i += 1; continue
        if s.startswith("|") and i + 1 < len(lines) and re.match(r"^\s*\|?\s*:?-{2,}", lines[i+1]):
            flush(); cells = lambda r: [c.strip() for c in r.strip().strip("|").split("|")]
            head = cells(ln); i += 2; rows = []
            while i < len(lines) and lines[i].strip().startswith("|"): rows.append(cells(lines[i])); i += 1
            t = '<div class="md-table"><table><thead><tr>' + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>"
            t += "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in rows)
            out.append(t + "</tbody></table></div>"); continue
        if s.startswith(">"):
            flush(); buf = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                buf.append(lines[i].strip()[1:].strip()); i += 1
            out.append("<blockquote><p>" + "<br>".join(inline(b) for b in buf if b) + "</p></blockquote>"); continue
        if re.match(r"^\s*([-*+]|\d+[.)])\s+", ln):
            flush(); stack = []  # (indent, tag)
            while i < len(lines) and (re.match(r"^\s*([-*+]|\d+[.)])\s+", lines[i]) or (lines[i].startswith("  ") and lines[i].strip() and stack)):
                cur = lines[i].rstrip("\n"); mm = re.match(r"^(\s*)([-*+]|\d+[.)])\s+(.*)", cur)
                if not mm:
                    out[-1] = out[-1][:-5] + "<br>" + inline(cur.strip()) + "</li>"; i += 1; continue
                ind, tag = len(mm.group(1).expandtabs(4)), ("ol" if mm.group(2)[0].isdigit() else "ul")
                while stack and ind < stack[-1][0]: out.append(f"</{stack.pop()[1]}>")
                if not stack or ind > stack[-1][0]:
                    if stack and out[-1].endswith("</li>"): out[-1] = out[-1][:-5]; stack[-1] = (stack[-1][0], stack[-1][1], True)
                    out.append(f"<{tag}>"); stack.append((ind, tag))
                out.append(f"<li>{inline(mm.group(3))}</li>"); i += 1
            while stack:
                e = stack.pop(); out.append(f"</{e[1]}>")
                if len(e) > 2: out.append("</li>")
            continue
        if not s: flush(); i += 1; continue
        para.append(s); i += 1
    flush()
    if KEYMAP: out = autolink(out, KEYMAP)
    return title, "\n".join(out), toc

IDX_RE = re.compile(r"^- \*\*(.+?)\*\*\s*(?:\*\(([^)]*)\)\*)?\s*[—–-]\s*(.*)$")

def term_keys(name):
    """Имена термина, по которым его узнаём в `коде`: «any и all» → any, all; «time.monotonic» → time.monotonic, monotonic."""
    base = re.split(r"\s+[—–]\s+", name)[0]
    keys = []
    for part in re.split(r"\s+и\s+|\s*/\s*|,\s*", base):
        part = part.strip().replace("\\", "")
        part = re.sub(r"\(.*\)$", "", part).strip()
        if len(part) < 2 or not re.fullmatch(r"[A-Za-z_@*.][\w.@*\-]*", part): continue
        keys.append(part)
        if part.startswith("@"): keys.append(part[1:])
    return keys

def parse_terms(files):
    """Термины из «Указателя терминов» всех глав (если бот его добавил)."""
    terms = {}
    for p in files:
        inside = False; ch = p.name[:2]
        for ln in p.read_text(encoding="utf-8").replace("\r\n", "\n").split("\n"):
            if "nav:index:start" in ln: inside = True; continue
            if "nav:index:end" in ln: inside = False; continue
            m = IDX_RE.match(ln.strip()) if inside else None
            if not m: continue
            name, stage, rest = m.group(1).replace("\\", ""), (m.group(2) or "").strip(), m.group(3)
            links = re.findall(r"\]\((?:\d\d-[\w.-]*?\.md)?#([\w-]+)\)", rest)
            star = re.search(r"★\s*\[[^\]]*\]\((?:\d\d-[\w.-]*?\.md)?#([\w-]+)\)", rest)
            labels = re.findall(r"\[([^\]]+)\]\((?:\d\d-[\w.-]*?\.md)?#[\w-]+\)", rest)
            d = re.split(r"\s*★", rest)[0].strip()
            d = re.sub(r"\s*(?:·\s*)?\[[^\]]+\]\((?:\d\d-[\w.-]*?\.md)?#[\w-]+\)", "", d).strip()
            key = name.lower()
            if key in terms: continue
            main = star.group(1) if star else (links[0] if links else "")
            lab = ""
            if main:
                for l, a in zip(labels, links):
                    if a == main: lab = l; break
            terms[key] = {"n": name, "s": stage, "d": inline(d), "m": main, "l": lab, "ch": ch, "k": term_keys(name)}
    return terms

def autolink(html_parts, keymap):
    """Первое упоминание термина в `коде` внутри раздела → тихая ссылка на объяснение."""
    out, cur, seen, skip = [], "", set(), 0
    code_re = re.compile(r"<code>([^<]+)</code>")
    for part in html_parts:
        if skip:
            skip += part.count("<div") - part.count("</div>"); out.append(part); continue
        if part.startswith(('<div class="m-navbox">', '<div class="m-index">')): skip = 1; out.append(part); continue
        am = re.match(r'<span class="m-anchor" id="([\w-]+)">', part)
        if am: cur = am.group(1); seen = set(); out.append(part); continue
        if part.startswith("<h"): seen = set(); out.append(part); continue
        if part.startswith("<pre") or "<code>" not in part: out.append(part); continue
        res, pos, depth = [], 0, 0
        for m in code_re.finditer(part):
            seg = part[pos:m.start()]
            depth += len(re.findall(r"<a[\s>]", seg)) - seg.count("</a>")
            res.append(seg); pos = m.end()
            raw = html.unescape(m.group(1)).strip()
            k = re.sub(r"\(.*\)$", "", raw).strip()
            t = keymap.get(k) or keymap.get(k.lower())
            if depth > 0 or not t or t[0] in seen or not t[1]["m"] or t[1]["m"] == cur:
                res.append(m.group(0)); continue
            seen.add(t[0])
            res.append(f'<a class="m-term" href="#{t[1]["m"]}" data-t="{esc(t[0])}">{m.group(0)}</a>')
        res.append(part[pos:]); out.append("".join(res))
    return out

class _TextCounter(HTMLParser):
    """Считает слова главы так же, как браузер (textContent, пробелы схлопнуты)."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"): self.skip += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self.skip: self.skip -= 1

    def handle_data(self, data):
        if not self.skip: self.parts.append(data)


def count_words(fragment):
    p = _TextCounter()
    p.feed(fragment)
    p.close()
    t = re.sub(r"\s+", " ", "".join(p.parts)).strip()
    return len(t.split(" ")) if t else 0


class BlockExtractor(HTMLParser):
    """Извлекает текстовые блоки главы для компактного поискового индекса (без navbox/index)."""
    TAGS = {"p", "li", "td", "th", "pre", "summary", "h3", "h4", "h5", "h6"}
    def __init__(self, ch_id, ch_title):
        super().__init__(convert_charrefs=True)
        self.ch_id = ch_id
        self.cur_anchor = ch_id
        self.cur_sec = ch_title
        self.skip_div = 0
        self.stack = []
        self.in_code = 0
        self.blocks = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class", "")
        if self.skip_div:
            if tag == "div": self.skip_div += 1
            return
        if tag == "div" and ("m-navbox" in cls or "m-index" in cls):
            self.skip_div = 1
            return
        if tag == "span" and "m-anchor" in cls and a.get("id"):
            self.cur_anchor = a["id"]
            return
        if tag == "code":
            self.in_code += 1
        if tag in self.TAGS:
            if self.stack:
                self.stack[-1][6] = True
            tid = a.get("id", "")
            if tid and tag in ("h3", "h4", "h5", "h6"):
                self.cur_anchor = tid
            self.stack.append([tag, tid, [], [], self.cur_anchor, self.cur_sec, False])

    def handle_data(self, data):
        if self.skip_div or not self.stack: return
        top = self.stack[-1]
        top[2].append(data)
        if self.in_code > 0 and top[0] != "pre":
            top[3].append(data)

    def handle_endtag(self, tag):
        if self.skip_div:
            if tag == "div": self.skip_div -= 1
            return
        if tag == "code" and self.in_code > 0:
            self.in_code -= 1
        if self.stack and self.stack[-1][0] == tag:
            t, tid, parts, cparts, anch, sec, has_child = self.stack.pop()
            if t == "li" and has_child:
                return
            txt = re.sub(r"\s+", " ", "".join(parts)).strip()
            if len(txt) < 2:
                return
            is_h = 1 if t in ("h3", "h4", "h5", "h6") else 0
            if is_h:
                self.cur_sec = txt
                sec = txt
            is_pre = 1 if t == "pre" else 0
            code = re.sub(r"\s+", " ", " ".join(cparts)).strip() if cparts else ""
            if len(txt) > 900:
                txt = txt[:900]
            self.blocks.append((tid or anch, sec, is_h, is_pre, txt, code[:240]))

def build_search_index(chapters_meta):
    secs = []
    sec_map = {}
    items = []
    ch_ids = []
    for ch_idx, (cid, title, body) in enumerate(chapters_meta):
        ch_ids.append(cid)
        p = BlockExtractor(cid, title)
        p.feed(body)
        for anch, sec, is_h, is_pre, txt, code in p.blocks:
            si = sec_map.get(sec)
            if si is None:
                si = len(secs)
                sec_map[sec] = si
                secs.append(sec)
            flags = (1 if is_h else 0) | (2 if is_pre else 0)
            row = [ch_idx, anch, si, flags, txt]
            if code:
                row.append(code)
            items.append(row)
    return {"ch": ch_ids, "sec": secs, "items": items}

def header():
    src = (ROOT / "novosti.html").read_text(encoding="utf-8")
    h = re.search(r'<header class="site-header">.*?</header>', src, re.S).group(0)
    h = h.replace(' class="active" aria-current="page"', "")
    if "metodichka.html" not in h:
        h = h.replace('<a href="novosti.html">Новости</a>', '<a href="novosti.html">Новости</a><a href="metodichka.html">Методичка</a>')
    return h.replace('<a href="metodichka.html">', '<a class="active" aria-current="page" href="metodichka.html">')

CHAPTER_RX = re.compile(r"^0[0-6]-(?!rag-)[\w.-]*\.md$")

def main():
    files = sorted(p for p in SRC.glob("*.md") if CHAPTER_RX.match(p.name))
    skipped = sorted(p.name for p in SRC.glob("*.md") if re.match(r"^\d\d-", p.name) and not CHAPTER_RX.match(p.name))
    if skipped: print("  пропущены (не главы методички):", ", ".join(skipped))
    if not files: sys.exit(f"нет файлов NN-*.md в {SRC}")
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    used, chapters = set(), []
    terms = parse_terms(files)
    owners = {}
    for key, t in terms.items():
        for k in t["k"]:
            owners.setdefault(k, []).append((key, t))
    for k, v in owners.items():
        exact = [x for x in v if x[1]["n"] == k]
        if len(v) == 1 or len(exact) == 1: KEYMAP[k] = (exact or v)[0]
    short = {}
    for key, t in terms.items():
        for k in t["k"]:
            if "." in k and len(k.rsplit(".", 1)[1]) >= 6: short.setdefault(k.rsplit(".", 1)[1], []).append((key, t))
    for k, v in short.items():
        if len(v) == 1 and k not in KEYMAP: KEYMAP[k] = v[0]
    for n, p in enumerate(files):
        lines = p.read_text(encoding="utf-8").replace("\r\n", "\n").split("\n")
        cid = "ch-" + p.name[:2]
        title, body, toc = md_to_html(lines, cid, used)
        chapters.append((cid, title or p.stem, body, toc))

    def pn(k):
        prv = f'<a class="m-prev" href="#{chapters[k-1][0]}">← {inline(chapters[k-1][1])}</a>' if k else '<span></span>'
        nxt = f'<a class="m-next" href="#{chapters[k+1][0]}">{inline(chapters[k+1][1])} →</a>' if k + 1 < len(chapters) else '<span></span>'
        return f'<nav class="m-pn" aria-label="Соседние главы">{prv}<a class="m-totoc" href="#m-toc">↑ Содержание</a>{nxt}</nav>'

    manifest_chapters = []
    anchor_map = {}
    hash_acc = []
    for k, (cid, title, body, _) in enumerate(chapters):
        ch_html = body + pn(k)
        (DATA_DIR / f"{cid}.html").write_text(ch_html, encoding="utf-8")
        ch_hash = sha8(ch_html)
        hash_acc.append(ch_hash)
        manifest_chapters.append({"id": cid, "src": f"data/metodichka/{cid}.html?v={ch_hash}", "hash": ch_hash, "words": count_words(ch_html)})
        ids = list(dict.fromkeys([cid] + re.findall(r'\bid="([^"]+)"', ch_html)))
        anchor_map[cid] = ids

    terms_str = json.dumps({k: {x: t[x] for x in ("n", "s", "d", "m", "l")} for k, t in terms.items()}, ensure_ascii=False, separators=(",", ":"))
    (DATA_DIR / "terms.json").write_text(terms_str, encoding="utf-8")
    terms_hash = sha8(terms_str)
    hash_acc.append(terms_hash)

    search_data = build_search_index([(c, t, b) for c, t, b, _ in chapters])
    search_str = json.dumps(search_data, ensure_ascii=False, separators=(",", ":"))
    (DATA_DIR / "search-index.json").write_text(search_str, encoding="utf-8")
    search_hash = sha8(search_str)
    hash_acc.append(search_hash)

    combined_hash = sha8("".join(hash_acc))
    manifest_obj = {
        "v": combined_hash,
        "terms": f"data/metodichka/terms.json?v={terms_hash}",
        "search": f"data/metodichka/search-index.json?v={search_hash}",
        "chapters": manifest_chapters,
    }
    manifest_json = json.dumps(manifest_obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    anchors_json = json.dumps(anchor_map, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    ver = css_ver() + "-nav9"
    stamp = datetime.datetime.now().strftime("%d.%m.%Y %H:%M")
    toc_html = "".join(
        f'<li><a href="#{c}" data-ch="{c}">{inline(t)}</a>' + (f'<ol>{"".join(f"<li><a href=\"#{a}\" data-ch=\"{c}\">{inline(x)}</a></li>" for a, x in toc)}</ol>' if toc else "") + "</li>"
        for c, t, _, toc in chapters)
    chs = "\n".join(
        f'<details class="m-chapter" id="{c}" data-src="data/metodichka/{c}.html?v={manifest_chapters[k]["hash"]}"><summary><h2>{inline(t)}</h2></summary><div class="m-body" data-loaded="0"><p class="m-loading">Загрузка главы…</p></div></details>'
        for k, (c, t, _, _) in enumerate(chapters))

    page = f'''<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Методичка Python для оркестратора · py.motomov.ru</title>
  <meta name="description" content="Методичка Python для оркестратора AI-систем: главы, примеры кода, чек-листы.">
  <meta name="theme-color" content="#f3efe6">
  <link rel="icon" href="https://www.motomov.ru/favicon.png" type="image/png">
  <link rel="canonical" href="https://py.motomov.ru/metodichka">
  <link rel="stylesheet" href="styles.css?v={ver}">
  <script>try{{var d=document.documentElement,s=localStorage;if(s.getItem("moto-theme")==="dark")d.dataset.theme="dark";var f=s.getItem("moto-fs");if(f&&f!=="1")d.dataset.fs=f;if(s.getItem("moto-comfy")==="1")d.dataset.comfy="1"}}catch(e){{}}</script>
  <style>
  .m-toc{{background:#fffcf6;border:1px solid var(--line);border-radius:1rem;padding:.9rem 1.1rem;margin:0 0 1.2rem}}
  .m-toc summary{{cursor:pointer;font-weight:600}}
  .m-toc ol{{margin:.5rem 0 0;padding-left:1.2rem;line-height:1.5}} .m-toc ol ol{{font-size:.9rem;margin:.2rem 0 .5rem;color:var(--muted)}}
  .m-toc a{{color:var(--text);text-decoration:none}} .m-toc a:hover{{text-decoration:underline}}
  .m-tools{{display:flex;gap:.5rem;margin:.6rem 0 1rem;flex-wrap:wrap}} .m-tools button{{font:inherit;font-size:.88rem;padding:.4rem .8rem;border-radius:999px;border:1px solid var(--line);background:#fffcf6;cursor:pointer}}
  .m-chapter{{border:1px solid var(--line);border-radius:1rem;background:#fffcf6;margin:0 0 .8rem;scroll-margin-top:7rem}}
  .m-chapter>summary{{list-style:none;cursor:pointer;padding:.9rem 1.1rem;display:flex;align-items:center;gap:.6rem}}
  .m-chapter>summary::-webkit-details-marker{{display:none}}
  .m-chapter>summary::after{{content:"▾";margin-left:auto;color:var(--muted);transition:transform .2s}} .m-chapter[open]>summary::after{{transform:rotate(180deg)}}
  .m-chapter h2{{margin:0;font-size:1.12rem;line-height:1.3}}
  .m-body{{padding:0 1.1rem 1rem;font-size:1.04rem;line-height:1.7;max-width:46rem;overflow-wrap:anywhere}}
  .m-loading{{color:var(--muted);font-style:italic;margin:.6rem 0}}
  .m-body h3{{font-size:1.1rem;margin:1.6rem 0 .5rem;scroll-margin-top:7rem}} .m-body h4,.m-body h5{{font-size:1rem;margin:1.2rem 0 .4rem;scroll-margin-top:7rem}}
  .m-body blockquote{{margin:1rem 0;padding:.4rem 1rem;border-left:3px solid var(--accent);background:var(--accent-soft);border-radius:0 .6rem .6rem 0}}
  .md-table{{overflow-x:auto}} .m-body table{{border-collapse:collapse;font-size:.92rem;margin:.8rem 0}} .m-body th,.m-body td{{border:1px solid var(--line);padding:.35rem .55rem;text-align:left;vertical-align:top}}
  .m-up{{font-size:.88rem;text-align:right}} .m-up a{{color:var(--muted)}}
  @media (max-width:600px){{.m-body{{padding:0 .8rem .8rem;font-size:1rem}} .m-chapter>summary{{padding:.8rem}}}}
  </style>
</head>
<body>
  <div class="bg-grid" aria-hidden="true"></div>
  <div class="wrap">
    {header()}
    <main>
      <section class="page-intro">
        <h1>Методичка Python для оркестратора</h1>
        <p class="bio">{len(chapters)} глав: от основ Python до каркаса агента и чек-листов. Обновляется утром и вечером. Последняя сборка: {stamp} (МСК).</p>
      </section>
      <details class="m-toc" id="m-toc" open><summary>Оглавление</summary><ol>{toc_html}</ol></details>
      <div class="m-tools"><a class="m-sbtn m-pbtn" id="m-pbtn" href="#f00-uchebnyy-put">🧭 Путь новичка</a><button type="button" class="m-sbtn" id="m-sbtn" aria-haspopup="dialog">🔍 Поиск по методичке</button><button type="button" class="m-sbtn" id="m-dbtn" aria-haspopup="dialog">📖 Словарь терминов</button><button type="button" id="m-open">Развернуть все главы</button><button type="button" id="m-close">Свернуть все</button></div>
      {chs}
    </main>
    <div class="m-fab" id="m-fab" hidden><button type="button" id="m-top" aria-label="Наверх, к содержанию">↑ Содержание</button><button type="button" id="m-sfab" aria-label="Поиск по методичке">🔍</button><button type="button" id="m-dfab" aria-label="Словарь терминов">📖</button><a id="m-pfab" class="m-pfab" href="#f00-uchebnyy-put" aria-label="Путь новичка">🧭</a><button type="button" id="m-sec" aria-expanded="false" aria-controls="m-panel">☰ Разделы</button></div>
    <div class="m-panel" id="m-panel" hidden role="dialog" aria-label="Разделы методички"><div class="m-panel-head"><b>Разделы</b><button type="button" id="m-pclose" aria-label="Закрыть">✕</button></div><ol>{toc_html}</ol></div>
    <footer class="site"><a href="https://www.motomov.ru/">motomov.ru</a> · <a href="https://github.com/jagorun/motomov-py">репозиторий</a></footer>
  </div>
  <script type="application/json" id="m-manifest">{manifest_json}</script>
  <script type="application/json" id="m-anchors">{anchors_json}</script>
  <script>window.__DV="{ver}";</script>
  <script src="js/app.js?v={ver}" defer></script>
  <script src="js/metodichka-nav.js?v={ver}" defer></script>
</body>
</html>
'''
    OUT.write_text(page, encoding="utf-8")
    total_anchors = sum(len(v) for v in anchor_map.values())
    print(f"OK: {OUT} ({len(page.encode('utf-8'))} B) + {DATA_DIR} · глав: {len(chapters)} · терминов: {len(terms)} · якорей: {total_anchors} · блоков поиска: {len(search_data['items'])} · v={combined_hash}")

def css_ver():
    m = re.search(r'styles\.css\?v=([\w.-]+)', (ROOT / "novosti.html").read_text(encoding="utf-8"))
    return m.group(1) if m else "1"

if __name__ == "__main__":
    main()
