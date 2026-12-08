#!/usr/bin/env python3
"""Builds the static RyzeSMP site into dist/.

  python3 build.py

src/page.html                    the one page layout (head, header, main, footer)
src/sections/*.html              content blocks; a page is a list of sections
src/partials/*.html, sprite.svg  shared head, header, footer, breadcrumbs
src/i18n/<lang>.json             all visible text, one file per language
src/i18n/privacy.<lang>.html     privacy policy body per language
static/                          images, fonts, downloads (copied as is)

Every page gets its own URL per language, e.g. /en/cards/ and /de/karten/
(dist/<lang>/<slug>/index.html). Also built: /<lang>/404.html, /404.html,
.htaccess rules for the 404 page, sitemap.xml and root redirects.
English is the default and the fallback for any missing translation.
"""
import json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC, DIST = ROOT / "src", ROOT / "dist"
LANGS = ["en", "de"]          # first = default + fallback
SITE = "https://ryzesmp.org"

# key, slug per language, sections, breadcrumb label key (None = home)
PAGES = [
    ("home",        {"en": "",            "de": ""},            ["hero", "facts", "explore", "discord"], None),
    ("cards",       {"en": "cards",       "de": "karten"},      ["cards"],       "nav.cards"),
    ("recipes",     {"en": "recipes",     "de": "rezepte"},     ["recipes"],     "nav.crafting"),
    ("features",    {"en": "features",    "de": "funktionen"},  ["features"],    "nav.features"),
    ("mod",         {"en": "mod",         "de": "mod"},         ["mod"],         "nav.mod_long"),
    ("performance", {"en": "performance", "de": "performance"}, ["performance"], "nav.performance"),
    ("join",        {"en": "join",        "de": "beitreten"},   ["join"],        "nav.join_long"),
    ("gallery",     {"en": "gallery",     "de": "galerie"},     ["gallery"],     "nav.gallery"),
    ("ranks",       {"en": "ranks",       "de": "raenge"},      ["ranks"],       "nav.ranks"),
    ("team",        {"en": "team",        "de": "team"},        ["team"],        "nav.staff"),
    ("discord",     {"en": "discord",     "de": "discord"},     ["discord"],     "nav.discord"),
    ("faq",         {"en": "faq",         "de": "faq"},         ["faq"],         "nav.faq"),
    ("privacy",     {"en": "privacy",     "de": "datenschutz"}, ["privacy"],     "foot.privacy"),
]
SLUGS = {k: s for k, s, _, _ in PAGES}
DROPDOWN = {"gallery", "ranks", "team", "performance", "discord", "faq"}


def merge(base, over, path, missing):
    """Language dict over the English one; record keys that fall back."""
    if isinstance(base, dict):
        out = {}
        for k, v in base.items():
            if isinstance(over, dict) and k in over:
                out[k] = merge(v, over[k], f"{path}.{k}", missing)
            else:
                missing.append(f"{path}.{k}"); out[k] = v
        return out
    return over


def flat(d, p=""):
    for k, v in d.items():
        key = f"{p}{k}"
        if isinstance(v, dict):
            yield from flat(v, key + ".")
        else:
            yield key, v


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def render(tpl, vals, partials):
    for _ in range(4):
        tpl = re.sub(r"\{\{> (\w+)\}\}", lambda m: partials[m.group(1)], tpl)
    def sub(m):
        k = m.group(1)
        if k not in vals:
            sys.exit(f"missing key: {k}")
        return vals[k]
    return re.sub(r"\{\{([\w.]+)\}\}", sub, tpl)


def path(lang, key):
    """Site-relative path of a page, e.g. en/cards/ or de/."""
    s = SLUGS[key][lang]
    return f"{lang}/{s}/" if s else f"{lang}/"


def faq(items):
    return "\n".join(
        f'<details><summary>{q}<svg class="ic"><use href="#i-down"/></svg></summary><p>{a}</p></details>' for q, a in items)


def ld(graph):
    return ('<script type="application/ld+json">'
            + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("</", "<\\/")
            + "</script>")


def jsonld_home(t):
    return ld([
        {"@type": "WebSite", "@id": f"{SITE}/#website", "url": f"{SITE}/", "name": "RyzeSMP",
         "description": t["meta"]["desc"], "inLanguage": LANGS},
        {"@type": "Organization", "@id": f"{SITE}/#org", "name": "RyzeSMP", "url": f"{SITE}/",
         "logo": f"{SITE}/x/icon", "sameAs": ["https://discord.gg/XtWcbjguGM"]}])


def jsonld_faq(t, lang):
    strip = lambda s: re.sub(r"<[^>]+>", "", s)
    return ld([{"@type": "FAQPage", "inLanguage": lang, "mainEntity": [
        {"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}}
        for q, a in t["faq"]["items"]]}])


def redirect(key):
    """Root redirect to the page in the stored language (English by default)."""
    p = {l: path(l, key) for l in LANGS}
    alts = "".join(f'<link rel="alternate" hreflang="{l}" href="{SITE}/{p[l]}">' for l in LANGS)
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>RyzeSMP</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="{SITE}/{p['en']}">{alts}<link rel="alternate" hreflang="x-default" href="{SITE}/{p['en']}">
<script>var l;try{{l=localStorage.getItem("ryze_lang")}}catch(e){{}}location.replace("/"+(l==="de"?"{p['de']}":"{p['en']}")+location.hash);</script>
<noscript><meta http-equiv="refresh" content="0;url=/{p['en']}"></noscript>
<style>body{{background:#080714;color:#eef0ff;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0}}a{{color:#f5c04a}}</style>
</head><body><p><a href="/{p['en']}">English</a> · <a href="/{p['de']}">Deutsch</a></p></body></html>
"""


def page_vals(base, t, lang, key, label, r):
    """Per-page values: links, active nav, language switch, meta."""
    v = dict(base, r=r, page=key)
    for k in SLUGS:
        v[f"u.{k}"] = r + path(lang, k)
        v[f"ac.{k}"] = ' aria-current="page" class="active"' if k == key else ""
    v["dd_active"] = " active" if key in DROPDOWN else ""
    v["js_urls"] = json.dumps({"home": v["u.home"], "cards": v["u.cards"], "recipes": v["u.recipes"]})
    for l in LANGS:
        v[f"cur_{l}"] = ' aria-current="true"' if l == lang else ""
    return v


def main():
    en = json.loads((SRC / "i18n" / "en.json").read_text("utf-8"))
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(ROOT / "static", DIST)
    (DIST / "css").mkdir(); (DIST / "js").mkdir()
    shutil.copy(SRC / "site.css", DIST / "css" / "site.css")
    shutil.copy(SRC / "app.js", DIST / "js" / "app.js")
    shutil.copy(SRC / "data.js", DIST / "js" / "data.js")

    partials = {p.stem: p.read_text("utf-8") for p in (SRC / "partials").glob("*.html")}
    partials.update({"sec_" + p.stem: p.read_text("utf-8") for p in (SRC / "sections").glob("*.html")})
    partials["sprite"] = (SRC / "sprite.svg").read_text("utf-8")
    layout = (SRC / "page.html").read_text("utf-8")
    sitemap = []

    def write(rel, tpl, v):
        html = render(tpl, v, partials)
        left = re.findall(r"\{\{[^}]*\}\}", html)
        if left:
            sys.exit(f"unresolved in {rel}: {left[:5]}")
        f = DIST / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(html, "utf-8")

    for lang in LANGS:
        missing = []
        t = en if lang == LANGS[0] else merge(en, json.loads((SRC / "i18n" / f"{lang}.json").read_text("utf-8")), lang, missing)
        for m in missing:
            print(f"[{lang}] missing translation, using English: {m}")
        # text values: plain keys are trusted authored HTML snippets (may contain <b>, <code>, <a>)
        base = {k: v for k, v in flat(t) if isinstance(v, str)}
        base.update(lang=lang, js_strings=json.dumps(t["js"], ensure_ascii=False).replace("</", "<\\/"),
                    faq_html=faq(t["faq"]["items"]),
                    privacy_body=(SRC / "i18n" / f"privacy.{lang}.html").read_text("utf-8"))

        for key, slugs, sections, label in PAGES:
            home = key == "home"
            r = "../" if home else "../../"
            v = page_vals(base, t, lang, key, label, r)
            other = {l: path(l, key) for l in LANGS}
            v.update({f"alt_{l}": r + other[l] for l in LANGS})
            v["abs_self"] = f"{SITE}/{other[lang]}"
            v["alternates"] = (f'<link rel="canonical" href="{SITE}/{other[lang]}">\n'
                               + "".join(f'<link rel="alternate" hreflang="{l}" href="{SITE}/{other[l]}">\n' for l in LANGS)
                               + f'<link rel="alternate" hreflang="x-default" href="{SITE}/{other["en"]}">')
            if home:
                v["page_title"], v["page_desc"] = esc(t["meta"]["title"]), esc(t["meta"]["desc"])
            else:
                v["page_title"] = esc(t["pages"][key]["title"] + " | RyzeSMP")
                v["page_desc"] = esc(t["pages"][key]["desc"])
                v["page_label"] = base[label]
            v["robots"] = "noindex, follow" if key == "privacy" else "index, follow, max-image-preview:large"
            v["hx"] = "h2" if home else "h1"
            v["body_class"] = "page-home" if home else ("page-sub page-legal" if key == "privacy" else f"page-sub page-{key}")
            extra = []
            if home:
                extra += [f'<meta name="keywords" content="{esc(t["meta"]["keywords"])}">',
                          f'<link rel="preload" href="{r}assets/shots/the-lobby-island.webp" as="image" fetchpriority="high">',
                          jsonld_home(t)]
            if key == "faq":
                extra.append(jsonld_faq(t, lang))
            v["head_extra"] = "\n".join(extra)
            tpl = (layout.replace("{{crumbs}}", "" if home else "{{> crumbs}}")
                         .replace("{{content}}", "\n".join("{{> sec_" + s + "}}" for s in sections)))
            write(other[lang] + "index.html", tpl, v)
            if key != "privacy":
                sitemap.append(other)

        # 404: absolute paths so it works at any URL the server answers with it
        v = page_vals(base, t, lang, "404", None, "/")
        v.update({f"alt_{l}": "/" + path(l, "home") for l in LANGS}, abs_self=f"{SITE}/{lang}/404.html",
                 alternates="", page_title=esc(t["nf"]["title"] + " | RyzeSMP"), page_desc=esc(t["nf"]["lede"]),
                 robots="noindex", hx="h1", body_class="page-404", head_extra="")
        tpl = layout.replace("{{crumbs}}", "").replace("{{content}}", "{{> sec_notfound}}")
        write(f"{lang}/404.html", tpl, v)

    shutil.copy(DIST / "en" / "404.html", DIST / "404.html")
    (DIST / "index.html").write_text(redirect("home"), "utf-8")
    (DIST / "datenschutz.html").write_text(redirect("privacy"), "utf-8")
    # Apache: serve the 404 page in the right language (nginx etc.: see README)
    (DIST / ".htaccess").write_text("ErrorDocument 404 /en/404.html\n", "utf-8")
    (DIST / "de" / ".htaccess").write_text("ErrorDocument 404 /de/404.html\n", "utf-8")
    urls = []
    for p in sitemap:
        alts = "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE}/{p[l]}"/>' for l in LANGS)
        urls += [f"<url><loc>{SITE}/{p[l]}</loc>{alts}</url>" for l in LANGS]
    (DIST / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(urls) + "\n</urlset>\n", "utf-8")
    print("built", len(list(DIST.rglob("*.html"))), "html files")


if __name__ == "__main__":
    main()
