#!/usr/bin/env python3
"""Generate 1200x630 share images at /og/<route>.png and inject og meta tags."""
from __future__ import annotations

import json
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OG_W, OG_H = 1200, 630
NAVY = (15, 24, 56)
GOLD = (255, 204, 77)
INK = (244, 246, 252)
MUTED = (180, 190, 214)
RED = (220, 80, 80)
BLUE = (80, 130, 230)


def _font(size: int) -> ImageFont.ImageFont:
    for candidate in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
    ):
        if Path(candidate).is_file():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def route_slug(route: str) -> str:
    route = route.strip("/")
    if not route:
        return "home"
    return route.replace("/", "-")


def og_filename(route: str) -> str:
    return f"{route_slug(route)}.png"


def draw_card(title: str, subtitle: str, footer: str, accent=GOLD) -> Image.Image:
    img = Image.new("RGB", (OG_W, OG_H), NAVY)
    draw = ImageDraw.Draw(img)
    draw.rectangle((0, 0, 16, OG_H), fill=accent)
    draw.rectangle((0, OG_H - 12, OG_W, OG_H), fill=accent)
    draw.text((64, 72), "Garrett Swain  ·  2028 Election Model", font=_font(28), fill=GOLD)
    # Wrap title
    words = title.split()
    lines, cur = [], ""
    for word in words:
        trial = (cur + " " + word).strip()
        if len(trial) > 28 and cur:
            lines.append(cur)
            cur = word
        else:
            cur = trial
    if cur:
        lines.append(cur)
    y = 160
    for line in lines[:3]:
        draw.text((64, y), line, font=_font(56), fill=INK)
        y += 70
    draw.text((64, y + 12), subtitle, font=_font(28), fill=MUTED)
    draw.text((64, OG_H - 80), footer, font=_font(22), fill=MUTED)
    return img


def collect_pages(site: Path) -> list[dict]:
    pages = []
    for html in sorted(site.rglob("*.html")):
        rel = html.relative_to(site).as_posix()
        if rel == "404.html":
            continue
        text = html.read_text(encoding="utf-8", errors="replace")
        title_m = re.search(r"<title>(.*?)</title>", text, re.I | re.S)
        title = re.sub(r"\s+", " ", title_m.group(1)).strip() if title_m else rel
        if rel == "index.html":
            route = ""
        elif rel.endswith("/index.html"):
            route = rel[: -len("/index.html")]
        else:
            route = rel[: -len(".html")] if rel.endswith(".html") else rel
        pages.append({"path": html, "rel": rel, "route": route, "title": title})
    return pages


def generate(site: Path, base_url: str, model_version: str, asof: str) -> list[str]:
    og_dir = site / "og"
    og_dir.mkdir(parents=True, exist_ok=True)
    written = []
    pages = collect_pages(site)
    # Always include a home card.
    home = draw_card(
        "2028 Election Model",
        f"Model {model_version} · as of {asof}",
        "Forecast from published model numbers only",
    )
    home_path = og_dir / "home.png"
    home.save(home_path, "PNG")
    written.append("og/home.png")

    for page in pages:
        slug = og_filename(page["route"])
        dest = og_dir / slug
        if dest.exists() and slug == "home.png":
            inject_meta(page["path"], page["route"], page["title"], base_url, slug)
            continue
        accent = GOLD
        title = page["title"].replace(" · 2028 Election Model", "")
        card = draw_card(title, f"Model {model_version} · as of {asof}", "Published forecast")
        card.save(dest, "PNG")
        written.append(f"og/{slug}")
        inject_meta(page["path"], page["route"], page["title"], base_url, slug)
    return written


def inject_meta(html_path: Path, route: str, title: str, base_url: str, slug: str) -> None:
    text = html_path.read_text(encoding="utf-8")
    url = base_url.rstrip("/") + ("/" if not route else f"/{route}/")
    image = base_url.rstrip("/") + f"/og/{slug}"
    block = (
        f'<meta property="og:type" content="website">\n'
        f'<meta property="og:title" content="{_esc(title)}">\n'
        f'<meta property="og:url" content="{_esc(url)}">\n'
        f'<meta property="og:image" content="{_esc(image)}">\n'
        f'<meta property="og:image:width" content="1200">\n'
        f'<meta property="og:image:height" content="630">\n'
        f'<meta name="twitter:card" content="summary_large_image">\n'
        f'<meta name="twitter:image" content="{_esc(image)}">\n'
    )
    if "<!-- share-tags -->" in text:
        text = text.replace("<!-- share-tags -->", block.strip(), 1)
    elif 'property="og:image"' in text:
        text = re.sub(
            r'<meta property="og:type".*?<meta name="twitter:image"[^>]*>\n?',
            block,
            text,
            count=1,
            flags=re.S,
        )
        if 'property="og:image"' not in text:
            text = text.replace("</head>", block + "</head>", 1)
    else:
        text = text.replace("</head>", block + "</head>", 1)
    html_path.write_text(text, encoding="utf-8")


def _esc(value: str) -> str:
    return (
        value.replace("&", "&amp;")
        .replace('"', "&quot;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def verify_sizes(site: Path) -> list[str]:
    bad = []
    og_dir = site / "og"
    if not og_dir.is_dir():
        return ["og/ directory missing"]
    for path in sorted(og_dir.glob("*.png")):
        with Image.open(path) as img:
            if img.size != (OG_W, OG_H):
                bad.append(f"{path.name}: {img.size} != (1200, 630)")
    return bad
