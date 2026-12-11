import os, subprocess, sys, time
from playwright.sync_api import sync_playwright
root, out = sys.argv[1], sys.argv[2]
E = "window.__groovebox"
FIXED = "try { localStorage.setItem('groovebox.fixedSong', '1'); } catch (e) {}"
def seed(first):
    return (FIXED + "\ntry { if (!localStorage.getItem('groovebox.vibeBag')) localStorage.setItem('groovebox.vibeBag', JSON.stringify({ seed: 1, bag: ['%s'], last: null })); } catch (e) {}" % first)
def settle(page):
    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
    time.sleep(0.4)
def wait(page, expr, t):
    end = time.time() + t
    while time.time() < end:
        if page.evaluate(expr): return True
        time.sleep(0.1)
    return False
def open_app(browser, vibe, w, h, scale):
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=scale)
    page = ctx.new_page()
    page.add_init_script(seed(vibe))
    page.goto("http://localhost:4199/index.html")
    wait(page, "!!window.__groovebox", 8)
    page.wait_for_selector(".shell", timeout=8000)
    print(vibe, page.evaluate(f"{E}.getSong().style"))
    return page
srv = subprocess.Popen([sys.executable, "-m", "http.server", "4199", "--directory", root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        page = open_app(b, "deepHouse", 360, 800, 2)
        page.click('[data-appmode="simple"]'); page.click('[data-tab="play"]')
        page.click("#play"); wait(page, f"{E}.playing", 5)
        page.click('[data-strip="1"]'); time.sleep(5)
        settle(page); page.screenshot(path=f"{out}/play.png")
        page.click("#vibe-open"); wait(page, "!!document.querySelector('.vpick')", 3); settle(page)
        page.screenshot(path=f"{out}/picker.png"); page.keyboard.press("Escape"); settle(page)
        page.click('[data-tab="layer1"]'); settle(page); page.screenshot(path=f"{out}/layer.png")
        page.click('[data-appmode="advanced"]'); settle(page)
        if page.locator('[data-page="layer1:notes"]').count(): page.click('[data-page="layer1:notes"]')
        settle(page); page.screenshot(path=f"{out}/layer-advanced.png")
        page.click('[data-appmode="simple"]'); page.click('[data-tab="play"]'); settle(page)
        page.click("#drop"); print("drop build", wait(page, f"{E}.dropShown().phase === 'build'", 20))
        time.sleep(1.2); settle(page); page.screenshot(path=f"{out}/drop.png")
        page.context.close()
        page = open_app(b, "melodicTechno", 1280, 800, 1)
        page.click('[data-appmode="advanced"]')
        page.click("#play"); wait(page, f"{E}.playing", 5)
        page.click('[data-strip="1"]'); time.sleep(5); settle(page)
        page.screenshot(path=f"{out}/desk.png")
        b.close()
finally:
    srv.terminate()
