import { useState } from 'react'
import { Link } from 'react-router'
import { ReportDetailsDialog } from '../../components/reports/ReportDetailsDialog'
import { ReportFilters } from '../../components/reports/ReportFilters'
import { StatusHistory } from '../../components/reports/StatusHistory'
import { ReviewActions } from '../../components/review/ReviewActions'
import { ReviewList } from '../../components/review/ReviewList'
import { StatusTabs } from '../../components/review/StatusTabs'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon } from '../../components/ui/Icon'
import { PageHeader } from '../../components/ui/PageHeader'
import { useSession } from '../../hooks/useSession'
import { useStatusCounts } from '../../hooks/useStatusCounts'
import { isPollutionType, type ReportDto, type ReportStatus } from '../../types/report'

export default function Shqyrtimi() {
  const user = useSession()

  return (
    <>
      <PageHeader
        eyebrow="Shqyrtimi"
        title="Shqyrtimi i raporteve"
        description="Kontrolloni raportet e qytetarëve, verifikoni provat dhe përditësoni statusin."
        actions={
          user?.role === 'Admin' && (
            <Link to="/mesazhet" className="btn-secondary">
              <Icon name="mail" className="size-4" />
              Mesazhet
            </Link>
          )
        }
      />

      <section className="container-page space-y-6 py-8 sm:py-10">
        {user?.role === 'Admin' ? (
          <ReviewPanel />
        ) : (
          <EmptyState
            icon="shield"
            title="Vetëm për administratorë"
            text={user ? 'Llogaria juaj nuk ka qasje në këtë faqe.' : 'Kyçuni me llogari administratori për të vazhduar.'}
            action={
              <Link to={user ? '/' : '/kycu'} className="btn-primary">
                {user ? 'Kthehu në ballinë' : 'Kyçu'}
              </Link>
            }
          />
        )}
      </section>
    </>
  )
}

function ReviewPanel() {
  const [status, setStatus] = useState<ReportStatus | undefined>('Submitted')
  const [municipality, setMunicipality] = useState('')
  const [type, setType] = useState('')
  const [search, setSearch] = useState('')
  const [openedReport, setOpenedReport] = useState<ReportDto | null>(null)
  const [version, setVersion] = useState(0)
  const counts = useStatusCounts(version)

  function clearFilters() {
    setMunicipality('')
    setType('')
    setSearch('')
  }

  function handleChanged(report: ReportDto) {
    setOpenedReport(report)
    setVersion((current) => current + 1)
  }

  return (
    <>
      <StatusTabs value={status} counts={counts} onChange={setStatus} />

      <ReportFilters
        search={search}
        municipality={municipality}
        type={type}
        onSearchChange={setSearch}
        onMunicipalityChange={setMunicipality}
        onTypeChange={setType}
        onClear={clearFilters}
      />

      <ReviewList
        key={`${status}-${municipality}-${type}-${version}`}
        status={status}
        municipality={municipality || undefined}
        type={isPollutionType(type) ? type : undefined}
        search={search}
        onOpen={setOpenedReport}
      />

      <ReportDetailsDialog report={openedReport} onClose={() => setOpenedReport(null)}>
        {openedReport && (
          <div key={`${openedReport.id}-${openedReport.status}`}>
            <StatusHistory reportId={openedReport.id} />
            <ReviewActions report={openedReport} onChanged={handleChanged} />
          </div>
        )}
      </ReportDetailsDialog>
    </>
  )
}
