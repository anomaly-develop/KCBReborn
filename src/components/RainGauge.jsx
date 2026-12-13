export default function RainGauge({ mm, level, max = 100 }) {
  const pct = Math.max(0, Math.min(100, (Number(mm) / max) * 100))
  return (
    <div className="gauge" aria-hidden="true">
      <div className="gauge-track">
        <div
          className={`gauge-fill gauge-${level}`}
          style={{ height: `${pct}%` }}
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
