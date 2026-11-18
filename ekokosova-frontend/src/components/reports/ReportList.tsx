import { useState } from 'react'
import { Link } from 'react-router'
import { usePublicReports } from '../../hooks/usePublicReports'
import type { PollutionType, ReportDto } from '../../types/report'
import { REPORT_NEW_PATH } from '../layout/navigation'
import { Alert } from '../ui/Alert'
import { EmptyState } from '../ui/EmptyState'
import { Icon } from '../ui/Icon'
import { Spinner } from '../ui/Spinner'
import { ReportCard, ReportCardSkeleton } from './ReportCard'
import { ReportDetailsDialog } from './ReportDetailsDialog'

interface ReportListProps {
  pageSize: number
  municipality?: string
  type?: PollutionType
  search?: string
  showMoreButton?: boolean
  onClearFilters?: () => void
}

export function ReportList({
  pageSize,
  municipality,
  type,
  search = '',
  showMoreButton = false,
  onClearFilters,
}: ReportListProps) {
  const { reports, status, error, hasMore, loadMore, retry } = usePublicReports(municipality, type, pageSize)
  const [selectedReport, setSelectedReport] = useState<ReportDto | null>(null)

  const visibleReports = filterBySearch(reports, search)
  const hasFilters = Boolean(municipality || type || search)

  if (status === 'loading' && reports.length === 0) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {Array.from({ length: Math.min(pageSize, 6) }, (_, i) => (
          <ReportCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (status === 'error' && reports.length === 0) {
    return (
      <EmptyState
        isError
        icon="alertCircle"
        title="Raportimet nuk mund të ngarkohen"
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
      {showMoreButton && (
        <p className="mb-5 text-sm text-muted" aria-live="polite">
          {visibleReports.length} raporte
          {search && ` nga ${reports.length} të ngarkuara`}
        </p>
      )}

      {visibleReports.length === 0 ? (
        <EmptyState
          icon="inbox"
          title={hasFilters ? 'Asnjë raport nuk përputhet me filtrat' : 'Ende nuk ka raporte të verifikuara'}
          text={
            hasFilters
              ? 'Provoni një komunë ose lloj tjetër ndotjeje, ose pastroni filtrat.'
              : 'Raportet shfaqen këtu pasi administratorët i verifikojnë.'
          }
          action={
            hasFilters && onClearFilters ? (
              <button type="button" className="btn-secondary" onClick={onClearFilters}>
                Pastro filtrat
              </button>
            ) : (
              <Link to={REPORT_NEW_PATH} className="btn-primary">
                Raporto një ndotje
              </Link>
            )
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleReports.map((report) => (
            <ReportCard key={report.id} report={report} onOpen={setSelectedReport} />
          ))}
        </div>
      )}

      {showMoreButton && (hasMore || status === 'error') && (
        <div className="mt-10 flex flex-col items-center gap-4">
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

      <ReportDetailsDialog report={selectedReport} onClose={() => setSelectedReport(null)} />
    </>
  )
}

function filterBySearch(reports: ReportDto[], search: string) {
  const text = search.trim().toLowerCase()
  if (!text) return reports

  return reports.filter(
    (report) =>
      report.title.toLowerCase().includes(text) ||
      report.address.toLowerCase().includes(text) ||
      report.municipality.toLowerCase().includes(text),
  )
}
