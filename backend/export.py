import csv
from pathlib import Path

from benchmark import generate, measure

sizes = [1, 10, 20, 50, 100, 200, 500, 1000, *range(2000, 10001, 1000)]


def export(path):
    with path.open("w", newline="", encoding="utf-8-sig") as output:
        writer = csv.writer(output)
        writer.writerow(["Lingkungan", "Kasus", "Pola", "n", "m", "Metode",
                         "Frekuensi", "Perbandingan", "Batch", "Median ms",
                         "Mean ms", "Min ms", "Max ms", *range(1, 11)])
        for case in ("Real", "Best", "Average", "Worst"):
            for n in sizes:
                text, pattern = generate(n, "pantai", case)
                row = list(measure(text, pattern, "Keduanya", 10, n))[-1]
                for name, s in row["stats"].items():
                    writer.writerow([row["environment"], case, pattern, n, len(pattern),
                                     name, row["count"], s["comparisons"], row["batch"],
                                     s["median"], s["mean"], s["minimum"], s["maximum"],
                                     *s["samples"]])


if __name__ == "__main__":
    export(Path(__file__).resolve().parents[1] / "benchmark.csv")

