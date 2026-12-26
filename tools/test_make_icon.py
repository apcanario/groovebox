#!/usr/bin/env python3
"""Unit tests for tools/make_icon.py (S1). Run: python3 tools/test_make_icon.py"""
import math
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_icon as mi  # noqa: E402


class Layout(unittest.TestCase):
    def test_art_inside_the_safe_circle(self):
        size = 432.0
        g = mi.layout(size)
        c, r = size / 2, mi.SAFE_DP / 2 * size / mi.ADAPTIVE_DP
        shapes = [n for _c, n, _lit in g["notes"]] + [g["playhead"]]
        for x0, y0, x1, y1 in shapes:
            for x, y in ((x0, y0), (x1, y0), (x0, y1), (x1, y1)):
                self.assertLessEqual(math.hypot(x - c, y - c), r + 1e-6)

    def test_notes_inside_the_art_square(self):
        g = mi.layout(108.0)
        ax0, ay0, ax1, ay1 = g["art"]
        for colour, (x0, y0, x1, y1), _lit in g["notes"]:
            self.assertTrue(ax0 - 1e-9 <= x0 < x1 <= ax1 + 1e-9 and ay0 - 1e-9 <= y0 < y1 <= ay1 + 1e-9, colour)

    def test_lit_behind_the_playhead_dim_ahead(self):
        g = mi.layout(432.0)
        px = (g["playhead"][0] + g["playhead"][2]) / 2
        lit = [n for n in g["notes"] if n[2]]
        ahead = [n for n in g["notes"] if not n[2]]
        self.assertTrue(lit and ahead)
        for _c, (x0, _a, x1, _b), _l in lit:
            self.assertLessEqual(x1, px + 1e-9)
        for _c, (x0, _a, x1, _b), _l in ahead:
            self.assertGreaterEqual(x0, px - 1e-9)

    def test_every_layer_colour_and_the_look(self):
        self.assertEqual({c for c, *_ in mi.NOTES}, {mi.CORAL, mi.TEAL, mi.BLUE, mi.PURPLE, mi.YELLOW})
        self.assertEqual(mi.BG, "#0a0a0c")
        self.assertEqual(mi.CORAL, "#ff6b6b")

    def test_lead_on_top_pad_at_the_bottom(self):
        top = min(y for _c, _x, y, _w in mi.NOTES)
        bottom = max(y for _c, _x, y, _w in mi.NOTES)
        self.assertIn(mi.PURPLE, [c for c, _x, y, _w in mi.NOTES if y == top])
        self.assertEqual([c for c, _x, y, _w in mi.NOTES if y == bottom], [mi.YELLOW])

    def test_same_every_run(self):
        self.assertEqual(mi.layout(324.0), mi.layout(324.0))


class Write(unittest.TestCase):
    def test_every_density_and_the_adaptive_xml(self):
        try:
            from PIL import Image
        except ImportError:
            self.skipTest("Pillow not installed")
        res = tempfile.mkdtemp()
        written = mi.write(res)
        for name, k in mi.DENSITIES.items():
            for f, dp in (("ic_launcher_foreground", 108), ("ic_launcher_monochrome", 108),
                          ("ic_launcher", 48), ("ic_launcher_round", 48)):
                rel = f"mipmap-{name}/{f}.png"
                self.assertIn(rel, written)
                with Image.open(os.path.join(res, rel)) as im:
                    self.assertEqual(im.size, (round(dp * k),) * 2)
        with open(os.path.join(res, "mipmap-anydpi-v26", "ic_launcher.xml")) as fh:
            xml = fh.read()
        self.assertIn("@color/ic_launcher_background", xml)
        self.assertIn("@mipmap/ic_launcher_foreground", xml)
        with open(os.path.join(res, "values", "ic_launcher_background.xml")) as fh:
            self.assertIn("#0A0A0C", fh.read())

    def test_store_icon_512_no_alpha(self):
        try:
            from PIL import Image  # noqa: F401
        except ImportError:
            self.skipTest("Pillow not installed")
        im = mi.store_icon(512)
        self.assertEqual((im.size, im.mode), ((512, 512), "RGB"))
        self.assertEqual(im.getpixel((2, 2)), (10, 10, 12))

    def test_the_play_listing_has_this_icon(self):
        try:
            from PIL import Image
        except ImportError:
            self.skipTest("Pillow not installed")
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        with Image.open(os.path.join(root, mi.STORE_ICON)) as im:
            self.assertEqual((im.mode, im.tobytes()), ("RGB", mi.store_icon(512).tobytes()))


if __name__ == "__main__":
    unittest.main()
