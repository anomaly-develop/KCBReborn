import { RISK_LABEL } from '../data'

export default function RiskBadge({ level }) {
  const label = RISK_LABEL[level] || level
  return (
    <span className={`risk-badge risk-${level}`} role="status">
      {label}
    </span>
  )
}
