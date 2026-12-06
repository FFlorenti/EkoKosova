import AdminPaneli from './AdminPaneli'
import { useState } from 'react'
import { Link } from 'react-router'
import { MY_REPORTS_PATH, REPORT_NEW_PATH } from '../components/layout/navigation'
import { ReportDetailsDialog } from '../components/reports/ReportDetailsDialog'
import { StatusBadge, TypeBadge } from '../components/reports/badges'
import { EmptyState } from '../components/ui/EmptyState'
import { Icon, type IconName } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { POLLUTION_TYPE_INFO, REPORT_STATUS_INFO } from '../constants/reporting'
import { useMyReports } from '../hooks/useMyReports'
import { useSession } from '../hooks/useSession'
import { POLLUTION_TYPES, REPORT_STATUSES, type ReportDto } from '../types/report'
import { formatDate } from '../utils/format'

const RECENT_COUNT = 5

function UserPaneli() {
  const user = useSession()
  const { reports, status, error, retry } = useMyReports()
  const [openedReport, setOpenedReport] = useState<ReportDto | null>(null)

  const firstName = user?.name.split(' ')[0]
  const total = reports.length
  const countStatus = (...statuses: ReportDto['status'][]) =>
    reports.filter((report) => statuses.includes(report.status)).length

  const stats: { icon: IconName; label: string; value: number; iconClass: string }[] = [
    { icon: 'fileText', label: 'Gjithsej raporte', value: total, iconClass: 'bg-brand-100 text-brand-700' },
    {
      icon: 'clock',
      label: 'Në pritje',
      value: countStatus('Submitted', 'UnderReview'),
      iconClass: 'bg-amber-100 text-amber-700',
    },
    { icon: 'shield', label: 'Verifikuar', value: countStatus('Verified'), iconClass: 'bg-brand-100 text-brand-700' },
    { icon: 'checkCircle', label: 'Zgjidhur', value: countStatus('Resolved'), iconClass: 'bg-teal-100 text-teal-700' },
  ]

  const recent = [...reports]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, RECENT_COUNT)

  return (
    <>
      <PageHeader
        eyebrow="Paneli"
        title={firstName ? `Mirë se vini, ${firstName}` : 'Paneli juaj'}
        description="Një pasqyrë e shpejtë e raporteve që keni dërguar dhe e statusit të tyre."
        actions={
          <>
            <Link to="/profili" className="btn-secondary">
              Profili im
            </Link>
            <Link to={REPORT_NEW_PATH} className="btn-primary">
              <Icon name="send" className="size-4" />
              Raporto ndotje
            </Link>
          </>
        }
      />

      <section className="container-page space-y-8 py-8 sm:py-10">
        {status === 'loggedOut' && (
          <EmptyState
            icon="inbox"
            title="Duhet të kyçeni"
            text="Kyçuni në llogarinë tuaj për ta parë panelin."
            action={
              <Link to="/kycu" className="btn-primary">
                Kyçu
              </Link>
            }
          />
        )}

        {status === 'error' && (
          <EmptyState
            isError
            icon="alertCircle"
            title="Paneli nuk mund të ngarkohet"
            text={error}
            action={
              <button type="button" className="btn-secondary" onClick={retry}>
                <Icon name="refresh" className="size-4" />
                Provo përsëri
              </button>
            }
          />
        )}

        {status === 'loading' && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-busy="true">
            {stats.map((stat) => (
              <div key={stat.label} className="card h-28 animate-pulse bg-surface" />
            ))}
          </div>
        )}

        {status === 'success' && (
          <>
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="card flex items-center gap-4 p-5">
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}>
                    <Icon name={stat.icon} className="size-5" />
                  </span>
                  <div className="flex flex-col">
                    <dt className="text-sm text-muted">{stat.label}</dt>
                    <dd className="order-first text-2xl font-bold tracking-tight text-ink">{stat.value}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
              <div className="card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold">Raportet e fundit</h2>
                  {total > 0 && (
                    <Link
                      to={MY_REPORTS_PATH}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
                    >
                      Shiko të gjitha
                      <Icon name="arrowRight" className="size-4" />
                    </Link>
                  )}
                </div>

                {total === 0 ? (
                  <div className="mt-5">
                    <EmptyState
                      icon="inbox"
                      title="Ende nuk keni dërguar asnjë raport"
                      text="Keni parë një ndotje? Raportojeni dhe ndiqni statusin këtu."
                      action={
                        <Link to={REPORT_NEW_PATH} className="btn-primary">
                          <Icon name="send" className="size-4" />
                          Raporto ndotje
                        </Link>
                      }
                    />
                  </div>
                ) : (
                  <ul className="mt-4 divide-y divide-line">
                    {recent.map((report) => (
                      <li key={report.id}>
                        <button
                          type="button"
                          onClick={() => setOpenedReport(report)}
                          className="flex w-full items-center gap-4 rounded-xl px-2 py-3 text-left transition-colors hover:bg-surface"
                        >
                          <span
                            className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${POLLUTION_TYPE_INFO[report.type].iconClass}`}
                          >
                            <Icon name={POLLUTION_TYPE_INFO[report.type].icon} className="size-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium text-ink">{report.title}</span>
                            <span className="block truncate text-sm text-muted">
                              {report.municipality} · {formatDate(report.createdAt)}
                            </span>
                          </span>
                          <StatusBadge status={report.status} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-6">
                <div className="card p-5 sm:p-6">
                  <h2 className="text-lg font-semibold">Sipas statusit</h2>
                  <ul className="mt-4 space-y-3">
                    {REPORT_STATUSES.map((reportStatus) => {
                      const count = countStatus(reportStatus)
                      const percent = total ? Math.round((count / total) * 100) : 0
                      return (
                        <li key={reportStatus}>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-ink">{REPORT_STATUS_INFO[reportStatus].label}</span>
                            <span className="font-medium tabular-nums text-muted">{count}</span>
                          </div>
                          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface">
                            <div
                              className={`h-full rounded-full ${REPORT_STATUS_INFO[reportStatus].dotClass}`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>

                <div className="card p-5 sm:p-6">
                  <h2 className="text-lg font-semibold">Sipas llojit</h2>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {POLLUTION_TYPES.map((type) => (
                      <li key={type} className="flex items-center gap-2">
                        <TypeBadge type={type} />
                        <span className="text-sm font-medium tabular-nums text-muted">
                          {reports.filter((report) => report.type === type).length}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}
      </section>

      <ReportDetailsDialog report={openedReport} onClose={() => setOpenedReport(null)} />
    </>
  )
}

export default function Paneli() {
  const user = useSession()
  return user?.role === 'Admin' ? <AdminPaneli /> : <UserPaneli />
}
