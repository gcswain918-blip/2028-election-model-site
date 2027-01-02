#!/usr/bin/env python3
"""sitemap.xml, robots.txt, 404 page, and .nojekyll for GitHub Pages."""
from __future__ import annotations

import re
from pathlib import Path
from xml.sax.saxutils import escape

HERE = Path(__file__).resolve().parent


def write_robots(site: Path, base_url: str, staging: bool = False) -> None:
    sitemap = base_url.rstrip("/") + "/sitemap.xml"
    if staging:
        (site / "robots.txt").write_text(
            "User-agent: *\nDisallow: /\nSitemap: " + sitemap + "\n",
            encoding="utf-8",
        )
        return
    (site / "robots.txt").write_text(
        "User-agent: *\nAllow: /\nSitemap: " + sitemap + "\n",
        encoding="utf-8",
    )


def write_sitemap(site: Path, base_url: str) -> list[str]:
    urls = []
    for html in sorted(site.rglob("*.html")):
        rel = html.relative_to(site).as_posix()
        if rel == "404.html":
            continue
        if rel == "index.html":
            loc = base_url.rstrip("/") + "/"
        elif rel.endswith("/index.html"):
            loc = base_url.rstrip("/") + "/" + rel[: -len("index.html")]
        else:
            loc = base_url.rstrip("/") + "/" + rel
        urls.append(loc)
    body = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for loc in urls:
        body.append(f"  <url><loc>{escape(loc)}</loc></url>")
    body.append("</urlset>\n")
    (site / "sitemap.xml").write_text("\n".join(body), encoding="utf-8")
    return urls


def mark_staging_noindex(site: Path) -> list[str]:
    """Every staging HTML page must carry a robots noindex tag."""
    tag = '<meta name="robots" content="noindex,nofollow">'
    changed = []
    for path in sorted(site.rglob("*.html")):
        text = path.read_text(encoding="utf-8")
        if "noindex" in text:
            continue
        if "<head>" in text:
            text = text.replace("<head>", "<head>" + tag, 1)
        elif "<head " in text:
            text = text.replace("<head ", tag + "<head ", 1)
        else:
            text = tag + text
        path.write_text(text, encoding="utf-8")
        changed.append(path.relative_to(site).as_posix())
    return changed


def write_favicon(site: Path) -> None:
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<rect width="32" height="32" rx="6" fill="#141414"/>
<rect y="29" width="32" height="3" fill="#b0892e"/>
<text x="16" y="21" text-anchor="middle" font-family="Georgia,serif" font-size="13" font-weight="700" fill="#f7f3ea">28</text>
</svg>
"""
    (site / "favicon.svg").write_text(svg, encoding="utf-8")
    # The carried-over Election Night page has no icon link, so browsers
    # otherwise request /favicon.ico at the host root.
    night_page = site / "night" / "index.html"
    if night_page.is_file():
        text = night_page.read_text(encoding="utf-8")
        head = re.search(r"<head(?:\s[^>]*)?>", text, flags=re.I)
        if head and 'data-night-icon' not in text:
            links = (
                '<link data-night-icon rel="icon" href="../favicon.svg" type="image/svg+xml">'
                '<link data-night-icon rel="icon" href="../favicon.ico" sizes="32x32">'
            )
            text = text[:head.end()] + links + text[head.end():]
            night_page.write_text(text, encoding="utf-8")
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        return
    img = Image.new("RGB", (32, 32), (20, 20, 20))
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 29, 32, 32), fill=(176, 137, 46))
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 14)
    except OSError:
        font = ImageFont.load_default()
    draw.text((7, 7), "28", fill=(247, 243, 234), font=font)
    img.save(site / "favicon.ico", format="ICO", sizes=[(32, 32)])
    # Some browsers request favicon.ico relative to the Election Night page.
    night = site / "night"
    if (night / "index.html").is_file():
        (night / "favicon.ico").write_bytes((site / "favicon.ico").read_bytes())


def write_404(site: Path, base_path: str, staging: bool = False) -> None:
    prefix = base_path.rstrip("/") or ""
    robots = '<meta name="robots" content="noindex,nofollow">\n' if staging else ""
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
{robots}<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page not found · 2028 Election Model</title>
<link rel="icon" href="{prefix}/favicon.svg" type="image/svg+xml">
<link rel="icon" href="{prefix}/favicon.ico" sizes="32x32">
<link rel="stylesheet" href="{prefix}/assets/site.css">
<script src="{prefix}/assets/redirects.js" defer></script>
<style>
body{{font-family:"Public Sans",system-ui,sans-serif;background:#0f1838;color:#f4f6fc;margin:0;display:grid;place-items:center;min-height:100vh}}
main{{max-width:32rem;padding:2rem;text-align:center}}
a{{color:#ffcc4d}}
</style>
</head>
<body>
<main>
<h1>Page not found</h1>
<p>That address isn't part of the 2028 Election Model site.</p>
<p><a href="{prefix}/">Go to the forecast</a></p>
</main>
</body>
</html>
"""
    (site / "404.html").write_text(html, encoding="utf-8")


def write_nojekyll(site: Path) -> None:
    (site / ".nojekyll").write_text("", encoding="utf-8")
