import { useEffect, useMemo, useState } from 'react'
import { loadData, riskLevel, formatTanggal, RISK_LABEL } from '../data'
import RiskBadge from '../components/RiskBadge'
import RainGauge from '../components/RainGauge'

export default function Prediksi() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [kota, setKota] = useState('')
  const [tanggal, setTanggal] = useState('')
  const [hasil, setHasil] = useState(null)

  useEffect(() => {
    loadData()
      .then((d) => {
        setData(d)
        if (d?.meta?.kota?.length) setKota(d.meta.kota[0])
        const dates = d.prediksi.map((p) => p.tanggal)
        const mid = dates[Math.floor(dates.length / 2)]
        setTanggal(mid)
      })
      .catch((e) => setError(e.message))
  }, [])

  const tanggalTersedia = useMemo(() => {
    if (!data || !kota) return []
    const set = new Set(
      data.prediksi.filter((p) => p.kota === kota).map((p) => p.tanggal)
    )
    return [...set].sort()
  }, [data, kota])

  useEffect(() => {
    if (tanggalTersedia.length && !tanggalTersedia.includes(tanggal)) {
      setTanggal(tanggalTersedia[Math.floor(tanggalTersedia.length / 2)])
    }
  }, [tanggalTersedia, tanggal])

  function cari(e) {
    e.preventDefault()
    if (!data || !kota || !tanggal) return
    const row = data.prediksi.find((p) => p.kota === kota && p.tanggal === tanggal)
    if (!row) {
      setHasil({ kosong: true })
      return
    }
    const level = riskLevel(row.prediksi, data.meta.ambang)
    setHasil({ ...row, level })
  }

  const prediksiNow = hasil && !hasil.kosong ? hasil.prediksi : 0
  const levelNow = hasil && !hasil.kosong ? hasil.level : 'normal'

  if (error) {
    return (
      <section className="panel glass error-panel">
        <h1>Gagal memuat data</h1>
        <p>{error}</p>
        <p className="muted">Muat ulang halaman atau pastikan file data tersedia.</p>
      </section>
    )
  }

  if (!data) {
    return (
      <section className="panel glass" aria-busy="true">
        <h1>Memuat prediksi…</h1>
        <div className="skeleton-block" />
      </section>
    )
  }

  return (
    <div className="page">
      <section className="hero glass">
        <div className="hero-copy">
          <p className="eyebrow">Prediksi harian</p>
          <h1>Lihat risiko hujan di kotamu</h1>
          <p className="lead">
            Pilih kota dan tanggal. Model Gradient Boosting memprediksi curah hujan
            dalam milimeter, lengkap dengan level risiko untuk mitigasi banjir.
          </p>
        </div>

        <form className="predict-form" onSubmit={cari}>
          <div className="field">
            <label htmlFor="kota">Kota</label>
            <select id="kota" value={kota} onChange={(e) => setKota(e.target.value)}>
              {data.meta.kota.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="tanggal">Tanggal</label>
            <input
              id="tanggal"
              type="date"
              value={tanggal}
              min={data.meta.rentang.mulai}
              max={data.meta.rentang.selesai}
              onChange={(e) => setTanggal(e.target.value)}
            />
            <span className="helper">
              Rentang data: {data.meta.rentang.mulai} s/d {data.meta.rentang.selesai}
            </span>
          </div>
          <button type="submit" className="btn-primary">
            Prediksi sekarang
          </button>
        </form>
      </section>

      <section className="result-grid" aria-live="polite">
        <article className="panel glass result-main">
          <div className="result-meta">
            <span className="caption">Hasil prediksi</span>
            {hasil && !hasil.kosong && <RiskBadge level={hasil.level} />}
          </div>
          {hasil && hasil.kosong ? (
            <p className="muted">Tidak ada data untuk kombinasi kota dan tanggal tersebut.</p>
          ) : hasil ? (
            <>
              <p className="result-city">
                {hasil.kota} · {formatTanggal(hasil.tanggal)}
              </p>
              <p className="result-mm">
                <span className="mono">{hasil.prediksi.toFixed(1)}</span>
                <span className="unit">mm</span>
              </p>
              <p className="result-sub">
                Aktual tercatat: <span className="mono">{hasil.aktual.toFixed(1)}</span> mm
              </p>
            </>
          ) : (
            <p className="muted">Isi form lalu tekan “Prediksi sekarang”.</p>
          )}
        </article>

        <article className="panel glass gauge-panel">
          <span className="caption">Gauge risiko</span>
          <div className="gauge-row">
            <RainGauge mm={prediksiNow} level={levelNow} />
            <ul className="threshold-list">
              <li>
                <span className="dot normal" /> Normal ≤ {data.meta.ambang.normal_maks} mm
              </li>
              <li>
                <span className="dot waspada" /> Waspada {data.meta.ambang.normal_maks + 1}–
                {data.meta.ambang.waspada_maks} mm
              </li>
              <li>
                <span className="dot bahaya" /> Bahaya &gt; {data.meta.ambang.waspada_maks} mm
              </li>
            </ul>
          </div>
          {hasil && !hasil.kosong && (
            <p className="gauge-status">
              Status: <strong>{RISK_LABEL[hasil.level]}</strong>
            </p>
          )}
        </article>
      </section>

      <section className="panel glass">
        <div className="section-head">
          <h2>Ringkasan 8 kota</h2>
          <p className="muted">
            {data.meta.jumlah_baris.toLocaleString('id-ID')} baris prediksi · model terbaik{' '}
            {data.meta.model_terbaik}
          </p>
        </div>
        <div className="city-cards">
          {data.kota.map((c) => (
            <div key={c.kota} className="city-card">
              <h3>{c.kota}</h3>
              <dl>
                <div>
                  <dt>Rata-rata</dt>
                  <dd className="mono">{c.rata_hujan.toFixed(1)} mm</dd>
                </div>
                <div>
                  <dt>Maksimum</dt>
                  <dd className="mono">{c.maks_hujan.toFixed(1)} mm</dd>
                </div>
                <div>
                  <dt>Hari data</dt>
                  <dd className="mono">{c.jumlah_hari}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
