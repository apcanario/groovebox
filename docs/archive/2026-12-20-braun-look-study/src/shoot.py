import asyncio, pathlib, sys
from playwright.async_api import async_playwright

HERE = pathlib.Path(__file__).parent
NAMES = {"v6-play": "groovebox-v6-phone-1-simple-play", "v6-layer": "groovebox-v6-phone-2-advanced-layer"}


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 412, "height": 915}, device_scale_factor=2)
        for src, dst in NAMES.items():
            await pg.goto(f"file://{HERE}/{src}.html")
            await pg.evaluate("document.fonts.ready")
            # report any element whose text overflows or wraps
            bad = await pg.evaluate("""() => [...document.querySelectorAll('body *')].filter(e =>
                e.children.length === 0 && e.textContent.trim() && (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline'))
                .map(e => e.className + ':' + e.textContent)""")
            over = await pg.evaluate("document.body.scrollHeight")
            print(src, "overflow:", bad, "bodyH:", over)
            await pg.screenshot(path=str(HERE / "out" / f"{dst}.jpg"), type="jpeg", quality=92)
        await b.close()

(HERE / "out").mkdir(exist_ok=True)
asyncio.run(main())
