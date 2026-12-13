import { useEffect, useMemo, useState } from 'react'
import { loadData, riskLevel, formatTanggal, RISK_LABEL } from '../data'
import RiskBadge from '../components/RiskBadge'
import RainGauge from '../components/RainGauge'

function diLuarRentang(iso, mulai, selesai) {
  if (!iso || !mulai || !selesai) return false
  return iso < mulai || iso > selesai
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

  const luarRentang = useMemo(() => {
    if (!data || !tanggal) return false
    return diLuarRentang(tanggal, data.meta.rentang.mulai, data.meta.rentang.selesai)
  }, [data, tanggal])

  function cari(e) {
    e.preventDefault()
    if (!data || !kota || !tanggal) return
    if (luarRentang) {
      setHasil({ kosong: true, alasan: 'luar' })
      return
    }
    const row = data.prediksi.find((p) => p.kota === kota && p.tanggal === tanggal)
    if (!row) {
      setHasil({ kosong: true, alasan: 'hilang' })
      return
    }
    const level = riskLevel(row.prediksi, data.meta.ambang)
    setHasil({ ...row, level })
  }

  const prediksiNow = hasil && !hasil.kosong ? hasil.prediksi : 0
  const levelNow = hasil && !hasil.kosong ? hasil.level : 'normal'
  const gaugeMax = Math.max((data?.meta?.ambang?.waspada_maks ?? 50) + 10, 60)
  const gaugeKey = hasil && !hasil.kosong ? `${hasil.kota}-${hasil.tanggal}-${hasil.prediksi}` : 'idle'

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

  const kosongLuar = hasil?.kosong && hasil.alasan === 'luar'
  const kosongHilang = hasil?.kosong && hasil.alasan === 'hilang'

  return (
    <div className="page">
      <section className="hero reveal">
        <div className="hero-copy">
          <p className="eyebrow">Prediksi harian · 8 kota · 2022–2024</p>
          <h1>Cek risiko hujan di kotamu hari ini</h1>
          <p className="lead">
            Pilih kota dan tanggal. Model Gradient Boosting memberi angka curah hujan
            (mm) plus label risiko — normal, waspada, atau bahaya — untuk mitigasi banjir.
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
              Boleh pilih tanggal berapa pun. Prediksi tersedia untuk{' '}
              {data.meta.rentang.mulai} s/d {data.meta.rentang.selesai}.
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
          {kosongLuar ? (
            <p className="empty-note">
              Tanggal <strong>{formatTanggal(tanggal)}</strong> di luar cakupan latihan
              model ({data.meta.rentang.mulai}–{data.meta.rentang.selesai}). Dataset harian
              kami berhenti di 31 Des 2024, jadi angka untuk 2025–2026 tidak ada — bukan
              error, memang belum pernah dilatih. Ganti tanggal ke rentang itu, lalu tekan
              tombol lagi.
            </p>
          ) : kosongHilang ? (
            <p className="empty-note">
              Belum ada baris untuk <strong>{kota}</strong> pada{' '}
              {formatTanggal(tanggal)}. Coba tanggal lain di rentang data — atau cek
              Ringkasan 8 kota di bawah untuk rentang rata-rata tiap kota.
            </p>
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
            <p className="empty-note">
              Belum ada yang diprediksi. Isi kota dan tanggal di atas, lalu tekan
              “Prediksi curah hujan”. Contoh cepat: tanggal di tengah dataset sudah terisi
              otomatis.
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
            <p className="gauge-status muted">Gauge mengisi setelah kamu menekan tombol prediksi.</p>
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
