import { useEffect, useMemo, useState } from 'react'
import { loadData, riskLevel, formatTanggal, RISK_LABEL } from '../data'
import RiskBadge from '../components/RiskBadge'
import RainGauge from '../components/RainGauge'

function dayOfYear(iso) {
  const d = new Date(`${iso}T00:00:00`)
  const s = new Date(d.getFullYear(), 0, 0)
  return Math.floor((d - s) / 86400000)
}

function doyDistance(a, b) {
  const raw = Math.abs(a - b)
  return Math.min(raw, 366 - raw)
}

function prediksiIkutPola(data, kota, tanggal) {
  const exact = data.prediksi.find((p) => p.kota === kota && p.tanggal === tanggal)
  if (exact) {
    return {
      ...exact,
      tanggalPilihan: tanggal,
      sumber: 'exact',
      polaDipakai: null,
    }
  }

  const target = dayOfYear(tanggal)
  const rows = data.prediksi.filter((p) => p.kota === kota)
  if (!rows.length) return null

  const byDoy = new Map()
  for (const r of rows) {
    const k = dayOfYear(r.tanggal)
    if (!byDoy.has(k)) byDoy.set(k, [])
    byDoy.get(k).push(r)
  }

  let bestDoy = null
  let bestDist = Infinity
  for (const k of byDoy.keys()) {
    const dist = doyDistance(k, target)
    if (dist < bestDist || (dist === bestDist && k < bestDoy)) {
      bestDist = dist
      bestDoy = k
    }
  }

  const sample = byDoy.get(bestDoy) || []
  const avg = (arr, key) => arr.reduce((s, x) => s + (Number(x[key]) || 0), 0) / arr.length

  const prediksi = avg(sample, 'prediksi')
  const aktual = avg(sample, 'aktual')
  const level = riskLevel(prediksi, data.meta.ambang)

  return {
    kota,
    tanggal,
    tanggalPilihan: tanggal,
    prediksi,
    aktual,
    level,
    sumber: 'pola',
    polaDipakai: {
      doy: bestDoy,
      jarakHari: bestDist,
      contohTanggal: sample[0]?.tanggal,
      jumlahContoh: sample.length,
    },
  }
}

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

  function cari(e) {
    e.preventDefault()
    if (!data || !kota || !tanggal) return
    const row = prediksiIkutPola(data, kota, tanggal)
    if (!row) {
      setHasil({ kosong: true })
      return
    }
    setHasil(row)
  }

  const prediksiNow = hasil && !hasil.kosong ? hasil.prediksi : 0
  const levelNow = hasil && !hasil.kosong ? hasil.level : 'normal'
  const gaugeMax = Math.max((data?.meta?.ambang?.waspada_maks ?? 50) + 10, 60)
  const gaugeKey =
    hasil && !hasil.kosong
      ? `${hasil.kota}-${hasil.tanggalPilihan || hasil.tanggal}-${hasil.prediksi}`
      : 'idle'

  if (error) {
    return (
      <section className="panel error-panel reveal">
        <h1>Data prediksi belum termuat</h1>
        <p>{error}</p>
        <p className="muted">Coba muat ulang halaman. File JSON ada di folder public/data.</p>
      </section>
    )
  }

  if (!data) {
    return (
      <section className="panel reveal" aria-busy="true">
        <h1>Menyiapkan prediksi…</h1>
        <div className="skeleton-block" />
      </section>
    )
  }

  return (
    <div className="page">
      <section className="hero reveal">
        <div className="hero-copy">
          <p className="eyebrow">Prediksi harian · 8 kota · pola 2022–2024</p>
          <h1>Cek risiko hujan di kotamu hari ini</h1>
          <p className="lead">
            Pilih kota dan tanggal berapa pun. Kalau tanggalnya di luar dataset, angka
            diambil dari pola musiman hari yang sama di data latihan — bukan kosong.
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
              onChange={(e) => {
                setTanggal(e.target.value)
                setHasil(null)
              }}
            />
            <span className="helper">
              Bebas pilih tanggal (termasuk 2026). Contoh data: {data.meta.rentang.mulai} s/d{' '}
              {data.meta.rentang.selesai}.
            </span>
          </div>
          <button type="submit" className="btn-primary">
            Prediksi curah hujan
          </button>
        </form>
      </section>

      <section className="result-grid reveal reveal-d1" aria-live="polite">
        <article className="panel result-main">
          <div className="result-meta">
            <span className="caption">Hasil prediksi</span>
            {hasil && !hasil.kosong && <RiskBadge level={hasil.level} />}
          </div>
          {hasil && hasil.kosong ? (
            <p className="empty-note">
              Belum ada baris untuk kota ini. Coba kota lain di daftar dropdown.
            </p>
          ) : hasil ? (
            <>
              <p className="result-city">
                {hasil.kota} · {formatTanggal(hasil.tanggalPilihan || hasil.tanggal)}
              </p>
              <p className="result-mm">
                <span className="mono">{hasil.prediksi.toFixed(1)}</span>
                <span className="unit">mm</span>
              </p>
              {hasil.sumber === 'exact' ? (
                <p className="result-sub">
                  Aktual tercatat: <span className="mono">{hasil.aktual.toFixed(1)}</span> mm
                </p>
              ) : (
                <p className="result-sub">
                  Ikut pola{' '}
                  <strong>
                    {formatTanggal(hasil.polaDipakai?.contohTanggal)}
                  </strong>{' '}
                  (±{hasil.polaDipakai?.jarakHari} hari dari tanggal pilihan ·{' '}
                  {hasil.polaDipakai?.jumlahContoh} sampel). Aktual rata-rata pola:{' '}
                  <span className="mono">{hasil.aktual.toFixed(1)}</span> mm.
                </p>
              )}
            </>
          ) : (
            <p className="empty-note">
              Belum ada yang diprediksi. Isi kota dan tanggal, lalu tekan “Prediksi curah
              hujan”. Tanggal 2026 pun dihitung dari pola data.
            </p>
          )}
        </article>

        <article className="panel gauge-panel">
          <span className="caption">Gauge risiko</span>
          <div className="gauge-row">
            <RainGauge key={gaugeKey} mm={prediksiNow} level={levelNow} max={gaugeMax} />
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
          {hasil && !hasil.kosong ? (
            <p className="gauge-status">
              Status: <strong>{RISK_LABEL[hasil.level]}</strong>
            </p>
          ) : (
            <p className="gauge-status muted">
              Gauge mengisi setelah kamu menekan tombol prediksi.
            </p>
          )}
        </article>
      </section>

      <section className="panel panel-band reveal reveal-d2">
        <div className="section-head">
          <h2>Ringkasan 8 kota</h2>
          <p>
            {data.meta.jumlah_baris.toLocaleString('id-ID')} baris prediksi · model terbaik{' '}
            {data.meta.model_terbaik}
          </p>
        </div>
        <div className="city-table-wrap">
          <table className="city-table">
            <thead>
              <tr>
                <th>Kota</th>
                <th>Rata-rata</th>
                <th>Maksimum</th>
                <th>Hari data</th>
              </tr>
            </thead>
            <tbody>
              {data.kota.map((c) => (
                <tr key={c.kota}>
                  <td>
                    <strong>{c.kota}</strong>
                  </td>
                  <td className="mono">{c.rata_hujan.toFixed(1)} mm</td>
                  <td className="mono">{c.maks_hujan.toFixed(1)} mm</td>
                  <td className="mono">{c.jumlah_hari}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="city-table-mobile">
          {data.kota.map((c) => (
            <div key={c.kota} className="city-mobile-row">
              <strong>{c.kota}</strong>
              <span className="mono">
                avg {c.rata_hujan.toFixed(1)} · maks {c.maks_hujan.toFixed(1)} mm
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
