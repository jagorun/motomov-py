#!/usr/bin/env python3
"""Собирает rag.html — «RAG с нуля: справочник» — из docs/rag/07-rag-spravochnik.md.
Источник: Google Drive, папка методички, файл 07-rag-spravochnik.md (id 1hSKNYCYfoNZ9F1FZc6d1j45Io-ijuRw2);
рабочая копия и сборщик примеров: /workspace/handbook/rag (build_md.py подставляет код и настоящий вывод).
Запуск: python3 scripts/build_rag.py [ПУТЬ_К_MD]. Только stdlib. Страница статическая: оглавление,
главы-раскрывашки, поиск по странице (свой JS внутри страницы; metodichka-nav.js не используется)."""
import html, re, sys, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "docs/rag/07-rag-spravochnik.md")
OUT = ROOT / "rag.html"
esc = lambda s: html.escape(s, quote=True)

def link(m):
    text, url = m.group(1), m.group(2)
    if url.startswith("http"):
        return f'<a href="{url}" target="_blank" rel="noopener">{text}</a>'
    mm = re.match(r"(\d\d)-[\w.-]*?\.md(?:#([\w-]+))?$", url)
    if mm:
        return f'<a href="metodichka.html#{mm.group(2) or "ch-" + mm.group(1)}">{text}</a>'
    if url.startswith("#"):
        return f'<a class="r-xref" href="{url}">{text}</a>'
    return text

def inline(t):
    codes = []
    def keep(m):
        codes.append("<code>" + esc(m.group(1)) + "</code>"); return f"\x00{len(codes)-1}\x00"
    t = re.sub(r"`([^`]+)`", keep, t)
    t = esc(t)
    links = []
    def keepl(m):
        links.append(link(m)); return f"\x01{len(links)-1}\x01"
    t = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", keepl, t)
    t = re.sub(r"(https?://[^\s<)]+)", r'<a href="\1" target="_blank" rel="noopener">\1</a>', t)
    t = re.sub(r"\x01(\d+)\x01", lambda m: links[int(m.group(1))], t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    return re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], t)

def blocks(lines):
    out, para, i = [], [], 0
    def flush():
        if para: out.append("<p>" + " ".join(inline(x.strip()) for x in para) + "</p>"); para.clear()
    while i < len(lines):
        ln = lines[i]; s = ln.strip()
        if s.startswith("```"):
            flush(); lang = s[3:].strip(); buf = []; i += 1
            while i < len(lines) and not lines[i].strip().startswith("```"): buf.append(lines[i]); i += 1
            i += 1; out.append(f'<pre><code class="lang-{esc(lang or "text")}">{esc(chr(10).join(buf))}</code></pre>'); continue
        if not s: flush(); i += 1; continue
        if s.startswith("<!--"):
            flush()
            while i < len(lines) and "-->" not in lines[i]: i += 1
            i += 1; continue
        m = re.match(r'^<a id="([\w-]+)"></a>$', s)
        if m: flush(); out.append(f'<span class="m-anchor" id="{m.group(1)}"></span>'); i += 1; continue
        m = re.match(r"^<details><summary>(.*?)</summary>$", s)
        if m: flush(); out.append(f'<details class="m-sol"><summary>{inline(m.group(1))}</summary>'); i += 1; continue
        if s == "</details>": flush(); out.append("</details>"); i += 1; continue
        m = re.match(r"^(#{3,6})\s+(.*)", s)
        if m: flush(); out.append(f"<h{len(m.group(1))}>{inline(m.group(2))}</h{len(m.group(1))}>"); i += 1; continue
        if re.match(r"^-{3,}$", s): flush(); i += 1; continue
        if s.startswith("|") and i + 1 < len(lines) and re.match(r"^\|?\s*:?-{2,}", lines[i+1].strip()):
            flush(); cells = lambda r: [c.strip() for c in r.strip().strip("|").split("|")]
            head = cells(s); i += 2; rows = []
            while i < len(lines) and lines[i].strip().startswith("|"): rows.append(cells(lines[i])); i += 1
            t = '<div class="md-table"><table><thead><tr>' + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>"
            t += "".join("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>" for r in rows)
            out.append(t + "</tbody></table></div>"); continue
        if re.match(r"^([-*]|\d+[.)])\s+", s):
            flush(); tag = "ol" if s[0].isdigit() else "ul"; items = []
            while i < len(lines) and lines[i].strip() and (re.match(r"^\s*([-*]|\d+[.)])\s+", lines[i])):
                it = re.sub(r"^\s*([-*]|\d+[.)])\s+", "", lines[i].rstrip())
                sub = lines[i].startswith("  ")
                box = re.match(r"^\[( |x)\]\s+(.*)", it)
                body = (f'<label><input type="checkbox"{" checked" if box.group(1) == "x" else ""}> {inline(box.group(2))}</label>' if box else inline(it))
                items.append(f'<li{" class=sub" if sub else ""}>{body}</li>'); i += 1
            cls = ' class="r-check"' if "checkbox" in "".join(items) else ""
            out.append(f"<{tag}{cls}>" + "".join(items) + f"</{tag}>"); continue
        para.append(ln); i += 1
    flush(); return "\n".join(out)

def header():
    src = (ROOT / "novosti.html").read_text(encoding="utf-8")
    h = re.search(r'<header class="site-header">.*?</header>', src, re.S).group(0)
    h = h.replace(' class="active" aria-current="page"', "")
    if 'href="metodichka.html"' not in h:
        h = h.replace('<a href="novosti.html">Новости</a>', '<a href="novosti.html">Новости</a><a href="metodichka.html">Методичка</a>')
    if 'href="rag.html"' not in h:
        h = h.replace('<a href="metodichka.html">Методичка</a>', '<a href="metodichka.html">Методичка</a><a href="rag.html">RAG</a>')
    return h.replace('<a href="rag.html">', '<a class="active" aria-current="page" href="rag.html">')

def main():
    lines = SRC.read_text(encoding="utf-8").replace("\r\n", "\n").split("\n")
    title = lines[0].lstrip("# ").strip()
    secs, cur, pending_id = [], None, None
    for ln in lines[1:]:
        s = ln.strip()
        m = re.match(r'^<a id="(r\d+)"></a>$', s)
        if m: pending_id = m.group(1); continue
        if s.startswith("## "):
            t = s[3:].strip()
            if t.startswith("Часть "): secs.append(("part", t)); cur = None; pending_id = None; continue
            cur = ["ch", pending_id or f"r-{len(secs)}", t, []]; secs.append(cur); pending_id = None; continue
        if cur is not None: cur[3].append(ln)
    chapters = [x for x in secs if x[0] == "ch"]
    toc, body = [], []
    for x in secs:
        if x[0] == "part":
            toc.append(f'<li class="r-part">{inline(x[1])}</li>'); body.append(f'<h2 class="r-part-h">{inline(x[1])}</h2>')
        else:
            _, cid, t, ls = x
            toc.append(f'<li><a href="#{cid}">{inline(t)}</a></li>')
            body.append(f'<details class="m-chapter" id="{cid}"{" open" if cid == "r0" else ""}><summary><h2>{inline(t)}</h2></summary><div class="m-body">{blocks(ls)}<p class="m-up"><a href="#r-toc">↑ Оглавление</a></p></div></details>')
    ver = re.search(r'styles\.css\?v=([\w.-]+)', (ROOT / "novosti.html").read_text(encoding="utf-8")).group(1)
    stamp = datetime.datetime.now().strftime("%d.%m.%Y")
    page = TEMPLATE.format(ver=ver, header=header(), title=esc(title), n=len(chapters), stamp=stamp,
                           toc="".join(toc), body="\n".join(body))
    OUT.write_text(page, encoding="utf-8")
    print(f"OK: {OUT.name} · глав: {len(chapters)} · {len(page)//1024} КБ")

TEMPLATE = r'''<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>RAG с нуля — справочник для новичка · py.motomov.ru</title>
  <meta name="description" content="RAG с нуля: эмбеддинги, нарезка, векторные базы, гибридный поиск, переранжирование, оценка, отладка по следу и современные подходы 2026 года. Примеры на чистом Python.">
  <meta name="theme-color" content="#f3efe6">
  <link rel="icon" href="https://www.motomov.ru/favicon.png" type="image/png">
  <link rel="canonical" href="https://py.motomov.ru/rag">
  <link rel="stylesheet" href="styles.css?v={ver}">
  <script>try{{var d=document.documentElement,s=localStorage;var t=s.getItem("moto-theme");if(t==="dark"||(t!=="light"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches))d.dataset.theme="dark";var f=s.getItem("moto-fs");if(f&&f!=="1")d.dataset.fs=f;if(s.getItem("moto-comfy")==="1")d.dataset.comfy="1"}}catch(e){{}}</script>
  <style>
  .m-toc{{background:#fffcf6;border:1px solid var(--line);border-radius:1rem;padding:.9rem 1.1rem;margin:0 0 1rem}}
  .m-toc summary{{cursor:pointer;font-weight:600}} .m-toc ol{{margin:.5rem 0 0;padding-left:.4rem;line-height:1.55;list-style:none}}
  .m-toc a{{color:var(--text);text-decoration:none}} .m-toc a:hover{{text-decoration:underline}}
  .r-part{{font-weight:700;margin:.6rem 0 .2rem;color:var(--accent)}}
  .r-part-h{{font-size:1rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);margin:1.4rem 0 .6rem}}
  .m-tools{{display:flex;gap:.5rem;margin:.2rem 0 1rem;flex-wrap:wrap;align-items:center}}
  .m-tools button{{font:inherit;font-size:.88rem;padding:.4rem .8rem;border-radius:999px;border:1px solid var(--line);background:#fffcf6;color:var(--text);cursor:pointer;min-height:40px}}
  .r-search{{position:sticky;top:3.6rem;z-index:30;margin:0 0 1rem}}
  .r-search input{{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;padding:.65rem .9rem;border-radius:.8rem;border:1px solid var(--line);background:var(--card-solid,#fffcf6);color:var(--text)}}
  .r-res{{list-style:none;margin:.3rem 0 0;padding:.3rem;max-height:55vh;overflow:auto;background:var(--card-solid,#fffcf6);border:1px solid var(--line);border-radius:.8rem;box-shadow:0 10px 30px rgba(30,40,30,.18)}}
  .r-res[hidden]{{display:none}} .r-res li{{padding:.45rem .6rem;border-radius:.5rem;cursor:pointer;font-size:.92rem;line-height:1.4}}
  .r-res li:hover,.r-res li.on{{background:var(--accent-soft)}} .r-res b{{display:block;font-size:.8rem;color:var(--muted);font-weight:600}}
  .r-res mark,.m-body mark.r-hit{{background:#ffe27a;color:#111;border-radius:.2rem}}
  .m-chapter{{border:1px solid var(--line);border-radius:1rem;background:#fffcf6;margin:0 0 .8rem;scroll-margin-top:7rem}}
  .m-chapter>summary{{list-style:none;cursor:pointer;padding:.9rem 1.1rem;display:flex;align-items:center;gap:.6rem}}
  .m-chapter>summary::-webkit-details-marker{{display:none}}
  .m-chapter>summary::after{{content:"▾";margin-left:auto;color:var(--muted);transition:transform .2s}} .m-chapter[open]>summary::after{{transform:rotate(180deg)}}
  .m-chapter h2{{margin:0;font-size:1.12rem;line-height:1.3}}
  .m-body{{padding:0 1.1rem 1rem;font-size:1.04rem;line-height:1.7;max-width:48rem;overflow-wrap:anywhere}}
  .m-body h3{{font-size:1.1rem;margin:1.6rem 0 .5rem}} .m-anchor{{display:block;scroll-margin-top:8rem}}
  .m-body pre{{overflow-x:auto}} .md-table{{overflow-x:auto}} .m-body table{{border-collapse:collapse;font-size:.92rem;margin:.8rem 0}}
  .m-body th,.m-body td{{border:1px solid var(--line);padding:.35rem .55rem;text-align:left;vertical-align:top}}
  .m-sol{{border:1px dashed var(--line);border-radius:.7rem;padding:.4rem .8rem;margin:.6rem 0}} .m-sol>summary{{cursor:pointer;font-weight:600}}
  .r-check{{list-style:none;padding-left:.2rem}} .m-up{{font-size:.88rem;text-align:right}} .m-up a{{color:var(--muted)}}
  li.sub{{margin-left:1.2rem}} mark.r-hit{{scroll-margin-top:9rem}}
  html[data-theme="dark"] :is(.m-chapter,.m-toc,.m-tools button){{background:var(--card-solid);color:var(--text)}}
  @media (max-width:600px){{.m-body{{padding:0 .8rem .8rem;font-size:1rem}} .m-chapter>summary{{padding:.8rem}} .r-search{{top:3.2rem}}}}
  </style>
</head>
<body>
  <div class="bg-grid" aria-hidden="true"></div>
  <div class="wrap">
    {header}
    <section class="page-intro">
      <h1>{title}</h1>
      <p class="bio">{n} глав: от «что такое эмбеддинг» до агентного RAG, GraphRAG и безопасности. Каждая тема — определение, картинка из жизни, пример на чистом Python с настоящим выводом, типичные ошибки и «сделай сам». Обновлено {stamp}. Рядом: <a href="metodichka.html">Методичка Python</a>.</p>
    </section>
    <div class="r-search" role="search"><input id="r-q" type="search" placeholder="🔍 Поиск по справочнику: эмбеддинг, BM25, HyDE…  (клавиша /)" autocomplete="off" aria-label="Поиск по справочнику RAG"><ul class="r-res" id="r-res" hidden></ul></div>
    <details class="m-toc" id="r-toc" open><summary>Оглавление</summary><ol>{toc}</ol></details>
    <div class="m-tools"><button type="button" id="r-open">Развернуть все главы</button><button type="button" id="r-close">Свернуть все</button></div>
    {body}
    <footer class="site"><a href="https://www.motomov.ru/">motomov.ru</a> · <a href="https://github.com/jagorun/motomov-py">репозиторий</a></footer>
  </div>
  <script src="js/app.js?v={ver}" defer></script>
  <script>
  (function(){{
    var chs=[].slice.call(document.querySelectorAll('.m-chapter'));
    function openFor(el){{var d=el&&el.closest('.m-chapter');if(d&&!d.open)d.open=true;var s=el&&el.closest('details.m-sol');if(s)s.open=true;}}
    function go(id){{var el=document.getElementById(id);if(!el)return;openFor(el);var sc=function(){{el.scrollIntoView({{block:'start',behavior:'instant'}});}};sc();requestAnimationFrame(sc);}}
    function onHash(){{var h=decodeURIComponent(location.hash.slice(1));if(h)go(h);}}
    addEventListener('hashchange',onHash);onHash();
    document.addEventListener('click',function(e){{var a=e.target.closest('a[href^="#"]');if(!a)return;var id=decodeURIComponent(a.getAttribute('href').slice(1));if(!id||!document.getElementById(id))return;e.preventDefault();if(id!==decodeURIComponent(location.hash.slice(1)))history.pushState(null,'','#'+id);go(id);}});
    addEventListener('popstate',onHash);
    document.getElementById('r-open').onclick=function(){{chs.forEach(function(d){{d.open=true;}});}};
    document.getElementById('r-close').onclick=function(){{chs.forEach(function(d){{d.open=false;}});}};
    var q=document.getElementById('r-q'),res=document.getElementById('r-res'),idx=null,cur=-1,hits=[];
    var norm=function(s){{return s.toLowerCase().replace(/ё/g,'е');}};
    function build(){{idx=[];chs.forEach(function(d){{var t=d.querySelector('summary h2').textContent;
      idx.push({{el:d,ch:t,tx:t,n:norm(t),head:1}});
      d.querySelectorAll('.m-body p, .m-body li, .m-body td, .m-body th, .m-body h3, .m-body pre').forEach(function(el){{idx.push({{el:el,ch:t,tx:el.textContent,n:norm(el.textContent)}});}});}});}}
    function clearMarks(){{document.querySelectorAll('mark.r-hit').forEach(function(m){{var p=m.parentNode;m.replaceWith(document.createTextNode(m.textContent));p.normalize();}});}}
    function mark(el,word){{var w=norm(word);if(!w)return null;var tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n;
      while((n=tw.nextNode())){{var i=norm(n.nodeValue).indexOf(w);if(i>=0){{var r=document.createRange();r.setStart(n,i);r.setEnd(n,i+w.length);var m=document.createElement('mark');m.className='r-hit';r.surroundContents(m);return m;}}}}return null;}}
    function esc(s){{return s.replace(/[&<>]/g,function(c){{return {{'&':'&amp;','<':'&lt;','>':'&gt;'}}[c];}});}}
    function render(){{var v=q.value.trim();if(!idx)build();hits=[];cur=-1;if(v.length<2){{res.hidden=true;return;}}
      var w=norm(v);idx.forEach(function(it,o){{var i=it.n.indexOf(w);if(i>=0)hits.push({{it:it,i:i,o:o,score:it.head?0:(it.el.tagName==='H3'?1:2)}});}});
      hits.sort(function(a,b){{return a.score-b.score||a.o-b.o;}});hits=hits.slice(0,40);
      res.innerHTML=hits.length?hits.map(function(h,k){{var s=Math.max(0,h.i-50),tx=h.it.tx;
        var sn=(s?'…':'')+esc(tx.slice(s,h.i))+'<mark>'+esc(tx.substr(h.i,v.length))+'</mark>'+esc(tx.slice(h.i+v.length,h.i+v.length+70))+'…';
        return '<li data-k="'+k+'"><b>'+esc(h.it.ch)+'</b>'+sn+'</li>';}}).join(''):'<li>Ничего не найдено</li>';res.hidden=false;}}
    function pick(k){{var h=hits[k];if(!h)return;res.hidden=true;clearMarks();openFor(h.it.el);
      var target=h.it.head?h.it.el:(mark(h.it.el,q.value.trim())||h.it.el);
      var sc=function(){{target.scrollIntoView({{block:'center',behavior:'instant'}});}};sc();requestAnimationFrame(sc);setTimeout(sc,150);}}
    var t;q.addEventListener('input',function(){{clearTimeout(t);t=setTimeout(render,120);}});
    q.addEventListener('focus',function(){{if(q.value.trim().length>1)render();}});
    q.addEventListener('keydown',function(e){{if(e.key==='ArrowDown'||e.key==='ArrowUp'){{e.preventDefault();cur=Math.max(0,Math.min(hits.length-1,cur+(e.key==='ArrowDown'?1:-1)));
      [].forEach.call(res.children,function(li,i){{li.classList.toggle('on',i===cur);}});if(res.children[cur])res.children[cur].scrollIntoView({{block:'nearest'}});}}
      else if(e.key==='Enter'){{e.preventDefault();render();pick(cur<0?0:cur);}}else if(e.key==='Escape'){{res.hidden=true;}}}});
    res.addEventListener('click',function(e){{var li=e.target.closest('li[data-k]');if(li)pick(+li.dataset.k);}});
    document.addEventListener('click',function(e){{if(!e.target.closest('.r-search'))res.hidden=true;}});
    document.addEventListener('keydown',function(e){{if(e.key==='/'&&document.activeElement!==q&&!/input|textarea/i.test(document.activeElement.tagName)){{e.preventDefault();q.focus();}}}});
  }})();
  </script>
</body>
</html>
'''
if __name__ == "__main__":
    main()
