import { useEffect, useState, useRef, lazy, Suspense } from "react";
import { Download, Play, RotateCcw, LoaderCircle } from "lucide-react";
import { api, Method } from "../common";
import Theory from "./About";
const Results = lazy(() => import("./Results"));

const sizes = [
  1, 10, 20, 50, 100, 200, 500, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000,
  9000, 10000,
];
const initial = {
  pattern: "pantai",
  method: "Keduanya",
  mode: "Multiple",
  case: "Real",
  repeat: 10,
  n: 1000,
  fixed: true,
  half: false,
  selected: sizes,
};
const cases = {
  Real: "Real Dataset",
  Best: "Best Case",
  Average: "Average Case",
  Worst: "Worst Case",
};
function summarize(row, type) {
  const a = row.stats.Iteratif?.median,
    b = row.stats.Rekursif?.median;
  const both = a != null && b != null;
  const delta = both ? Math.abs(a - b) : null;
  return {
    ...row,
    type,
    a,
    b,
    delta,
    percent: both ? (100 * delta) / (Math.max(a, b) || 1) : null,
    winner: !both ? "—" : a === b ? "Seri" : a < b ? "Iteratif" : "Rekursif",
  };
}
function download(rows) {
  const headers = [
    "Kasus",
    "n",
    "m",
    "Pattern",
    "Ulang",
    "Batch",
    "Frekuensi",
    "Tercepat",
    "Selisih ms",
    "Selisih %",
    "n<m",
    "Lingkungan",
    ...["Iteratif", "Rekursif"].flatMap((name) =>
      [
        "median ms",
        "mean ms",
        "min ms",
        "max ms",
        "perbandingan",
        "sampel ms",
      ].map((x) => name + " " + x),
    ),
    "Teks",
  ];
  const fields = rows.map((r) => [
    r.type,
    r.n,
    r.m,
    r.pattern,
    r.repeat,
    r.batch,
    r.count,
    r.winner,
    r.delta,
    r.percent,
    r.n < r.m,
    r.environment,
    ...["Iteratif", "Rekursif"].flatMap((name) => {
      const s = r.stats[name];
      return [
        s?.median,
        s?.mean,
        s?.minimum,
        s?.maximum,
        s?.comparisons,
        s?.samples?.join(" "),
      ];
    }),
    r.text,
  ]);
  const csv = [headers, ...fields]
    .map((row) =>
      row
        .map((v) => {
          let s = String(v ?? "");
          if (["+", "-", "=", "@"].includes(s[0])) s = "'" + s;
          return '"' + s.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "analisis-algoritma.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function Analysis() {
  const [config, set] = useState(initial),
    [rows, show] = useState([]),
    [progress, update] = useState(null),
    [error, message] = useState("");
  const controller = useRef();
  useEffect(() => () => controller.current?.abort(), []);
  const busy = progress !== null;
  const change = (patch) => set({ ...config, ...patch });
  const half = config.half && config.case === "Worst";
  const multiple = config.mode === "Multiple";
  const list = multiple
    ? config.selected.filter((n) => !half || n > 1)
    : [+config.n];
  function reset() {
    set(initial);
    show([]);
    message("");
  }
  async function start(e) {
    e.preventDefault();
    if (!config.pattern.trim()) return message("Isi kata kunci.");
    if (!list.length) return message("Pilih setidaknya satu ukuran.");
    const method =
      e.nativeEvent.submitter?.value === "both" ? "Keduanya" : config.method;
    controller.current = new AbortController();
    show([]);
    message("");
    update(0);
    try {
      for (const [i, n] of list.entries()) {
        const res = await api(
          "test",
          { ...config, n, method, half },
          controller.current.signal,
        );
        const reader = res.body
          .pipeThrough(new TextDecoderStream())
          .getReader();
        let buffer = "",
          complete = false;
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          const lines = (buffer + value).split("\n");
          buffer = lines.pop();
          for (const line of lines) {
            const row = JSON.parse(line);
            if (row.error) throw Error(row.error);
            if (row.stats) {
              complete = true;
              show((old) => [...old, summarize(row, cases[config.case])]);
            } else update((100 * (i + row.step / config.repeat)) / list.length);
          }
        }
        if (!complete) throw Error("Pengukuran terputus.");
      }
    } catch (err) {
      message(
        controller.current.signal.aborted
          ? "Pengujian dibatalkan. Hasil yang selesai tetap tersedia."
          : "Pengujian gagal. " + err.message,
      );
    } finally {
      update(null);
    }
  }
  return (
    <div className="wrap page" id="analisis">
      <h1>Analisis Naive String Matching</h1>
      <p>
        Ukur waktu pencarian dan jumlah perbandingan karakter pada masukan yang
        sama.
      </p>
      <form className="panel" onSubmit={start}>
        <fieldset disabled={busy}>
          <h2>Konfigurasi pengujian</h2>
          <div className="fields">
            <label>
              Kata kunci (pattern)
              <input
                required
                maxLength={10000}
                value={config.pattern}
                onChange={(e) => change({ pattern: e.target.value })}
              />
            </label>
            <Method
              value={config.method}
              onChange={(method) => change({ method })}
            />
            <label>
              Jenis kasus
              <select
                value={config.case}
                onChange={(e) => change({ case: e.target.value })}
              >
                {Object.entries(cases).map(([key, v]) => (
                  <option value={key} key={key}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Pengulangan
              <input
                type="number"
                required
                min="1"
                max="100"
                value={config.repeat}
                onChange={(e) => change({ repeat: e.target.value })}
              />
            </label>
            <label>
              Mode
              <select
                value={config.mode}
                onChange={(e) => change({ mode: e.target.value })}
              >
                <option value="Single">Single Test</option>
                <option value="Multiple">Multiple Test</option>
              </select>
            </label>
            <label>
              Ukuran manual (n)
              <input
                type="number"
                min={half ? 2 : 1}
                max="10000"
                required={!multiple}
                list="sizes"
                value={config.n}
                onChange={(e) => change({ n: e.target.value })}
              />
              <datalist id="sizes">
                {sizes.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </datalist>
            </label>
          </div>
          {multiple && (
            <>
              <div className="flex gap-4 flex-wrap my-4">
                <button
                  type="button"
                  className="link"
                  onClick={() => {
                    const n = +config.n;
                    if (
                      Number.isInteger(n) &&
                      n >= (half ? 2 : 1) &&
                      n <= 10000
                    )
                      change({
                        selected: [...new Set([...config.selected, n])].sort(
                          (a, b) => a - b,
                        ),
                      });
                  }}
                >
                  + Tambah ukuran manual
                </button>
                <button
                  type="button"
                  className="link"
                  onClick={() => change({ selected: [] })}
                >
                  Kosongkan pilihan
                </button>
                <button
                  type="button"
                  className="link"
                  onClick={() => change({ selected: sizes })}
                >
                  Pilih semua ukuran baku
                </button>
              </div>
              <div className="flex gap-2 flex-wrap">
                {[...new Set([...sizes, ...list])]
                  .sort((a, b) => a - b)
                  .map((n) => (
                    <button
                      type="button"
                      key={n}
                      disabled={half && n === 1}
                      aria-pressed={list.includes(n)}
                      className="chip"
                      onClick={() =>
                        change({
                          selected: list.includes(n)
                            ? list.filter((x) => x !== n)
                            : [...list, n].sort((a, b) => a - b),
                        })
                      }
                    >
                      {n}
                    </button>
                  ))}
              </div>
            </>
          )}
          <p>
            n = jumlah karakter teks (maks. 10.000). m = panjang pola.{" "}
            {config.case === "Average"
              ? "Teks acak seragam a–z dan spasi, seed 42."
              : config.case === "Real"
                ? "Deskripsi digabung, diulang lalu dipotong tepat sepanjang n."
                : config.case === "Best"
                  ? "Teks berisi a, pola berisi b."
                  : "Teks berisi a, pola berakhir dengan b setelah m − 1 huruf a."}
          </p>
          {["Worst", "Best"].includes(config.case) && (
            <label className="check">
              <input
                type="checkbox"
                checked={config.fixed}
                disabled={half}
                onChange={() => change({ fixed: !config.fixed })}
              />
              Samakan m dengan panjang kata kunci (jika dimatikan, m terbaik = 1
              dan terburuk = 5)
            </label>
          )}
          {config.case === "Worst" && (
            <>
              <label className="check">
                <input
                  type="checkbox"
                  checked={half}
                  onChange={() => change({ half: !half })}
                />
                Eksperimen kuadratik · m = ⌊n/2⌋ untuk n ≥ 2
              </label>
              <p className="warning">
                Kasus terburuk dapat memakan waktu lama. Pembatalan berlaku
                setelah putaran aktif.
              </p>
            </>
          )}
          <div className="flex flex-wrap gap-3 mt-5">
            <button className="btn">
              <Play size={16} />
              Jalankan Pengujian
            </button>
            <button className="secondary" value="both">
              Bandingkan Semua
            </button>
            <button className="secondary" type="button" onClick={reset}>
              <RotateCcw size={16} />
              Reset
            </button>
            <button
              className="secondary"
              disabled={!rows.length}
              type="button"
              onClick={() => download(rows)}
            >
              <Download size={16} />
              Unduh CSV
            </button>
          </div>
          <small>
            Bandingkan Semua menjalankan kedua metode pada ukuran terpilih.
          </small>
        </fieldset>
        {busy && (
          <div className="flex gap-3 items-center mt-4">
            <LoaderCircle className="animate-spin" />
            <progress className="flex-1 min-w-0" value={progress} max="100" />
            {Math.floor(progress)}%
            <button
              type="button"
              className="secondary"
              onClick={() => controller.current.abort()}
            >
              Batalkan
            </button>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </form>
      {!!rows.length && !busy && (
        <Suspense fallback={<p>Memuat grafik…</p>}>
          <Results rows={rows} />
        </Suspense>
      )}
      <Theory />
    </div>
  );
}
