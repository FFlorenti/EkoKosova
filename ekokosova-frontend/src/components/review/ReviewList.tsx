import { POLLUTION_TYPE_INFO } from '../../constants/reporting'
import { useReviewReports } from '../../hooks/useReviewReports'
import type { PollutionType, ReportDto, ReportStatus } from '../../types/report'
import { formatDate } from '../../utils/format'
import { filterBySearch } from '../../utils/search'
import { StatusBadge } from '../reports/badges'
import { Alert } from '../ui/Alert'
import { EmptyState } from '../ui/EmptyState'
import { Icon } from '../ui/Icon'
import { Spinner } from '../ui/Spinner'

interface ReviewListProps {
  status?: ReportStatus
  municipality?: string
  type?: PollutionType
  search: string
  onOpen: (report: ReportDto) => void
}

export function ReviewList({ status: reportStatus, municipality, type, search, onOpen }: ReviewListProps) {
  const { reports, status, error, hasMore, loadMore, retry } = useReviewReports(reportStatus, municipality, type)
  const visibleReports = filterBySearch(reports, search)

  if (status === 'loading' && reports.length === 0) {
    return <div className="card h-64 animate-pulse bg-surface" aria-busy="true" />
  }

  if (status === 'error' && reports.length === 0) {
    return (
      <EmptyState
        isError
        icon="alertCircle"
        title="Raportet nuk mund të ngarkohen"
        text={error}
        action={
          <button type="button" className="btn-secondary" onClick={retry}>
            <Icon name="refresh" className="size-4" />
            Provo përsëri
          </button>
        }
      />
    )
  }

  return (
    <>
      {visibleReports.length === 0 ? (
        <EmptyState icon="inbox" title="Nuk ka raporte këtu" text="Zgjidhni një status tjetër ose pastroni filtrat." />
      ) : (
        <ul className="card divide-y divide-line overflow-hidden">
          {visibleReports.map((report) => (
            <li key={report.id}>
              <button
                type="button"
                onClick={() => onOpen(report)}
                className="flex w-full flex-wrap items-center gap-4 p-4 text-left transition-colors hover:bg-surface sm:flex-nowrap"
              >
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${POLLUTION_TYPE_INFO[report.type].iconClass}`}
                >
                  <Icon name={POLLUTION_TYPE_INFO[report.type].icon} className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{report.title}</span>
                  <span className="block truncate text-sm text-muted">
                    {report.municipality} · {report.address} · {formatDate(report.createdAt)}
                  </span>
                </span>
                <StatusBadge status={report.status} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {(hasMore || status === 'error') && (
        <div className="mt-8 flex flex-col items-center gap-4">
          {status === 'error' && <Alert type="error">{error}</Alert>}
          <button
            type="button"
            className="btn-secondary"
            onClick={status === 'error' ? retry : loadMore}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? <Spinner /> : <Icon name="refresh" className="size-4" />}
            {status === 'loading' ? 'Duke ngarkuar…' : 'Shfaq më shumë raporte'}
          </button>
        </div>
      )}
    </>
  )
}
