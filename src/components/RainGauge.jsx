import { useEffect, useState } from 'react'

export default function RainGauge({ mm, level, max = 60 }) {
  const value = Number(mm) || 0
  const raw = (value / max) * 100
  const pct = Math.max(0, Math.min(100, raw))
  const minPct = value > 0 ? Math.max(pct, 6) : 0
  const [height, setHeight] = useState(0)

  useEffect(() => {
    setHeight(0)
    const id = requestAnimationFrame(() => {
      setHeight(minPct)
    })
    return () => cancelAnimationFrame(id)
  }, [minPct])

  return (
    <div className="gauge" aria-hidden="true">
      <div className="gauge-track">
        <div
          className={`gauge-fill gauge-${level}`}
          style={{ height: `${height}%` }}
        />
      </div>
      <div className="gauge-scale">
        <span>{max}</span>
        <span>{Math.round(max / 2)}</span>
        <span>0</span>
      </div>
    </div>
  )
}
