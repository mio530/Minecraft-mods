# RyzeSMP website (redesign, not deployed)

Static site, no framework, no runtime dependencies. English is the default; German at `/de/`.

## Build
    python3 build.py        # -> dist/

## Structure
- `src/index.html`, `src/privacy.html`, `src/404.html` – page templates (`{{key}}` = text, `{{> partial}}` = include)
- `src/partials/` – shared head, header (incl. EN/DE switch), footer, consent banner
- `src/i18n/en.json`, `src/i18n/de.json` – **all visible text** (pages + JS strings, cards, ranks, rules, item names)
- `src/i18n/privacy.<lang>.html` – privacy policy body per language
- `src/data.js` – language-neutral data (recipes, colours, staff fallback, Discord invite, IP)
- `src/app.js`, `src/site.css` – logic and styles
- `static/` – images, fonts (self-hosted), mod download

Missing German keys fall back to English (the build prints them). A new page: add a template, list it in `PAGES` in `build.py`.

## URLs (dist/)
- `/` → redirects to `/en/` (or `/de/` if the visitor chose German before; stored in `localStorage.ryze_lang`)
- `/en/`, `/de/` – home; `/en/privacy.html`, `/de/privacy.html` – privacy policy
- `/datenschutz.html` – kept for old links, redirects to the privacy page in the chosen language
- All menu, footer and button links point to sections of the home page (`/en/#cards`, `/de/#faq`, …),
  also from the privacy and 404 pages. The language switch keeps the current section (`#hash`).

## 404 page
Built as `/en/404.html`, `/de/404.html` and `/404.html` (English copy). They use absolute paths (`/css/…`),
so they work at any URL the server answers with them. The server has to send them for unknown paths (hosting rule):
- **Apache:** included. `dist/.htaccess` (`ErrorDocument 404 /en/404.html`) and `dist/de/.htaccess`
  (`ErrorDocument 404 /de/404.html`). Needs `AllowOverride FileInfo` for the web root.
- **nginx:** add to the server block:

      error_page 404 /en/404.html;
      location /de/ { error_page 404 /de/404.html; }

- **Netlify, Cloudflare Pages, GitHub Pages:** use `/404.html` automatically (English only).

Check after deploying: `curl -I https://ryzesmp.org/en/does-not-exist/` must return `404`.

## Backend (unchanged, must stay on the server)
`/x/status`, `/x/discord`, `/x/skin/*`, `/x/body/*`, `/x/dcdn/*`, `/staff.json` – loaded only after consent.

## Deploy
Not deployed. When approved: upload the contents of `dist/` (including the `.htaccess` files) to the web root, keep the `/x/*` backend and `staff.json`, and add the 404 rule if the server is not Apache.
