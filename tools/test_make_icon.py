#!/usr/bin/env python3
"""Unit tests for tools/make_icon.py (ICON), and every icon file of the repo against the drawing.
Run: python3 tools/test_make_icon.py"""
import hashlib
import math
import os
import sys
import tempfile
import unittest

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RES = os.path.join(ROOT, "android", "app", "src", "main", "res")
sys.path.insert(0, HERE)
import make_icon as mi  # noqa: E402

GROUND, GREEN, WHITE = (0x1C, 0x1D, 0x1F), (0x7B, 0xD3, 0x89), (255, 255, 255)


class Drawing(unittest.TestCase):
    def test_the_drawing_is_the_one_pedro_chose(self):
        with open(mi.SOURCE, "rb") as fh:
            self.assertEqual(hashlib.sha256(fh.read()).hexdigest(),
                             "3813ade896a54f4dbec3ad440ae6a4b071db5f4e681cd722efd031b9aef38a6b")

    def test_square_form(self):
        im = mi.full(960)  # 10 px per unit
        for xy, colour in {(5, 5): GROUND, (545, 780): GREEN, (545, 730): GREEN, (545, 720): GROUND,
                           (340, 500): WHITE, (188, 455): GROUND, (188, 600): GROUND, (130, 455): WHITE}.items():
            self.assertEqual(im.getpixel(xy), colour, xy)

    def test_round_form_stands_at_08_in_the_middle(self):
        im = mi.full(960, mi.ROUND)
        # the circle: (54.5 - 48) * .8 + 48 = 53.2 and (78 - 57) * .8 + 48 = 64.8, radius 4.4
        self.assertEqual(im.getpixel((532, 648)), GREEN)
        self.assertEqual(im.getpixel((532, 648 + 42)), GREEN)
        self.assertEqual(im.getpixel((532, 648 + 46)), GROUND)

    def test_overlapping_outlines_do_not_cancel(self):
        square = [(1, 1), (7, 1), (7, 7), (1, 7)]
        shifted = [(x + 2, y) for x, y in square]
        self.assertEqual(mi._fill([square, shifted], 10)[4, 4], 1)
        self.assertEqual(mi._fill([square, [(3, 3), (3, 5), (5, 5), (5, 3)]], 10)[4, 4], 0)  # a hole turns the other way


class Adaptive(unittest.TestCase):
    SIZE = 432

    def reach(self, im) -> float:
        """How far the picture stands from the middle, in dp."""
        a, c = im.getchannel("A").load(), im.width / 2
        return max(math.hypot(x + 0.5 - c, y + 0.5 - c) for x in range(im.width) for y in range(im.height)
                   if a[x, y] > 127) * mi.ADAPTIVE_DP / im.width

    def test_inside_the_safe_circle(self):
        for mono in (False, True):
            self.assertLessEqual(self.reach(mi.foreground(self.SIZE, mono)), mi.SAFE_DP / 2)

    def test_the_96_units_take_88_dp_centred(self):
        self.assertEqual(mi.FOREGROUND_DP, 88)
        k = 88 / 96 * self.SIZE / 108
        x, y = ((v - 48) * k + self.SIZE / 2 for v in (53.2, 64.8))
        im = mi.foreground(self.SIZE)
        self.assertEqual(im.getpixel((round(x), round(y))), (*GREEN, 255))
        for d, alpha in ((4.4 * k - 1.5, 255), (4.4 * k + 1.5, 0)):
            self.assertEqual(im.getpixel((round(x), round(y + d)))[3], alpha)

    def test_no_ground_and_one_colour_in_mono(self):
        im, mono = mi.foreground(self.SIZE), mi.foreground(self.SIZE, mono=True)
        self.assertEqual(im.getpixel((2, 2))[3], 0)
        self.assertEqual({c[:3] for _n, c in im.getcolors(1 << 20) if c[3]}, {WHITE, GREEN})
        self.assertEqual({c[:3] for _n, c in mono.getcolors(1 << 20) if c[3]}, {WHITE})
        self.assertEqual(im.getchannel("A").tobytes(), mono.getchannel("A").tobytes())


class Files(unittest.TestCase):
    """The files in the repo: each there, in its size, and what the script draws from the SVG."""

    SIDES = {"mdpi": (108, 48), "hdpi": (162, 72), "xhdpi": (216, 96), "xxhdpi": (324, 144), "xxxhdpi": (432, 192)}

    def test_every_launcher_picture(self):
        want = {f"mipmap-{d}/{n}.png": side for d, (layer, old) in self.SIDES.items()
                for n, side in (("ic_launcher_foreground", layer), ("ic_launcher_monochrome", layer),
                                ("ic_launcher", old), ("ic_launcher_round", old))}
        drawn = mi.pictures()
        self.assertEqual({rel: size for rel, (_draw, size) in drawn.items()}, want)
        for rel, side in want.items():
            with Image.open(os.path.join(RES, rel)) as im:
                self.assertEqual((im.size, im.mode), ((side, side), "RGBA"), rel)
                self.assertTrue(im.tobytes() == drawn[rel][0](side).tobytes(), f"{rel}: run npm run icon")

    def test_the_xml_is_what_the_script_writes(self):
        res = tempfile.mkdtemp()
        written = [rel for rel in mi.write(res) if rel.endswith(".xml")]
        self.assertEqual(len(written), 3)
        for rel in written:
            with open(os.path.join(res, rel)) as new, open(os.path.join(RES, rel)) as old:
                self.assertEqual(old.read(), new.read(), rel)
        for name in ("ic_launcher", "ic_launcher_round"):
            with open(os.path.join(RES, "mipmap-anydpi-v26", f"{name}.xml")) as fh:
                xml = fh.read()
            for layer in ("background android:drawable=\"@color/ic_launcher_background",
                          "foreground android:drawable=\"@mipmap/ic_launcher_foreground",
                          "monochrome android:drawable=\"@mipmap/ic_launcher_monochrome"):
                self.assertIn(layer, xml, name)
        with open(os.path.join(RES, "values", "ic_launcher_background.xml")) as fh:
            self.assertIn("#1C1D1F", fh.read())

    def test_the_play_listing_has_this_icon(self):
        with Image.open(os.path.join(ROOT, mi.STORE_ICON)) as im:
            self.assertEqual((im.size, im.mode), ((512, 512), "RGBA"))
            self.assertTrue(im.tobytes() == mi.store_icon(512).tobytes(), "run npm run icon")


if __name__ == "__main__":
    unittest.main()
