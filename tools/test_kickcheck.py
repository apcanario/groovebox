#!/usr/bin/env python3
"""Unit tests for tools/kickcheck.py's length measure (hit_figures), on made-up block maxima. Run:
python3 tools/test_kickcheck.py

The others check failed at random on one vibe or another: a kick handed to the audio clock late by a main-thread stall had
its lateness counted as tail, and a capture whose t0 came from a lagging currentFrame read every hit as cut by the next
kick (docs/reviews/kick-others.md). These tests fail on that measure.
"""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kickcheck import KICK_READ, LENGTH_DB, ONSET_LATE_S, RAW_READ, RAW_START, hit_figures  # noqa: E402

SR = 44100.0
SPAN = 32 / SR


def blocks(starts: list, total_s: float, tail_s: float = 0.15, hz: float = 50.0) -> list:
    """Block maxima of decaying sines (a kick's body) starting at `starts` (s), each reaching LENGTH_DB under its peak at
    `tail_s`."""
    n = int(total_s * SR)
    x = [0.0] * n
    k = LENGTH_DB / 20 * math.log(10) / tail_s
    for s0 in starts:
        i0 = int(round(s0 * SR))
        for i in range(i0, min(n, i0 + int(2 * tail_s * SR))):
            t = (i - i0) / SR
            x[i] += 0.9 * math.exp(-k * t) * abs(math.sin(2 * math.pi * hz * t + math.pi / 2))
    return [max(x[j:j + 32]) for j in range(0, n - 31, 32)]


class HitFigures(unittest.TestCase):
    T0 = 0.0
    GAP = 0.5

    def logged(self, n: int = 4) -> list:
        return [0.1 + i * self.GAP for i in range(n)]

    def test_on_time_lengths_read_the_tail(self):
        hits = self.logged()
        fs = hit_figures(self.T0, blocks(hits, 2.3), SPAN, hits)
        self.assertEqual(len(fs), 4)
        for f in fs:
            self.assertAlmostEqual(f["length"], 0.15, delta=0.005)
            self.assertFalse(f["saturated"])
            self.assertLessEqual(f["late"], ONSET_LATE_S)

    def test_a_late_kick_is_not_longer(self):
        # Dubstep after the sweep, alone on this machine: one kick sounded 107 ms after its logged time and read +106 ms.
        hits = self.logged()
        played = list(hits)
        played[2] += 0.107
        on = hit_figures(self.T0, blocks(hits, 2.3), SPAN, hits)
        late = hit_figures(self.T0, blocks(played, 2.3), SPAN, hits)
        self.assertAlmostEqual(late[2]["length"], on[2]["length"], delta=SPAN)
        self.assertLess(abs(max(f["length"] for f in late) - max(f["length"] for f in on)), 0.010)
        self.assertAlmostEqual(late[2]["late"], 0.107, delta=SPAN)

    def test_a_longer_tail_still_reads_longer(self):
        # The measure must still catch a changed voice: a tail 30 ms longer reads 30 ms longer.
        hits = self.logged()
        short = hit_figures(self.T0, blocks(hits, 2.3, tail_s=0.15), SPAN, hits)
        long = hit_figures(self.T0, blocks(hits, 2.3, tail_s=0.18), SPAN, hits)
        self.assertAlmostEqual(max(f["length"] for f in long) - max(f["length"] for f in short), 0.03, delta=0.005)

    def test_a_tail_to_the_next_kick_is_saturated(self):
        hits = self.logged()
        fs = hit_figures(self.T0, blocks(hits, 2.3, tail_s=0.6), SPAN, hits)
        self.assertTrue(all(f["saturated"] for f in fs[:-1]))

    def test_a_lagging_t0_reads_every_hit_as_cut(self):
        # The capture once read 35 of 37 Tropical house hits as cut by the next kick, level unchanged: its t0 came from
        # a currentFrame read that lagged the rendered frame (measured up to 43.5 ms behind under a stall). A t0 5.8 ms
        # early reads every hit's segment 5.8 ms late, into the next kick; KICK_READ now anchors t0 on the latest read.
        hits = self.logged()
        b = blocks(hits, 2.3)
        right = hit_figures(self.T0, b, SPAN, hits)
        early = hit_figures(self.T0 - 0.0058, b, SPAN, hits)
        self.assertFalse(any(f["saturated"] for f in right))
        self.assertTrue(all(f["saturated"] for f in early[:-1]))

    def test_kick_read_anchors_t0_on_the_latest_frame(self):
        # Each capture worklet keeps the largest currentFrame minus the samples counted, never the first read alone.
        self.assertIn("if (this.lead === null || o > this.lead) this.lead = o;", KICK_READ)
        self.assertNotIn("this.t0 = currentFrame / sampleRate", RAW_READ + RAW_START)
        self.assertEqual((RAW_READ + RAW_START).count("const o = currentFrame - this.x.length;"), 2)

if __name__ == "__main__":
    unittest.main()
