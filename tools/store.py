#!/usr/bin/env python3
"""STORE: makes the pictures of the Google Play listing, from the built app and the one drawing of the icon.

Writes into fastlane/metadata/android/en-US/images/:
  featureGraphic.png             1024 x 500: the letters of tools/icon.svg, large, and one green circle
  phoneScreenshots/*.png         1080 x 1920   sevenInchScreenshots/*.png  1350 x 2400   tenInchScreenshots/*.png  1620 x 2880
and media.lock, the sha256 of every picture. Each screenshot is a frame (SHOT_FRAME, for a width of 1080; a wider one is
the same in proportion) round a picture of the app that is taken in exactly the size of its place: nothing is cut or
stretched, and the app is not changed for it. The songs are the fixed songs of the vibes, playing.
The captions stand word for word in full_description.txt (tools/test_store.py).

Run: npm run store    (builds the app, makes the icons, then these; needs Playwright, Chromium and Pillow)
"""
import base64
import glob
import hashlib
import io
import os
import subprocess
import sys
import time
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import make_icon  # noqa: E402

IMAGES = os.path.join(ROOT, "fastlane", "metadata", "android", "en-US", "images")
FONT = os.path.join(ROOT, "src", "assets", "dm-sans-latin-wght.woff2")
LOCK = os.path.join(ROOT, "media.lock")
LOCKED = ("fastlane/metadata/android/en-US/images/**/*.png", "android/app/src/main/res/mipmap-*/*.png")
PORT = 4599
E = "window.__groovebox"
GROUND, GREEN = "#1c1d1f", "#7BD389"

# The frame, the same in all apps of the family, for a picture 1080 px wide.
FRAME_W, MARGIN, CAPTION_PX, CAPTION_Y, DOT, SCREEN_Y, CORNER = 1080, 80, 76, 160, (625.2, 240, 34), 320, 24
# folder: (picture, the app's viewport, pixels per CSS px)
KINDS = {
    "phoneScreenshots": ((1080, 1920), (460, 760), 2),
    "sevenInchScreenshots": ((1350, 2400), (690, 1140), 5 / 3),
    "tenInchScreenshots": ((1620, 2880), (920, 1520), 1.5),
}
# file: caption, as it stands in full_description.txt but for the first capital
CAPTIONS = {
    "phoneScreenshots/01-drop.png": "Hit DROP",
    "phoneScreenshots/02-vibes.png": "Pick a vibe",
    "phoneScreenshots/03-chords.png": "Chords picked by mood",
    "phoneScreenshots/04-knobs.png": "Turn the knobs",
    "phoneScreenshots/05-punch.png": "Punch pads",
    **{f"{size}InchScreenshots/{name}": caption for size in ("seven", "ten") for name, caption in (
        ("01-layers.png", "Every layer and control"), ("02-controls.png", "Big controls"))},
}


def feature_html() -> str:
    letters = make_icon.ET.parse(make_icon.SOURCE).getroot()[1].get("d")
    return (f'<body style="margin:0;background:{GROUND}"><svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" '
            f'style="display:block"><g transform="translate(72 285) scale(6.3889) translate(-10 -58)"><path fill="#fff" '
            f'd="{letters}"/></g><circle cx="593.2" cy="400" r="34" fill="{GREEN}"/></svg>')


def frame_html(caption: str, shot: bytes, size: tuple) -> str:
    w, h = size
    k = w / FRAME_W
    font, img = (base64.b64encode(b).decode() for b in (Path(FONT).read_bytes(), shot))
    x, y, r = (v * k for v in DOT)
    return (f'<style>@font-face{{font-family:D;src:url(data:font/woff2;base64,{font}) format("woff2");font-weight:100 1000}}'
            f'body{{margin:0;background:{GROUND}}}svg{{position:absolute;left:0;top:0}}img{{position:absolute;left:{MARGIN * k}px;'
            f'top:{SCREEN_Y * k}px;width:{w - 2 * MARGIN * k}px;height:{h - (SCREEN_Y + MARGIN) * k}px;border-radius:{CORNER * k}px}}</style>'
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}"><text id="caption" x="{MARGIN * k}" y="{CAPTION_Y * k}" '
            f'font-family="D" font-weight="800" font-size="{CAPTION_PX * k}" fill="#fff">{caption}</text>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="{GREEN}"/></svg><img src="data:image/png;base64,{img}">')


def save(png: bytes, rel: str, size: tuple) -> None:
    from PIL import Image
    im = Image.open(io.BytesIO(png)).convert("RGB")
    if im.size != size:
        raise SystemExit(f"store: {rel} is {im.size}, not {size}")
    path = os.path.join(IMAGES, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, optimize=True)
    print("store:", rel)


class Studio:
    def __init__(self, browser):
        self.b = browser

    def picture(self, html: str, size: tuple) -> bytes:
        page = self.b.new_page(viewport={"width": size[0], "height": size[1]})
        page.set_content(html)
        page.evaluate("async () => { await document.fonts.load('800 20px D'); await Promise.all([...document.images].map(i => i.decode())); }")
        right = page.evaluate("() => { const c = document.querySelector('#caption'); return c ? c.getBoundingClientRect().right : 0; }")
        if right > size[0] - MARGIN * size[0] / FRAME_W:
            raise SystemExit("store: a caption is wider than its line")
        png = page.screenshot()
        page.close()
        return png

    def wait(self, expr: str, seconds: float) -> None:
        self.page.wait_for_function(expr, timeout=seconds * 1000)

    def open(self, kind: str, vibe: str) -> None:
        """The app with one vibe, playing its section B: what a person has a few seconds after the start."""
        from shots import bag_seed, close_picker
        self.kind = kind
        _size, (w, h), scale = KINDS[kind]
        self.page = self.b.new_context(viewport={"width": w, "height": h}, device_scale_factor=scale, has_touch=True).new_page()
        self.page.on("pageerror", lambda e: sys.exit(f"store: the app says {e}"))
        self.page.add_init_script(bag_seed(vibe))
        self.page.goto(f"http://localhost:{PORT}/index.html")
        close_picker(self.page)
        self.wait(f"!!{E}", 10)
        self.page.click('[data-appmode="simple"]')
        self.page.click("#play")
        self.wait(f"{E}.playing", 10)
        self.page.click('[data-strip="1"]')
        time.sleep(4)

    def tab(self, name: str) -> None:
        self.page.click(f'[data-tab="{name}"]')

    def shot(self, name: str) -> None:
        time.sleep(0.5)
        self.wait(f"{E}.position().step === 6", 8)  # early in the bar, so the playhead stands on the notes
        rel = f"{self.kind}/{name}"
        size = KINDS[self.kind][0]
        save(self.picture(frame_html(CAPTIONS[rel], self.page.screenshot(), size), size), rel, size)

    def close(self) -> None:
        self.page.context.close()


def phone(s: Studio) -> None:
    s.open("phoneScreenshots", "deepHouse")
    s.page.click("#vibe-open")
    s.page.wait_for_selector(".vpick")
    s.shot("02-vibes.png")
    s.page.keyboard.press("Escape")
    s.tab("chords")
    s.shot("03-chords.png")
    s.tab("layer1")
    s.shot("04-knobs.png")
    s.tab("mix")
    s.page.click('[data-page="mix:punch"]')
    pad = s.page.locator(".punchpad").nth(1).bounding_box()
    s.page.mouse.move(pad["x"] + 30, pad["y"] + 30)
    s.page.mouse.down()
    time.sleep(1)
    s.shot("05-punch.png")
    s.page.mouse.up()
    s.tab("play")
    s.page.click("#drop")
    s.wait(f"{E}.dropShown().phase === 'on'", 40)
    s.shot("01-drop.png")
    s.close()


def tablet(s: Studio, kind: str) -> None:
    s.open(kind, "melodicTechno")
    s.tab("drums")
    s.shot("01-layers.png")
    s.tab("layer1")
    s.shot("02-controls.png")
    s.close()


def lock_text() -> str:
    files = sorted(os.path.relpath(p, ROOT).replace(os.sep, "/") for g in LOCKED for p in glob.glob(os.path.join(ROOT, g), recursive=True))
    return "".join(f"{hashlib.sha256(Path(ROOT, f).read_bytes()).hexdigest()}  {f}\n" for f in files)


def main(dist: str) -> None:
    from playwright.sync_api import sync_playwright
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--directory", dist],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        time.sleep(1)
        if srv.poll() is not None:
            raise SystemExit(f"store: port {PORT} is in use")
        with sync_playwright() as p:
            # as the smoke does; a cloud session keeps its Chromium in /opt/pw-browsers
            exe = next((c for c in ("/usr/bin/google-chrome", "/opt/pw-browsers/chromium") if os.path.exists(c)), None)
            b = p.chromium.launch(executable_path=exe, args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
            s = Studio(b)
            save(s.picture(feature_html(), (1024, 500)), "featureGraphic.png", (1024, 500))
            phone(s)
            tablet(s, "sevenInchScreenshots")
            tablet(s, "tenInchScreenshots")
            b.close()
    finally:
        srv.terminate()
    made = {os.path.join(IMAGES, rel) for rel in CAPTIONS}
    for kind in KINDS:  # these folders hold what this script makes and no more
        for old in set(glob.glob(os.path.join(IMAGES, kind, "*.png"))) - made:
            os.remove(old)
    with open(LOCK, "w") as fh:
        fh.write(lock_text())
    print("store: media.lock")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "dist"))
