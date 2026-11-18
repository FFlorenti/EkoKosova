import { POLLUTION_TYPE_INFO, REPORT_STATUS_INFO } from '../../constants/reporting'
import type { PollutionType, ReportStatus } from '../../types/report'
import { Icon } from '../ui/Icon'

const BADGE = 'inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset'

export function TypeBadge({ type }: { type: PollutionType }) {
  const info = POLLUTION_TYPE_INFO[type]

  return (
    <span className={`${BADGE} ${info.badgeClass}`}>
      <Icon name={info.icon} className="size-3.5" />
      {info.label}
    </span>
  )
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  const info = REPORT_STATUS_INFO[status]

  return (
    <span className={`${BADGE} ${info.badgeClass}`}>
      <span className={`size-1.5 rounded-full ${info.dotClass}`} aria-hidden="true" />
      <span className="sr-only">Statusi: </span>
      {info.label}
    </span>
  )
}
