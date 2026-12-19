import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from "recharts";
import { ms } from "../common";

function Plot({ rows, title, bar = false, counts = false }) {
  const [log, set] = useState(false);
  const Chart = bar ? BarChart : LineChart,
    Series = bar ? Bar : Line;
  const data = rows.map((r) => ({
    n: r.n,
    ...Object.fromEntries(
      Object.entries(r.stats).map(([key, s]) => [
        key,
        counts ? s.comparisons : s.median,
      ]),
    ),
  }));
  const unit = counts ? "Karakter" : "Waktu (ms)";
  return (
    <section className="panel">
      <div className="flex justify-between flex-wrap gap-2">
        <h3>{title}</h3>
        {!bar && !counts && (
          <select
            className="!w-auto"
            aria-label="Skala waktu"
            onChange={(e) => set(e.target.value === "Logaritmik")}
          >
            <option>Linear</option>
            <option>Logaritmik</option>
          </select>
        )}
      </div>
      <ResponsiveContainer width="100%" height={305}>
        <Chart
          data={data}
          margin={{ top: 24, right: 26, bottom: 18, left: 30 }}
        >
          <CartesianGrid strokeDasharray="4 4" />
          <XAxis
            dataKey="n"
            type={bar ? "category" : "number"}
            domain={["dataMin", "dataMax"]}
            label={{ value: "Ukuran masukan (n)", position: "bottom" }}
          />
          <YAxis
            scale={log ? "log" : "auto"}
            domain={log ? ["auto", "auto"] : [0, "auto"]}
            width={75}
            tickFormatter={(v) => Number(v.toPrecision(4))}
            label={{
              value: unit,
              angle: -90,
              position: "insideLeft",
              offset: -20,
            }}
          />
          <Tooltip
            labelFormatter={(n) => "n = " + n}
            formatter={(v) => (counts ? v : ms(v) + " ms")}
          />
          <Legend verticalAlign="top" height={40} />
          {["Iteratif", "Rekursif"]
            .filter((k) => rows[0].stats[k])
            .map((name, i) => {
              const color = i ? "#0284c7" : "#059669";
              return (
                <Series
                  key={name}
                  dataKey={name}
                  fill={color}
                  stroke={color}
                  strokeWidth={i ? 2 : 3}
                  strokeDasharray={counts && i ? "5 5" : undefined}
                  dot={{ r: i ? 3 : 5 }}
                  maxBarSize={64}
                  isAnimationActive={false}
                />
              );
            })}
        </Chart>
      </ResponsiveContainer>
      {counts && rows[0].winner !== "—" && (
        <small>
          Garis bertumpuk karena kedua metode memeriksa karakter yang sama.
        </small>
      )}
    </section>
  );
}
function Summary({ rows, names }) {
  const first = rows[0],
    last = rows.at(-1);
  const averages = names.map(
    (name) =>
      rows.reduce((sum, r) => sum + r.stats[name].median, 0) / rows.length,
  );
  const [a, b] = averages;
  return (
    <section className="panel">
      <h2>Kesimpulan pengujian</h2>
      <p>
        Rata-rata median dari {rows.length} ukuran untuk{" "}
        {names
          .map((name, i) => name + " " + ms(averages[i]) + " ms")
          .join(" dan ")}
        .{" "}
        {b == null
          ? "Jalankan kedua metode untuk membandingkan waktu."
          : a === b
            ? "Waktu kedua metode sama."
            : (a < b ? names[0] : names[1]) +
              " membutuhkan waktu " +
              ((100 * Math.abs(a - b)) / Math.max(a, b)).toFixed(2) +
              "% lebih singkat dibanding metode lainnya."}
      </p>
      {rows.length > 1 && (
        <p>
          Dari n = {first.n} ke {last.n}, jumlah perbandingan berubah dari{" "}
          {first.comparisons} menjadi {last.comparisons}.{" "}
          {names
            .map(
              (name) =>
                name +
                " " +
                ms(first.stats[name].median) +
                " → " +
                ms(last.stats[name].median) +
                " ms",
            )
            .join(" · ")}
          .
        </p>
      )}
      <p>
        Untuk m tetap dan n ≥ m, waktu tumbuh linear terhadap n. Pada kasus
        terburuk dengan m = ⌊n/2⌋, jumlah perbandingan mencapai Θ(n²).
        Pengukuran ini tidak membuktikan kelas kompleksitas. Pemanggilan
        rekursif menambah kerja dan memakai stack O(log k), sedangkan loop
        memakai ruang bantu O(1). Keduanya menyimpan posisi dalam O(z).
      </p>
      <a className="link" href="#tentang">
        Pelajari penurunan rumus
      </a>
    </section>
  );
}
export default function Results({ rows }) {
  const [sort, order] = useState(["n", 1]);
  const [key, direction] = sort;
  const sorted = [...rows].sort(
    (a, b) => direction * (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0),
  );
  const r = rows.at(-1),
    names = ["Iteratif", "Rekursif"].filter((k) => r.stats[k]);
  const headers = {
    n: "Ukuran (n)",
    m: "Pola (m)",
    a: "Iteratif (ms)",
    b: "Rekursif (ms)",
    delta: "Selisih (ms)",
    count: "Frekuensi",
    winner: "Tercepat",
  };
  return (
    <>
      <h2>{r.type} · Hasil terakhir</h2>
      <p>
        {r.environment} · {r.repeat} pengulangan setelah pemanasan ·{" "}
        {names.length === 2
          ? "Posisi, frekuensi dan perbandingan identik."
          : "Satu metode."}
      </p>
      <div className="fields">
        {Object.entries({
          "Ukuran teks / pola": r.n + " / " + r.m,
          Frekuensi: r.count,
          "Perbandingan per metode": r.comparisons,
          ...Object.fromEntries(
            names.map((name) => [name, ms(r.stats[name].median) + " ms"]),
          ),
          Tercepat: r.winner,
          Selisih:
            r.delta == null
              ? "—"
              : ms(r.delta) + " ms (" + r.percent.toFixed(2) + "%)",
        }).map(([k, v]) => (
          <div className="metric" key={k}>
            {k}
            <h3>{v}</h3>
          </div>
        ))}
      </div>
      <section className="panel">
        <h2>Median waktu eksekusi</h2>
        <small>
          Klik judul kolom untuk mengurutkan. Selisih persentase menggunakan
          waktu terlama sebagai pembagi.
        </small>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>No</th>
                {Object.entries(headers).map(([k, v]) => (
                  <th key={k}>
                    <button
                      onClick={() => order([k, key === k ? -direction : 1])}
                    >
                      {v} <ArrowUpDown size={13} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((row, i) => (
                <tr key={row.n}>
                  <td>{i + 1}</td>
                  <td>
                    {row.n} {row.n < row.m && <b>(n &lt; m)</b>}
                  </td>
                  <td>{row.m}</td>
                  <td className={row.winner === "Iteratif" ? "fast" : ""}>
                    {ms(row.a)}
                  </td>
                  <td className={row.winner === "Rekursif" ? "fast" : ""}>
                    {ms(row.b)}
                  </td>
                  <td>
                    {ms(row.delta)}{" "}
                    {row.percent != null && "(" + row.percent.toFixed(2) + "%)"}
                  </td>
                  <td>{row.count}</td>
                  <td>{row.winner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <details className="panel">
        <summary>Detail perbandingan karakter dan statistik waktu</summary>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  "n",
                  "Metode",
                  "Perbandingan",
                  "Rata-rata (ms)",
                  "Median (ms)",
                  "Min (ms)",
                  "Maks (ms)",
                  "Batch",
                ].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.flatMap((row) =>
                names.map((name) => {
                  const s = row.stats[name];
                  return (
                    <tr key={row.n + name}>
                      <td>{row.n}</td>
                      <td>{name}</td>
                      <td>{s.comparisons}</td>
                      <td>{ms(s.mean)}</td>
                      <td>{ms(s.median)}</td>
                      <td>{ms(s.minimum)}</td>
                      <td>{ms(s.maximum)}</td>
                      <td>{row.batch}</td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
      </details>
      <details className="panel">
        <summary>Teks dan pola aktual</summary>
        {rows.map((row) => (
          <details key={row.n}>
            <summary>
              n = {row.n} · m = {row.m}
            </summary>
            <pre>
              Pola → {row.pattern}
              {"\n"}Teks → {row.text}
            </pre>
          </details>
        ))}
      </details>
      <Plot rows={rows} title="Waktu pencarian iteratif dan rekursif" />
      <Plot rows={rows} counts title="Jumlah perbandingan karakter" />
      <Plot rows={rows} bar title="Waktu per ukuran masukan" />
      <Summary rows={rows} names={names} />
    </>
  );
}
