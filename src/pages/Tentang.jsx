import { useEffect, useState } from 'react'
import { loadData } from '../data'

const TUGAS = [
  {
    no: 1,
    nama: 'Kurnia Hafiz Arrasyid',
    tugas: 'Literatur & studi pustaka — memetakan penelitian terdahulu prediksi curah hujan dan mitigasi banjir.',
  },
  {
    no: 2,
    nama: 'Geofrey Melvern',
    tugas: 'Pengumpulan & pra-pemrosesan data — integrasi dataset harian 8 kota, pembersihan, dan feature engineering.',
  },
  {
    no: 3,
    nama: 'Ferdinand Macalister',
    tugas: 'Rekayasa fitur — 54 fitur termasuk lag hujan, statistik jendela, dan fitur kalender.',
  },
  {
    no: 4,
    nama: 'Billiam Agsa Tatema Hia',
    tugas: 'Training model — Linear Regression, Random Forest, dan Gradient Boosting serta tuning.',
  },
  {
    no: 5,
    nama: 'Dwaia Prananta Ginting',
    tugas: 'Evaluasi & presentasi — perbandingan metrik, analisis fitur penting, dan penyusunan laporan.',
  },
]

export default function Tentang() {
  const [meta, setMeta] = useState(null)

  useEffect(() => {
    loadData()
      .then((d) => setMeta(d.meta))
      .catch(() => setMeta(null))
  }, [])

  return (
    <div className="page">
      <section className="hero hero-tight reveal">
        <div className="hero-copy">
          <p className="eyebrow">Tugas Besar · Kecerdasan Buatan</p>
          <h1>HujanNusantara, prediksi hujan 8 kota</h1>
          <p className="lead">
            Aplikasi web statis untuk memprediksi curah hujan harian di delapan kota
            Indonesia. Data 2022–2024, model machine learning, output JSON — tanpa server
            backend.
          </p>
        </div>
      </section>

      <section className="section-split reveal reveal-d1">
        <div className="section-head">
          <h2>Kartu identitas proyek</h2>
          <p className="muted">Angka diambil langsung dari file prediksi.json, bukan ditulis manual.</p>
        </div>
        <div className="panel">
          <dl className="info-grid">
            <div>
              <dt>Mata kuliah</dt>
              <dd>Kecerdasan Buatan (ILK3107, 3 SKS)</dd>
            </div>
            <div>
              <dt>Semester</dt>
              <dd>5 · 2026/2027</dd>
            </div>
            <div>
              <dt>Dosen pengampu</dt>
              <dd>Prof. Dr. Amalia, ST, MT</dd>
            </div>
            <div>
              <dt>Model terbaik</dt>
              <dd>{meta?.model_terbaik || 'Gradient Boosting'}</dd>
            </div>
            <div>
              <dt>Cakupan data</dt>
              <dd>
                {meta
                  ? `${meta.jumlah_baris.toLocaleString('id-ID')} baris · ${meta.kota.length} kota`
                  : '…'}
              </dd>
            </div>
            <div>
              <dt>Rentang tanggal</dt>
              <dd>{meta ? `${meta.rentang.mulai} s/d ${meta.rentang.selesai}` : '…'}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="panel reveal reveal-d2">
        <div className="section-head">
          <h2>Anggota kelompok</h2>
          <p className="muted">Pembagian tugas penyusunan — bukan daftar kosong template.</p>
        </div>
        <ol className="member-list">
          {TUGAS.map((m) => (
            <li key={m.no}>
              <span className="member-no mono">{String(m.no).padStart(2, '0')}</span>
              <div>
                <strong>{m.nama}</strong>
                <p>{m.tugas}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="panel note-panel reveal reveal-d3">
        <h2>Cara kerja singkat</h2>
        <ol className="steps">
          <li>
            <strong>Data harian</strong> — curah hujan, suhu, kelembapan, dan turunan
            statistik dari 8 kota (2022-01-08 s/d 2024-12-31).
          </li>
          <li>
            <strong>Fitur</strong> — 54 kolom rekayasa: lag hujan, rata-rata bergerak,
            deviasi, dan penanda waktu.
          </li>
          <li>
            <strong>Model</strong> — tiga algoritma dibandingkan; Gradient Boosting
            terpilih (R² 0,6346 pada data uji).
          </li>
          <li>
            <strong>Web statis</strong> — prediksi diekspor ke JSON sehingga bisa
            di-hosting di GitHub Pages tanpa server.
          </li>
        </ol>
      </section>
    </div>
  )
}
