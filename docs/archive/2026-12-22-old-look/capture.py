"""The screens for portfolio/shots and store/shots, from a build: capture.py <dist> <out>. As docs/archive/2026-12-11-t3a-capture.py, plus chords, punch and dock."""
import subprocess, sys, time
from playwright.sync_api import sync_playwright
from PIL import Image
root, out = sys.argv[1], sys.argv[2]
E = "window.__groovebox"
def seed(first):
    return "try { localStorage.setItem('groovebox.fixedSong', '1'); if (!localStorage.getItem('groovebox.vibeBag')) localStorage.setItem('groovebox.vibeBag', JSON.stringify({ seed: 1, bag: ['%s'], last: null })); } catch (e) {}" % first
def wait(page, expr, t):
    end = time.time() + t
    while time.time() < end:
        if page.evaluate(expr): return True
        time.sleep(0.05)
    print("WAIT FAILED", expr); return False
def settle(page):
    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"); time.sleep(0.4)
def snap(page, name):
    # early in the bar, so the playhead stands on the notes
    wait(page, f"{E}.position().step === 6", 4); page.screenshot(path=f"{out}/{name}.png")
    Image.open(f"{out}/{name}.png").convert("RGB").save(f"{out}/{name}.jpg", quality=90, optimize=True)
def app(b, vibe, w, h, scale):
    page = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=scale).new_page()
    page.on("pageerror", lambda e: print("PAGE ERROR", e)); page.add_init_script(seed(vibe))
    page.goto("http://localhost:4599/index.html"); page.wait_for_selector(".shell"); wait(page, f"!!{E}", 8)
    print(vibe, page.evaluate(f"{E}.getSong().style")); return page
def play(page):
    page.click("#play"); wait(page, f"{E}.playing", 5); page.click('[data-strip="1"]'); time.sleep(5); settle(page)
srv = subprocess.Popen([sys.executable, "-m", "http.server", "4599", "--directory", root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome" if __import__("os").path.exists("/usr/bin/google-chrome") else "/opt/pw-browsers/chromium", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        page = app(b, "deepHouse", 405, 900, 720 / 405)
        page.click('[data-appmode="simple"]'); page.click('[data-tab="play"]'); play(page); snap(page, "play")
        page.click("#vibe-open"); page.wait_for_selector(".vpick"); settle(page); snap(page, "picker"); page.keyboard.press("Escape"); settle(page)
        page.click('[data-tab="chords"]'); settle(page); snap(page, "chords")
        page.click('[data-tab="layer1"]'); settle(page); snap(page, "layer")
        page.click('[data-tab="mix"]'); page.click('[data-page="mix:punch"]'); settle(page)
        pad = page.locator('.punchpad').nth(1).bounding_box(); page.mouse.move(pad["x"] + 30, pad["y"] + 30); page.mouse.down(); time.sleep(1.2); snap(page, "punch"); page.mouse.up()
        page.click('[data-appmode="advanced"]'); page.click('[data-tab="layer1"]'); settle(page); page.click('[data-page="layer1:notes"]'); settle(page); snap(page, "layer-advanced")
        page.click('[data-appmode="simple"]'); page.click('[data-tab="play"]'); settle(page)
        page.click("#drop"); wait(page, f"{E}.dropShown().phase === 'build'", 20); time.sleep(1.2); snap(page, "drop"); page.context.close()
        page = app(b, "melodicTechno", 1280, 800, 1); page.click('[data-appmode="advanced"]'); play(page); snap(page, "desk"); page.context.close()
        page = app(b, "melodicTechno", 800, 1280, 1); page.click('[data-appmode="simple"]'); play(page); snap(page, "dock"); b.close()
finally:
    srv.terminate()
