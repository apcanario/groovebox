#!/usr/bin/env python3
"""The pictures of the Google Play listing against Google's limits, the captions and media.lock (STORE).
Run: python3 tools/test_store.py"""
import glob
import os
import sys
import unittest

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import store  # noqa: E402


class Pictures(unittest.TestCase):
    def test_icon_512_32_bit_under_1_mb(self):
        path = os.path.join(store.IMAGES, "icon.png")
        with Image.open(path) as im:
            self.assertEqual((im.format, im.size, im.mode), ("PNG", (512, 512), "RGBA"))
            self.assertEqual(im.getchannel("A").getextrema(), (255, 255))
        self.assertLess(os.path.getsize(path), 1024 * 1024)

    def test_feature_graphic_1024_x_500_no_alpha(self):
        with Image.open(os.path.join(store.IMAGES, "featureGraphic.png")) as im:
            self.assertEqual((im.format, im.size, im.mode), ("PNG", (1024, 500), "RGB"))
            self.assertEqual(im.getpixel((5, 5)), (0x1C, 0x1D, 0x1F))
            self.assertEqual(im.getpixel((593, 400)), (0x7B, 0xD3, 0x89))

    def test_screenshots(self):
        for kind, (size, _viewport, _scale) in store.KINDS.items():
            files = sorted(glob.glob(os.path.join(store.IMAGES, kind, "*")))
            self.assertEqual([f"{kind}/{os.path.basename(f)}" for f in files], sorted(c for c in store.CAPTIONS if c.startswith(kind)))
            self.assertTrue((4 if kind == "phoneScreenshots" else 2) <= len(files) <= 8, kind)
            for f in files:
                with Image.open(f) as im:
                    self.assertEqual((im.format, im.size, im.mode), ("PNG", size, "RGB"), f)
                self.assertLess(os.path.getsize(f), 8 * 1024 * 1024, f)
            low = 1080 if kind == "tenInchScreenshots" else 320
            self.assertTrue(low <= min(size) and max(size) <= 3840 and max(size) <= 2 * min(size), kind)

    def test_the_frame_of_the_family(self):
        self.assertEqual((store.FRAME_W, store.MARGIN, store.CAPTION_PX, store.CAPTION_Y, store.DOT, store.SCREEN_Y, store.CORNER),
                         (1080, 80, 76, 160, (625.2, 240, 34), 320, 24))
        ground, green, white = (0x1C, 0x1D, 0x1F), (0x7B, 0xD3, 0x89), (255, 255, 255)
        for rel in store.CAPTIONS:
            with Image.open(os.path.join(store.IMAGES, rel)) as im:
                k, (w, h) = im.width / 1080, im.size

                def at(x, y):
                    return im.getpixel((round(x * k), round(y * k)))
                bottom = h / k - 80
                for xy in ((10, 10), (625, 200), (625, 280), (540, 312), (72, 900), (1008, 900), (540, bottom + 8), (82, 322), (998, bottom - 3)):
                    self.assertEqual(at(*xy), ground, (rel, xy))
                self.assertEqual(at(625.2, 240), green, rel)
                for xy in ((88, 900), (992, 900), (540, 326), (540, bottom - 6)):
                    self.assertNotEqual(at(*xy), ground, (rel, xy))
                caption = im.crop((0, 0, w, round(190 * k)))
                self.assertIn(white, {c for _n, c in caption.getcolors(1 << 24)}, rel)

    def test_the_app_is_taken_in_the_size_of_its_place(self):
        for kind, ((w, h), (vw, vh), scale) in store.KINDS.items():
            k = w / store.FRAME_W
            self.assertAlmostEqual(vw * scale, w - 2 * store.MARGIN * k, msg=kind)
            self.assertAlmostEqual(vh * scale, h - (store.SCREEN_Y + store.MARGIN) * k, msg=kind)

    def test_media_lock_is_of_these_pictures(self):
        with open(store.LOCK) as fh:
            self.assertEqual(fh.read(), store.lock_text(), "run npm run store")


class Captions(unittest.TestCase):
    def test_words_of_the_listing_at_most_four(self):
        with open(os.path.join(os.path.dirname(store.IMAGES), "full_description.txt"), encoding="utf-8") as fh:
            text = fh.read().lower()
        for rel, caption in store.CAPTIONS.items():
            self.assertLessEqual(len(caption.split()), 4, rel)
            self.assertIn(caption.lower(), text, rel)


if __name__ == "__main__":
    unittest.main()
