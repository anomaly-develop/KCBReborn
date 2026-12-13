import { useEffect, useRef, useState } from 'react'
import { loadData, fiturLabel } from '../data'

const BEST = 'Gradient Boosting'

export default function Banding() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const barRef = useRef(null)
  const [barsIn, setBarsIn] = useState(false)

  useEffect(() => {
    loadData()
      .then(setData)
      .catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    if (!data || !barRef.current) return
    const el = barRef.current
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setBarsIn(true)
          io.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [data])

  if (error) {
    return (
      <section className="panel error-panel reveal">
        <h1>Metrik belum termuat</h1>
        <p>{error}</p>
        <p className="muted">Muat ulang halaman — file data ada di public/data/prediksi.json.</p>
      </section>
    )
  }

  if (!data) {
    return (
      <section className="panel reveal" aria-busy="true">
        <h1>Menyiapkan tabel metrik…</h1>
        <div className="skeleton-block" />
      </section>
    )
  }

  const models = data.metrik
  const maxR2 = Math.max(...models.map((m) => m.r2))
  const maxFitur = data.fitur_penting[0]?.penting || 1

  return (
    <div className="page">
      <section className="hero hero-tight reveal">
        <div className="hero-copy">
          <p className="eyebrow">Evaluasi model · data uji temporal</p>
          <h1>Tiga model diadu, satu yang dipakai</h1>
          <p className="lead">
            Linear Regression, Random Forest, dan Gradient Boosting diukur pada 1.320 baris
            uji (split temporal, train 7.392). MAE/RMSE makin kecil makin baik; R² makin
            besar makin baik.
          </p>
        </div>
      </section>

      <section className="section-split reveal reveal-d1">
        <div className="section-head">
          <h2>Angka di data uji</h2>
          <p className="muted">
            Split temporal · train 7.392 · test 1.320 baris. Baris terang = model yang
            dipakai di halaman prediksi.
          </p>
        </div>
        <div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Model</th>
                  <th>MAE</th>
                  <th>RMSE</th>
                  <th>R²</th>
                  <th>Catatan</th>
                </tr>
              </thead>
              <tbody>
                {models.map((m) => {
                  const best = m.model === BEST || m.r2 === maxR2
                  return (
                    <tr key={m.model} className={best ? 'row-best' : undefined}>
                      <td>
                        <strong>{m.model}</strong>
                      </td>
                      <td className="mono">{m.mae.toFixed(4)}</td>
                      <td className="mono">{m.rmse.toFixed(4)}</td>
                      <td className="mono">{m.r2.toFixed(4)}</td>
                      <td>{best ? 'Dipakai di prediksi' : 'Pembanding'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="metric-strip">
            {models.map((m) => (
              <div key={m.model} className={`metric-tile ${m.model === BEST ? 'is-best' : ''}`}>
                <span className="caption">{m.model}</span>
                <p className="mono metric-num">{m.r2.toFixed(3)}</p>
                <span className="muted">R² · RMSE {m.rmse.toFixed(3)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel reveal reveal-d2" ref={barRef}>
        <div className="section-head">
          <h2>15 fitur yang paling menentukan</h2>
          <p className="muted">Gradient Boosting · importance relatif terhadap fitur teratas</p>
        </div>
        <ol className="feature-list">
          {data.fitur_penting.map((f, i) => (
            <li key={f.fitur}>
              <div className="feature-row">
                <span className="feature-rank mono">{i + 1}</span>
                <span className="feature-name">{fiturLabel(f.fitur)}</span>
                <span className="feature-val mono">{(f.penting * 100).toFixed(1)}%</span>
              </div>
              <div className="feature-bar" aria-hidden="true">
                <div
                  className={`feature-fill ${barsIn ? 'is-in' : ''}`}
                  style={{ width: barsIn ? `${(f.penting / maxFitur) * 100}%` : '0%' }}
                />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel note-panel reveal reveal-d3">
        <h2>Cara membaca tabelnya</h2>
        <ul className="plain-list">
          <li>
            <strong>MAE</strong> — rata-rata selisih prediksi vs aktual (mm). Makin kecil,
            makin dekat ke kenyataan.
          </li>
          <li>
            <strong>RMSE</strong> — seperti MAE, tapi error besar ditimbang lebih berat.
            Berguna kalau hujan ekstrem sering meleset.
          </li>
          <li>
            <strong>R²</strong> — berapa variasi hujan yang dijelaskan model (0–1). 0,63
            berarti sebagian besar fluktuasi harian masih di luar jangkauan — jujur, bukan
            berarti modelnya jelek.
          </li>
          <li>
            Gradient Boosting terpilih karena R² tertinggi dan RMSE terendah di antara
            ketiganya pada data uji yang sama.
          </li>
        </ul>
      </section>
    </div>
  )
}
