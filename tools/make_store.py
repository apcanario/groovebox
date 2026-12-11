#!/usr/bin/env python3
"""S1: writes the Google Play store graphics for grv into store/.

  store/icon-512.png                  512 x 512 app icon, no alpha (tools/make_icon.py store_icon)
  store/feature-graphic-1024x500.png   feature graphic, no alpha
  store/phone/0N-*.png                1080 x 1920 phone screenshots: a caption over a real app screen
  store/tablet/0N-*.png               1920 x 1080 and 1080 x 1920 tablet screenshots

The screens are the app's own shots (portfolio/shots/, docs/archive/look-before-signature/; Chords and Punch from
docs/archive/2026-12-11-portfolio-before-t3a/shots/ since the portfolio folder holds six shots), the look approved
23 Nov 2026. Text in DM Sans from src/assets/. Rendered in headless Chrome through Playwright, like tools/shots.py.
Run: python3 tools/make_store.py   (needs Pillow and Playwright)
"""
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))
OUT = os.path.join(ROOT, "store")
FONT = os.path.join(ROOT, "src", "assets", "dm-sans-latin-wght.woff2")
sys.path.insert(0, HERE)
import make_icon  # noqa: E402

BG, CARD, TEXT, DIM = "#0a0a0c", "#131316", "#f2f2f4", "#8d8d99"

PHONE = [  # (file, source shot, caption, accent)
    ("01-play", "portfolio/shots/play.jpg", "Pick a vibe. It plays.", make_icon.CORAL),
    ("02-vibes", "portfolio/shots/picker.jpg", "Deep techno to drum and bass, one tap away.", make_icon.TEAL),
    ("03-chords", "docs/archive/2026-12-11-portfolio-before-t3a/shots/chords.jpg", "Chords by mood, not music theory.", make_icon.YELLOW),
    ("04-knobs", "portfolio/shots/layer.jpg", "Turn the knobs. Shape the synths.", make_icon.PURPLE),
    ("05-punch", "docs/archive/2026-12-11-portfolio-before-t3a/shots/punch.jpg", "Cut, sweep, stutter. Live.", make_icon.BLUE),
]
TABLET = [  # (file, source shot, caption, accent, width, height)
    ("01-desk", "portfolio/shots/desk.jpg", "On a tablet, it is a desk.", make_icon.CORAL, 1920, 1080),
    ("02-dock", "docs/archive/look-before-signature/12-dock-800x1280.png", "Every layer within reach.",
     make_icon.TEAL, 1080, 1920),
]

HEAD = """<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:'DM Sans';src:url('{font}') format('woff2');font-weight:100 1000}}
html,body{{margin:0;background:{bg};font-family:'DM Sans',sans-serif;color:{text}}}
.f{{width:{w}px;height:{h}px;box-sizing:border-box;overflow:hidden;position:relative}}
</style></head><body>"""


def page(w: int, h: int, body: str) -> str:
    return HEAD.format(font="file://" + FONT, bg=BG, text=TEXT, w=w, h=h) + f'<div class="f">{body}</div></body></html>'


def phone_html(src: str, caption: str, accent: str) -> str:
    body = f"""<div style="position:absolute;left:96px;right:96px;top:120px">
<div style="width:72px;height:10px;background:{accent};margin-bottom:36px"></div>
<div style="font-size:76px;font-weight:800;line-height:1.05;letter-spacing:-2px">{caption}</div></div>
<img src="file://{src}" style="position:absolute;left:50%;transform:translateX(-50%);top:500px;width:600px;
height:1333px;object-fit:cover;object-position:top;border-radius:32px;outline:2px solid #26262d">"""
    return page(1080, 1920, body)


def tablet_html(src: str, caption: str, accent: str, w: int, h: int) -> str:
    if w > h:
        body = f"""<div style="position:absolute;left:96px;top:96px;width:420px">
<div style="width:72px;height:10px;background:{accent};margin-bottom:36px"></div>
<div style="font-size:72px;font-weight:800;line-height:1.05;letter-spacing:-2px">{caption}</div></div>
<img src="file://{src}" style="position:absolute;right:96px;top:50%;transform:translateY(-50%);width:1280px;
height:800px;object-fit:cover;border-radius:28px;outline:2px solid #26262d">"""
    else:
        body = f"""<div style="position:absolute;left:96px;right:96px;top:110px">
<div style="width:72px;height:10px;background:{accent};margin-bottom:36px"></div>
<div style="font-size:76px;font-weight:800;line-height:1.05;letter-spacing:-2px">{caption}</div></div>
<img src="file://{src}" style="position:absolute;left:50%;transform:translateX(-50%);top:420px;width:888px;
height:1421px;object-fit:cover;object-position:top;border-radius:32px;outline:2px solid #26262d">"""
    return page(w, h, body)


def feature_html(icon: str) -> str:
    body = f"""<img src="file://{icon}" style="position:absolute;left:62px;top:50px;width:400px;height:400px">
<div style="position:absolute;left:520px;top:92px">
<div style="font-size:212px;font-weight:800;letter-spacing:-10px;line-height:1">grv</div>
<div style="margin-top:22px;font-size:34px;font-weight:500;color:{DIM};width:440px;line-height:1.25">
A phone groovebox for jamming synths.</div></div>"""
    return page(1024, 500, body)


def render(browser, html: str, w: int, h: int, out: str) -> None:
    from PIL import Image
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as fh:
        fh.write(html)
        path = fh.name
    try:
        pg = browser.new_page(viewport={"width": w, "height": h})
        pg.goto("file://" + path)
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(200)
        pg.screenshot(path=out, clip={"x": 0, "y": 0, "width": w, "height": h})
        pg.close()
    finally:
        os.unlink(path)
    Image.open(out).convert("RGB").save(out, optimize=True)  # Play wants no alpha
    print("store:", os.path.relpath(out, ROOT))


def main() -> None:
    from playwright.sync_api import sync_playwright
    os.makedirs(os.path.join(OUT, "phone"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "tablet"), exist_ok=True)
    icon = os.path.join(OUT, "icon-512.png")
    make_icon.store_icon(512).save(icon, optimize=True)
    print("store:", os.path.relpath(icon, ROOT))
    with sync_playwright() as p:
        chrome = "/usr/bin/google-chrome"
        kwargs = {"executable_path": chrome} if os.path.exists(chrome) else {}
        browser = p.chromium.launch(args=["--no-sandbox", "--allow-file-access-from-files"], **kwargs)
        render(browser, feature_html(icon), 1024, 500, os.path.join(OUT, "feature-graphic-1024x500.png"))
        for name, src, cap, accent in PHONE:
            render(browser, phone_html(os.path.join(ROOT, src), cap, accent), 1080, 1920,
                   os.path.join(OUT, "phone", f"{name}.png"))
        for name, src, cap, accent, w, h in TABLET:
            render(browser, tablet_html(os.path.join(ROOT, src), cap, accent, w, h), w, h,
                   os.path.join(OUT, "tablet", f"{name}.png"))
        browser.close()


if __name__ == "__main__":
    main()
