#!/usr/bin/env python3
"""F6 slice c: the PERFORM_MM check (tools/shots.py) fails a control one pixel under 10 mm or out of its thumb's reach,
and reads its figures from src/ui/size.ts."""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots  # noqa: E402


class PerformMm(unittest.TestCase):
    def setUp(self):
        self.cfg = shots.perform_config()

    def test_stored_figures(self):
        self.assertEqual(self.cfg["viewport"], (1280, 800))
        self.assertEqual(self.cfg["min_mm"], 10)
        self.assertEqual(self.cfg["column_w"], shots.PUNCH_COLUMN_MIN_W)

    def test_selftest_passes(self):
        self.assertEqual(shots.perform_mm_selftest(self.cfg), [])

    def test_one_pixel_under(self):
        c = {"name": "section pad 1", "w": 92, "h": 67, "x": 138, "y": 688}
        got = shots.perform_mm_failures({"vw": 1280, "vh": 800, "controls": [c]}, self.cfg)
        self.assertTrue(any("section pad 1 is 67.0 px" in g and "needs 68 px" in g for g in got), got)
        c["h"] = 68
        got = shots.perform_mm_failures({"vw": 1280, "vh": 800, "controls": [c]}, self.cfg)
        self.assertFalse(any("section pad 1 is" in g for g in got), got)

    def test_reach_by_side(self):
        # 439 px from the bottom-right corner is inside the right arc (65 mm, 439.05 px); 441 px is not.
        inside = {"name": "wide lane 1", "w": 266, "h": 68, "x": 1280 - 439, "y": 799.99}
        outside = dict(inside, x=1280 - 441)
        self.assertFalse(any("centre" in g for g in shots.perform_mm_failures({"vw": 1280, "vh": 800, "controls": [inside]}, self.cfg)))
        self.assertTrue(any("wide lane 1's centre" in g for g in shots.perform_mm_failures({"vw": 1280, "vh": 800, "controls": [outside]}, self.cfg)))


if __name__ == "__main__":
    unittest.main()
