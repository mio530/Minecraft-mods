# RyzeSMP website (redesign, not deployed)

Static site, no framework, no runtime dependencies. English is the default; German at `/de/`.

## Build
    python3 build.py        # -> dist/

## Structure
- `src/index.html`, `src/privacy.html` – page templates (`{{key}}` = text, `{{> partial}}` = include)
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

## Backend (unchanged, must stay on the server)
`/x/status`, `/x/discord`, `/x/skin/*`, `/x/body/*`, `/x/dcdn/*`, `/staff.json` – loaded only after consent.

## Deploy
Not deployed. When approved: upload the contents of `dist/` to the web root, keep the `/x/*` backend and `staff.json`.
