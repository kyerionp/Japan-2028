#!/usr/bin/env python3
"""Build the guide into one self-contained file.

Sources live in guide/src/. Output goes to guide/dist/ (not committed):
  index.html             the whole guide in one file (fonts, data, code inline)
  sw.js                  offline cache for the home-screen app
  manifest.webmanifest   home-screen name and icon
  icon-180.png, icon-512.png  copied from src/

Run:  python3 guide/build.py
"""
import hashlib, json, pathlib, shutil

SRC = pathlib.Path(__file__).parent / "src"
DIST = pathlib.Path(__file__).parent / "dist"

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#F6EEDD">
<title>Japan 2028 — Family Guidebook</title>
<meta name="claude:search" content="A phone-first family trip guidebook for an April trip to Tokyo, Osaka and Nara, styled with a daruma mascot. Day-by-day plans with swap ideas, a temple and station stamp tracker, a Near me list of fun spots sorted by distance with plain-English notes on what is inside, and a help page.">
"""

PWA_HEAD = """<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Japan 2028">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
"""


def read(name):
    return (SRC / name).read_text(encoding="utf-8")


def build_html():
    data = json.loads(read("data.json"))
    meta = data.get("meta", {})
    parts = [
        HEAD,
        PWA_HEAD,
        "<style>\n",
        read("fonts.css"),
        read("style.css"),
        "</style>\n</head>\n",
        read("body.html"),
        "<script>window.__DATA__=" + json.dumps(data, ensure_ascii=False) + ";</script>\n",
        "<script>" + read("app.js") + "</script>\n",
        "</body>\n</html>\n",
    ]
    return "".join(parts), meta


def main():
    html, meta = build_html()
    DIST.mkdir(exist_ok=True)
    (DIST / "index.html").write_text(html, encoding="utf-8")
    version = meta.get("version", "dev") + "-" + hashlib.sha256(html.encode()).hexdigest()[:10]
    sw = read("sw.js").replace("__VERSION__", version)
    (DIST / "sw.js").write_text(sw, encoding="utf-8")
    shutil.copy(SRC / "manifest.webmanifest", DIST / "manifest.webmanifest")
    for icon in ("icon-180.png", "icon-512.png"):
        if (SRC / icon).exists():
            shutil.copy(SRC / icon, DIST / icon)
    print(f"built {DIST/'index.html'} ({len(html)//1024} KB), cache {version}")


if __name__ == "__main__":
    main()
