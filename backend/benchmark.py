import json
import platform
import random
import statistics
import string
import time
from pathlib import Path

from algorithms import iterative, recursive

destinations = json.loads((Path(__file__).parent / "data/destinations.json").read_text("utf8"))
descriptions = [item["deskripsi"].lower() for item in destinations]
corpus = " ".join(descriptions) + " "
methods = {"Iteratif": iterative, "Rekursif": recursive}
environment = f"Python {platform.python_version()} · {platform.system()} {platform.release()}"


def generate(n, pattern, case, fixed=True, half=False):
    if case == "Best":
        return "a" * n, "b" * (len(pattern) if fixed else 1)
    if case == "Worst":
        m = n // 2 if half else len(pattern) if fixed else 5
        return "a" * n, "a" * (m - 1) + "b"
    if case == "Average":
        rng = random.Random(42)
        return "".join(rng.choices(string.ascii_lowercase + " ", k=n)), pattern
    return (corpus * (n // len(corpus) + 1))[:n], pattern


def measure(text, pattern, method, repeat, offset=0):
    order = list(methods) if method == "Keduanya" else [method]
    if offset % 2:
        order.reverse()
    batch = 100 if len(text) <= 20 else 10 if len(text) <= 100 else 1
    samples = {name: [] for name in order}
    expected = None
    for run in range(repeat + 1):
        for name in order:
            function = methods[name]
            if run == 0:
                result = function(text, pattern)
            else:
                start = time.perf_counter_ns()
                for _ in range(batch):
                    result = function(text, pattern)
                elapsed = time.perf_counter_ns() - start
                samples[name].append(elapsed / batch / 1_000_000)
            if expected is None:
                expected = result
            elif result != expected:
                raise ValueError("Frekuensi, posisi atau perbandingan berbeda.")
            result = None
        order.reverse()
        yield None
    count, positions, comparisons = expected
    stats = {name: dict(median=statistics.median(values), mean=statistics.mean(values),
                        minimum=min(values), maximum=max(values), comparisons=comparisons,
                        samples=values) for name, values in samples.items()}
    yield dict(n=len(text), m=len(pattern), text=text, pattern=pattern, count=count,
               positions=positions, comparisons=comparisons, stats=stats, batch=batch,
               environment=environment, repeat=repeat)

