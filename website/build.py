#!/usr/bin/env python3
"""Builds the static RyzeSMP site into dist/.

  python3 build.py

src/index.html, src/privacy.html  page templates ({{key}}, {{> partial}})
src/partials/*.html, sprite.svg   shared header, footer, head
src/i18n/<lang>.json              all visible text, one file per language
src/i18n/privacy.<lang>.html      privacy policy body per language
static/                           images, fonts, downloads (copied as is)

Output: dist/en/..., dist/de/... plus root redirects (/ and /datenschutz.html),
a 404 page per language (/en/404.html, /de/404.html, /404.html) and .htaccess 404 rules.
English is the default and the fallback for any missing translation.
"""
import hashlib, json, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC, DIST = ROOT / "src", ROOT / "dist"
LANGS = ["en", "de"]          # first = default + fallback
PAGES = {"index.html": "", "privacy.html": "privacy.html"}   # template -> file name inside /<lang>/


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
    for _ in range(3):
        tpl = re.sub(r"\{\{> (\w+)\}\}", lambda m: partials[m.group(1)], tpl)
    def sub(m):
        k = m.group(1)
        if k not in vals:
            sys.exit(f"missing key: {k}")
        return vals[k]
    return re.sub(r"\{\{([\w.]+)\}\}", sub, tpl)


HTACCESS = """# RyzeSMP website (Apache). Other servers: see README.
ErrorDocument 404 /en/404.html
AddDefaultCharset UTF-8
AddType image/webp .webp
AddType font/woff2 .woff2

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json image/svg+xml application/xml text/plain
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  # css/js carry ?v=<hash> in every page, fonts/images change rarely
  <FilesMatch "\\.(css|js|woff2)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.(png|jpg|webp|svg|ico)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
  <FilesMatch "\\.(html|xml|txt)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>
"""


def minify_css(css):
    """Safe minify: comments, whitespace, spaces around { } ; , and > (calc() spacing is kept)."""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r"\s+", " ", css)
    css = re.sub(r"\s*([{};,>])\s*", r"\1", css)
    css = css.replace(";}", "}")
    return css.strip() + "\n"


def vhash(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()[:10]


def faq(items):
    return "\n".join(
        f'<details><summary>{q}<svg class="ic"><use href="#i-down"/></svg></summary><p>{a}</p></details>' for q, a in items)


def jsonld(t, lang):
    strip = lambda s: re.sub(r"<[^>]+>", "", s)
    g = [
        {"@type": "WebSite", "@id": "https://ryzesmp.org/#website", "url": "https://ryzesmp.org/", "name": "RyzeSMP",
         "description": t["meta"]["desc"], "inLanguage": LANGS},
        {"@type": "Organization", "@id": "https://ryzesmp.org/#org", "name": "RyzeSMP", "url": "https://ryzesmp.org/",
         "logo": "https://ryzesmp.org/assets/logo.png", "sameAs": ["https://discord.gg/XtWcbjguGM"]},
        {"@type": "FAQPage", "inLanguage": lang, "mainEntity": [
            {"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}}
            for q, a in t["faq"]["items"]]},
    ]
    return json.dumps({"@context": "https://schema.org", "@graph": g}, ensure_ascii=False).replace("</", "<\\/")


_DC = "https://discord.gg/XtWcbjguGM"
OLD_URLS = [("de", p, t) for p, t in [("karten", "#cards"), ("rezepte", "#crafting"), ("funktionen", "#features"),
            ("mod", "#mod"), ("performance", "#performance"), ("beitreten", "#join"), ("galerie", "#gallery"),
            ("raenge", "#ranks"), ("team", "#staff"), ("faq", "#faq"), ("discord", _DC), ("datenschutz", "privacy.html")]] + \
           [("en", p, t) for p, t in [("cards", "#cards"), ("recipes", "#crafting"), ("features", "#features"),
            ("mod", "#mod"), ("performance", "#performance"), ("join", "#join"), ("gallery", "#gallery"),
            ("ranks", "#ranks"), ("team", "#staff"), ("faq", "#faq"), ("discord", _DC), ("privacy", "privacy.html")]]


def redirect(page):
    alts = "".join(f'<link rel="alternate" hreflang="{l}" href="https://ryzesmp.org/{l}/{page}">' for l in LANGS)
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>RyzeSMP</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="https://ryzesmp.org/en/{page}">{alts}<link rel="alternate" hreflang="x-default" href="https://ryzesmp.org/en/{page}">
<script>var l;try{{l=localStorage.getItem("ryze_lang")}}catch(e){{}}location.replace((l==="de"?"de":"en")+"/{page}"+location.hash);</script>
<noscript><meta http-equiv="refresh" content="0;url=en/{page}"></noscript>
<style>body{{background:#080714;color:#eef0ff;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0}}a{{color:#f5c04a}}</style>
</head><body><p><a href="en/{page}">English</a> · <a href="de/{page}">Deutsch</a></p></body></html>
"""


def main():
    en = json.loads((SRC / "i18n" / "en.json").read_text("utf-8"))
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(ROOT / "static", DIST)
    (DIST / "css").mkdir(); (DIST / "js").mkdir()
    # fonts.css is merged into site.css (one render-blocking request less)
    fonts = (ROOT / "static" / "fonts" / "fonts.css").read_text("utf-8")
    fonts = re.sub(r"url\(([^)/]+)\)", r"url(../fonts/\1)", fonts)
    (DIST / "css" / "site.css").write_text(minify_css(fonts + "\n" + (SRC / "site.css").read_text("utf-8")), "utf-8")
    shutil.copy(SRC / "app.js", DIST / "js" / "app.js")
    shutil.copy(SRC / "data.js", DIST / "js" / "data.js")
    ver = {"v_css": vhash(DIST / "css" / "site.css"), "v_app": vhash(DIST / "js" / "app.js"), "v_data": vhash(DIST / "js" / "data.js")}

    partials = {p.stem: p.read_text("utf-8") for p in (SRC / "partials").glob("*.html")}
    partials["sprite"] = (SRC / "sprite.svg").read_text("utf-8")

    for lang in LANGS:
        missing = []
        t = en if lang == LANGS[0] else merge(en, json.loads((SRC / "i18n" / f"{lang}.json").read_text("utf-8")), lang, missing)
        for m in missing:
            print(f"[{lang}] missing translation, using English: {m}")
        # text values: plain keys are trusted authored HTML snippets (may contain <b>, <code>, <a>)
        vals = {k: v for k, v in flat(t) if isinstance(v, str)}
        vals.update(lang=lang, js_strings=json.dumps(t["js"], ensure_ascii=False).replace("</", "<\\/"),
                    faq_html=faq(t["faq"]["items"]), jsonld=jsonld(t, lang),
                    privacy_body=(SRC / "i18n" / f"privacy.{lang}.html").read_text("utf-8"), r="../", **ver)
        # attribute-safe meta values
        for k in [k for k in vals if k.startswith("meta.") or k == "priv.desc"]:
            vals[k] = esc(vals[k])
        out = DIST / lang
        out.mkdir()
        for tpl, page in PAGES.items():
            v = dict(vals, pagefile=page, home="" if tpl == "index.html" else "./", priv="privacy.html")
            for l in LANGS:
                v[f"alt_{l}"] = f"../{l}/{page}"
                v[f"cur_{l}"] = ' aria-current="true"' if l == lang else ""
            html = render((SRC / tpl).read_text("utf-8"), v, partials)
            left = re.findall(r"\{\{[^}]*\}\}", html)
            if left:
                sys.exit(f"unresolved in {lang}/{tpl}: {left[:5]}")
            (out / tpl).write_text(html, "utf-8")

        # 404 page: absolute paths, so it works at any URL the server answers with it
        v = dict(vals, r="/", pagefile="404.html", home=f"/{lang}/", priv=f"/{lang}/privacy.html",
                 alt_en="/en/", alt_de="/de/")
        for l in LANGS:
            v[f"cur_{l}"] = ' aria-current="true"' if l == lang else ""
        html = render((SRC / "404.html").read_text("utf-8"), v, partials)
        if re.findall(r"\{\{[^}]*\}\}", html):
            sys.exit(f"unresolved in {lang}/404.html")
        (out / "404.html").write_text(html, "utf-8")

    # old sub-page URLs (before the one-page rebuild) that search engines still have: forward to the section
    for lang, path, target in OLD_URLS:
        d = DIST / lang / path
        d.mkdir(parents=True, exist_ok=True)
        url = target if target.startswith("http") else f"https://ryzesmp.org/{lang}/{target}"
        canon = target.split("#")[0] if not target.startswith("http") else ""
        (d / "index.html").write_text(
            f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><title>RyzeSMP</title>'
            f'<link rel="canonical" href="https://ryzesmp.org/{lang}/{canon}">'
            f'<meta http-equiv="refresh" content="0;url={url}">'
            f'<script>location.replace("{url}")</script></head>'
            f'<body><a href="{url}">RyzeSMP</a></body></html>\n', "utf-8")

    (DIST / "index.html").write_text(redirect(""), "utf-8")
    (DIST / "datenschutz.html").write_text(redirect("privacy.html"), "utf-8")
    shutil.copy(DIST / "en" / "404.html", DIST / "404.html")
    # Apache: unknown paths get the 404 page in the right language (other servers: see README)
    (DIST / ".htaccess").write_text(HTACCESS, "utf-8")
    (DIST / "de" / ".htaccess").write_text("ErrorDocument 404 /de/404.html\n", "utf-8")
    # search engines
    (DIST / "robots.txt").write_text("User-agent: *\nAllow: /\nDisallow: /x/\n\nSitemap: https://ryzesmp.org/sitemap.xml\n", "utf-8")
    urls = []
    for page in ["", "privacy.html"][:1]:      # the privacy page is noindex
        alts = "".join(f'<xhtml:link rel="alternate" hreflang="{l}" href="https://ryzesmp.org/{l}/{page}"/>' for l in LANGS)
        alts += f'<xhtml:link rel="alternate" hreflang="x-default" href="https://ryzesmp.org/en/{page}"/>'
        urls += [f"<url><loc>https://ryzesmp.org/{l}/{page}</loc>{alts}</url>" for l in LANGS]
    (DIST / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + "\n".join(urls) + "\n</urlset>\n", "utf-8")
    print("built", sorted(str(p.relative_to(DIST)) for p in DIST.rglob("*.html")))


if __name__ == "__main__":
    main()
