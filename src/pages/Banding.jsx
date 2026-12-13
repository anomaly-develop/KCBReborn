import { useEffect, useState } from 'react'
import { loadData, fiturLabel } from '../data'

const BEST = 'Gradient Boosting'

export default function Banding() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadData()
      .then(setData)
      .catch((e) => setError(e.message))
  }, [])

  if (error) {
    return (
      <section className="panel glass error-panel">
        <h1>Gagal memuat data</h1>
        <p>{error}</p>
      </section>
    )
  }

  if (!data) {
    return (
      <section className="panel glass" aria-busy="true">
        <h1>Memuat metrik…</h1>
        <div className="skeleton-block" />
      </section>
    )
  }

  const models = data.metrik
  const maxR2 = Math.max(...models.map((m) => m.r2))
  const maxFitur = data.fitur_penting[0]?.penting || 1

  return (
    <div className="page">
      <section className="hero glass hero-tight">
        <div className="hero-copy">
          <p className="eyebrow">Evaluasi model</p>
          <h1>Perbandingan tiga model</h1>
          <p className="lead">
            Linear Regression, Random Forest, dan Gradient Boosting diukur pada data uji
            temporal. Lower MAE/RMSE lebih baik; higher R² lebih baik.
          </p>
        </div>
      </section>

      <section className="panel glass">
        <div className="section-head">
          <h2>Metrik pada data uji</h2>
          <p className="muted">Split temporal · train 7.392 · test 1.320 baris</p>
        </div>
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
                    <td>{best ? 'Model terpilih' : 'Pembanding'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="metric-tiles">
          {models.map((m) => (
            <div key={m.model} className={`metric-tile ${m.model === BEST ? 'is-best' : ''}`}>
              <span className="caption">{m.model}</span>
              <p className="mono metric-num">{m.r2.toFixed(3)}</p>
              <span className="muted">R² · RMSE {m.rmse.toFixed(3)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel glass">
        <div className="section-head">
          <h2>15 fitur terpenting</h2>
          <p className="muted">Gradient Boosting · importance relatif</p>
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
                  className="feature-fill"
                  style={{ width: `${(f.penting / maxFitur) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel glass note-panel">
        <h2>Cara membaca</h2>
        <ul className="plain-list">
          <li>
            <strong>MAE</strong> — rata-rata selisih prediksi vs aktual (mm). Makin kecil makin
            dekat.
          </li>
          <li>
            <strong>RMSE</strong> — seperti MAE, tapi menimbang error besar lebih berat.
          </li>
          <li>
            <strong>R²</strong> — seberapa banyak variasi hujan yang dijelaskan model (0–1).
          </li>
          <li>
            Gradient Boosting dipilih karena R² tertinggi dan RMSE terendah di antara ketiganya.
          </li>
        </ul>
      </section>
    </div>
  )
}
