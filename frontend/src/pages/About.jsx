const comparison = [
  ["Terbaik", "Θ(k)", "Θ(k)"],
  ["Rata-rata*", "Θ(k)", "Θ(k)"],
  ["Terburuk", "Θ(km)", "Θ(km)"],
  ["Ruang bantu", "O(1)", "O(log k)"],
  ["Posisi hasil", "O(z)", "O(z)"],
  ["Pendekatan", "Perulangan", "Divide and conquer rekursif"],
];
export default function Theory() {
  return (
    <section className="panel" id="tentang">
      <h2>Analisis kompleksitas waktu dan ruang</h2>
      <p>
        Untuk teks sepanjang n dan pola sepanjang m dengan 1 ≤ m ≤ n, ada k = n
        − m + 1 posisi kandidat dan z kemunculan. Jika m = 0 atau m &gt; n,
        algoritma langsung berhenti tanpa perbandingan karakter.
      </p>
      <h3>Iteratif</h3>
      <p>
        Jika karakter pertama selalu berbeda, T = n − m + 1 perbandingan, yaitu
        Θ(k). Jika semua karakter harus diperiksa, T = (n − m + 1) × m, yaitu
        Θ(km) dan O(nm).
      </p>
      <h3>Rekursif</h3>
      <pre>{`Terbaik
T(k) = T(⌊k/2⌋) + T(⌈k/2⌉) + Θ(1)
T(1) = Θ(1)  →  Θ(k)

Terburuk
T(k,m) = T(⌊k/2⌋,m) + T(⌈k/2⌉,m) + Θ(1)
T(1,m) = Θ(m)  →  Θ(km) = Θ((n − m + 1)m) ⊆ O(nm)`}</pre>
      <p>
        Pohon rekursi memiliki k daun dan k − 1 simpul internal. Setiap simpul
        internal hanya membagi rentang dan menjumlahkan hasil. Untuk k ≥ 2
        kedalaman stack adalah O(log k). Pada k = 1 cukup satu pemanggilan.
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Aspek</th>
              <th>Iteratif</th>
              <th>Rekursif</th>
            </tr>
          </thead>
          <tbody>
            {comparison.map((row) => (
              <tr key={row[0]}>
                {row.map((v, i) => (
                  <td key={i}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        * Dengan karakter independen dan seragam pada alfabet tetap berukuran σ
        &gt; 1, ekspektasi perbandingan per kandidat dibatasi 1 + 1/σ + … +
        1/σᵐ⁻¹ ≤ σ/(σ − 1). Maka waktu rata-rata keduanya Θ(k). Data wisata
        nyata belum tentu mengikuti asumsi ini.
      </p>
      <p>
        Untuk m konstan, pertumbuhan terhadap n adalah Θ(n). Jika m = ⌊n/2⌋ dan
        setiap posisi memerlukan m pemeriksaan, k dan m sama-sama tumbuh linear
        sehingga waktu menjadi Θ(n²). Kelas waktu yang sama tetap memungkinkan
        perbedaan durasi karena biaya pemanggilan fungsi rekursif.
      </p>
      <a className="link" href="#analisis">
        Uji kedua metode
      </a>
    </section>
  );
}
