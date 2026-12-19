export const ms = (x) => (x == null ? "—" : x.toFixed(6));
export function Method({ value, onChange }) {
  return (
    <label>
      Metode
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option>Iteratif</option>
        <option>Rekursif</option>
        <option value="Keduanya">Bandingkan Keduanya</option>
      </select>
    </label>
  );
}
export async function api(path, body, signal) {
  const res = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal,
        }
      : { signal },
  );
  if (!res.ok)
    throw Error("Permintaan gagal. Periksa masukan dan koneksi FastAPI.");
  return res;
}
