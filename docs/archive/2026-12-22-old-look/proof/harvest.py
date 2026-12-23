"""harvest.py <tool.py> <tag> args...: runs a tool of tools/ and, at each screenshot, saves the page's HTML and size too."""
import sys, os, json, runpy, hashlib
from playwright.sync_api import Page
OUT = os.environ["DOM_OUT"]; tag = sys.argv[2]; seen = set(); n = 0
orig = Page.screenshot
def shot(self, *a, **k):
    global n
    html = self.content(); vp = self.viewport_size
    key = hashlib.md5((html + str(vp)).encode()).hexdigest()
    if key not in seen:
        seen.add(key); n += 1
        name = os.path.basename(str(k.get("path") or f"s{n}")).replace(".png", "")
        json.dump({"w": vp["width"], "h": vp["height"], "html": html}, open(f"{OUT}/{tag}-{n:04d}-{name}.json", "w"))
    return orig(self, *a, **k)
Page.screenshot = shot
tool = sys.argv[1]; sys.argv = [tool] + sys.argv[3:]; sys.path.insert(0, os.path.dirname(os.path.abspath(tool)))
runpy.run_path(tool, run_name="__main__")
