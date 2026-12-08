# RyzeSMP website (redesign, not deployed)

Static site with real sub pages, no framework, no runtime dependencies. English is the default; German at `/de/`.

## Build
    python3 build.py        # -> dist/

## Structure
- `src/page.html` – the one page layout (head, header, breadcrumbs, content, footer)
- `src/sections/*.html` – content blocks. A page is a list of sections (see `PAGES` in `build.py`), so no content exists twice.
  Section headings use `{{hx}}`: `h1` on its own page, `h2` when shown on the home page.
- `src/partials/` – shared head (title, description, canonical, hreflang, Open Graph), header (incl. EN/DE switch), footer, breadcrumbs, consent banner
- `src/i18n/en.json`, `src/i18n/de.json` – **all visible text**: page titles/descriptions (`pages.*`), home previews (`home.*`), 404 (`nf.*`), JS strings, cards, ranks, rules, item names
- `src/i18n/privacy.<lang>.html` – privacy policy body per language
- `src/data.js` – language-neutral data (recipes, colours, staff fallback, Discord invite, IP)
- `src/app.js`, `src/site.css` – logic and styles. Each JS block runs only if its element is on the page.
- `static/` – images, fonts (self-hosted), mod download

Missing German keys fall back to English (the build prints them).
A new page: add a section in `src/sections/`, a line in `PAGES` (key, slug per language, sections, breadcrumb label),
`pages.<key>.title/desc` in both language files, and links in the header/footer partials (`{{u.<key>}}`, `{{ac.<key>}}`).

## URLs (dist/)
| Page | English | German |
|---|---|---|
| Home (overview) | `/en/` | `/de/` |
| Cards | `/en/cards/` | `/de/karten/` |
| Recipes | `/en/recipes/` | `/de/rezepte/` |
| Features | `/en/features/` | `/de/funktionen/` |
| Companion mod | `/en/mod/` | `/de/mod/` |
| Performance | `/en/performance/` | `/de/performance/` |
| How to join | `/en/join/` | `/de/beitreten/` |
| Gallery | `/en/gallery/` | `/de/galerie/` |
| Ranks & rules | `/en/ranks/` | `/de/raenge/` |
| Team | `/en/team/` | `/de/team/` |
| Discord | `/en/discord/` | `/de/discord/` |
| FAQ | `/en/faq/` | `/de/faq/` |
| Privacy policy | `/en/privacy/` | `/de/datenschutz/` |

- A card can be linked directly: `/en/cards/#zeus`, `/de/rezepte/#gojo` (card name in lower case).
- The language switch goes to the same page in the other language (and keeps the `#card`).
- `/` redirects to `/en/` (or `/de/` if the visitor chose German before; stored in `localStorage.ryze_lang`).
- `/datenschutz.html` – kept for old links, redirects to the privacy page in the chosen language.
- `sitemap.xml` lists every page with its language alternates.

## 404 page
Built as `/en/404.html`, `/de/404.html` and `/404.html` (English copy). They use absolute paths (`/css/…`),
so they work at any URL the server answers with them.

The server has to send them for unknown paths. This is a **hosting rule**; a static folder cannot do it alone:
- **Apache:** already included. `dist/.htaccess` (`ErrorDocument 404 /en/404.html`) and `dist/de/.htaccess`
  (`ErrorDocument 404 /de/404.html`). Needs `AllowOverride FileInfo` (or higher) for the web root.
- **nginx:** add to the server block:

      error_page 404 /en/404.html;
      location /de/ { error_page 404 /de/404.html; }

- **Netlify, Cloudflare Pages, GitHub Pages:** serve `/404.html` automatically (English only).

Check after deploying: `curl -I https://ryzesmp.org/en/does-not-exist/` must return `404` with the 404 page.

## Backend (unchanged, must stay on the server)
`/x/status`, `/x/discord`, `/x/skin/*`, `/x/body/*`, `/x/dcdn/*`, `/staff.json` – loaded only after consent.

## Deploy
Not deployed. When approved: upload the contents of `dist/` (including the `.htaccess` files) to the web root,
keep the `/x/*` backend and `staff.json`, and add the 404 rule if the server is not Apache.
