# py.motomov.ru

Учебный сайт motomov: Python с нуля и путь к своей RAG-системе.

Это **отдельный** проект от визитки.

| Сайт | Репозиторий | Задача |
|---|---|---|
| [motomov.ru](https://www.motomov.ru/) | `jagorun/roy-business-card` | визитка, афоризмы, стихи |
| [py.motomov.ru](https://py.motomov.ru/) | `jagorun/motomov-py` | курс, база, лента python, новости ИИ, YouTube |

Корень сайта `/` сразу открывает раздел **Новости**.

## Разделы

- **Новости** (`novosti.html`, `data/novosti.json`) — обширные сводки по ИИ, каждый день в 07:00 МСК: все выпуски порциями по 16, поиск, фильтры утро/вечер и по темам, липкие даты.
- **Архив** (`archive.html`) — та же лента с фильтром по месяцу. Правила публикации: `docs/DIGEST_PUBLISH.md`.
- **python** (`news.html`, `data/briefs.json`) — архив сводок наставника Python.
- **YouTube** (`youtube.html`, `data/youtube.json`) — выжимки с 6 каналов (NullsCode, SeTka, Минин, NeuroPros, ProdAdvice, Гришин); в каждом обзоре блок «Оценка Motomov»; детали в `brief.html?id=yt-…&kind=youtube`. Архив: `data/youtube-archive.json` (порог ~40). Правила: `docs/YOUTUBE_PUBLISH.md`.
- **Курс** (`course.html`, `lesson.html`, `data/lessons.json`) — шесть уроков. Урок 05 — чертёж этого сайта.
- **База** (`kb.html`, `data/kb.json`) — карточки с поиском в браузере.
- **Старт** (`index.html`) — карта контура, не входная страница.

Сводки python пишет автоматизация Grok: читает `data/briefs.json`, ставит выпуск в начало, пушит в `main`. Курс туда не кладёт. Новости ИИ живут отдельно в `data/novosti.json`. Ссылки на сводку всегда несут `id` и `kind`, иначе утро Python и новость ИИ с одной датой путаются.

## Правило правок

Любое изменение поведения, меню, разделов, выкладки или загрузки данных **в том же коммите** дополняет урок 05 в `data/lessons.json` (id `05-site`): что было, что стало, какой файл. Без этой дописки правка не закрыта. Подробности — в `PRAVILA.md`.
