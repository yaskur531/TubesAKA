import random
import unittest

from algorithms import iterative, recursive
from benchmark import generate, measure


class Matching(unittest.TestCase):
    def check(self, text, pattern, positions, comparisons=None):
        a = iterative(text.lower(), pattern.lower())
        b = recursive(text.lower(), pattern.lower())
        self.assertEqual(a, b)
        self.assertEqual(a[:2], (len(positions), positions))
        if comparisons is not None:
            self.assertEqual(a[2], comparisons)

    def test_examples(self):
        for args in [
            ("pantai gunung pantai budaya pantai", "pantai", [0, 14, 28]),
            ("aaaaa", "aaa", [0, 1, 2], 9),
            ("wisata indonesia", "gunung", []),
            ("Pantai PANTAI pantai", "pantai", [0, 7, 14]),
            ("abc", "abcdef", [], 0),
            ("", "pantai", [], 0),
            ("pantai", "pantai", [0], 6),
            ("aaaaaa", "aaab", [], 12),
            ("pantai", "", [], 0),
            ("ab" * 5000, "ab", list(range(0, 10000, 2)), 14999),
        ]:
            with self.subTest(text=args[0][:35]):
                self.check(*args)

    def test_random(self):
        rng = random.Random(42)
        for _ in range(500):
            text = "".join(rng.choices("abc", k=rng.randrange(300)))
            pattern = "".join(rng.choices("abc", k=rng.randrange(12)))
            self.assertEqual(iterative(text, pattern), recursive(text, pattern))

    def test_generators(self):
        for case in ["Best", "Worst", "Average", "Real"]:
            args = generate(10000, "pantai", case)
            self.assertEqual(args, generate(10000, "pantai", case))
            self.assertEqual(len(args[0]), 10000)
            result = list(measure(*args, "Keduanya", 2))[-1]
            if case == "Worst":
                self.assertEqual(result["comparisons"], 9995 * 6)
            if case == "Best":
                self.assertEqual(result["comparisons"], 9995)
        self.check(*generate(21, "a", "Worst", half=True), [], 120)

