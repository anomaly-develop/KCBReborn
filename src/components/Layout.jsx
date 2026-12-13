import { NavLink, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { loadData } from '../data'

export default function Layout({ children }) {
  const [anggota, setAnggota] = useState([])

  useEffect(() => {
    loadData()
      .then((d) => setAnggota(d?.meta?.anggota || []))
      .catch(() => setAnggota([]))
  }, [])

  return (
    <div className="shell">
      <a className="skip-link" href="#konten">
        Lompat ke konten
      </a>
      <header className="nav glass">
        <div className="nav-inner">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 3c-2.8 3.6-6 7.2-6 11a6 6 0 0 0 12 0c0-3.8-3.2-7.4-6-11Z"
                  fill="currentColor"
                  opacity="0.9"
                />
              </svg>
            </span>
            <span className="brand-text">
              <strong>HujanNusantara</strong>
              <small>Prediksi curah hujan</small>
            </span>
          </Link>
          <nav aria-label="Navigasi utama">
            <NavLink to="/" end>
              Prediksi
            </NavLink>
            <NavLink to="/banding">Perbandingan</NavLink>
            <NavLink to="/tentang">Tentang</NavLink>
          </nav>
        </div>
      </header>

      <main id="konten" className="main">
        {children}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <strong>HujanNusantara</strong>
            <p>
              Tugas Besar Kecerdasan Buatan — prediksi curah hujan untuk mitigasi banjir.
              Data latihan 8 Jan 2022–31 Des 2024; angka 2025 ke atas tidak diprediksi.
            </p>
            <p className="footer-meta">
              © {new Date().getFullYear()} Kelompok HujanNusantara · ILK3107 · hosting
              GitHub Pages
            </p>
          </div>
          <div className="footer-team">
            <span className="caption">Kelompok</span>
            <ul>
              {anggota.length > 0 ? (
                anggota.map((n) => (
                  <li key={n}>{n}</li>
                ))
              ) : (
                <li className="muted">Nama anggota sedang dimuat dari data…</li>
              )}
            </ul>
          </div>
        </div>
      </footer>
    </div>
  )
}
