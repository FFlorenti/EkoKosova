import { REPORT_STATUS_INFO } from '../../constants/reporting'
import { REPORT_STATUSES, type ReportStatus } from '../../types/report'
import type { StatusCounts } from '../../types/review'

interface StatusTabsProps {
  value: ReportStatus | undefined
  counts: StatusCounts | null
  onChange: (status: ReportStatus | undefined) => void
}

export function StatusTabs({ value, counts, onChange }: StatusTabsProps) {
  const total = counts ? Object.values(counts).reduce((sum, count) => sum + count, 0) : undefined
  const tabs = [
    { status: undefined, label: 'Të gjitha', count: total },
    ...REPORT_STATUSES.map((status) => ({ status, label: REPORT_STATUS_INFO[status].label, count: counts?.[status] })),
  ]

  return (
    <div role="group" aria-label="Filtro sipas statusit" className="flex flex-wrap gap-2">
      {tabs.map((tab) => {
        const selected = tab.status === value

        return (
          <button
            key={tab.label}
            type="button"
            onClick={() => onChange(tab.status)}
            aria-pressed={selected}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              selected
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-line bg-white text-ink hover:border-brand-300 hover:bg-brand-50'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && <span className="ml-2 tabular-nums opacity-75">{tab.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
