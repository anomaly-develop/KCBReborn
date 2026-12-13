let cache = null

export async function loadData() {
  if (cache) return cache
  const base = import.meta.env.BASE_URL || '/'
  const res = await fetch(`${base}data/prediksi.json`)
  if (!res.ok) throw new Error(`Gagal memuat data (${res.status})`)
  cache = await res.json()
  return cache
}

export function riskLevel(mm, ambang) {
  const w = ambang?.waspada_maks ?? 50
  const n = ambang?.normal_maks ?? 20
  if (mm > w) return 'bahaya'
  if (mm > n) return 'waspada'
  return 'normal'
}

export const RISK_LABEL = {
  normal: 'Normal',
  waspada: 'Waspada',
  bahaya: 'Bahaya',
}

export function formatTanggal(iso) {
  if (!iso) return '—'
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function fiturLabel(raw) {
  return String(raw || '')
    .split('_')
    .map((w) => {
      if (w === 'rata') return 'rata-rata'
      if (w === 'maks') return 'maks'
      if (w === 'min') return 'min'
      if (w === 'std') return 'deviasi'
      if (w.startsWith('lag')) return `lag ${w.replace('lag', '')}`
      if (w.startsWith('dh')) return `Δ${w.slice(2)}`
      return w
    })
    .join(' ')
}
