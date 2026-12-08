import { useState } from 'react'
import { Link } from 'react-router'
import { REPORT_NEW_PATH } from '../../components/layout/navigation'
import { DeleteReportDialog } from '../../components/reports/DeleteReportDialog'
import { EditReportDialog } from '../../components/reports/EditReportDialog'
import { ReportCard, ReportCardSkeleton } from '../../components/reports/ReportCard'
import { ReportDetailsDialog } from '../../components/reports/ReportDetailsDialog'
import { StatusHistory } from '../../components/reports/StatusHistory'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon } from '../../components/ui/Icon'
import { PageHeader } from '../../components/ui/PageHeader'
import { useMyReports } from '../../hooks/useMyReports'
import type { ReportDto } from '../../types/report'

export default function RaportetEMia() {
  const { reports, status, error, retry, replaceReport, removeReport } = useMyReports()
  const [openedReport, setOpenedReport] = useState<ReportDto | null>(null)
  const [editedReport, setEditedReport] = useState<ReportDto | null>(null)
  const [deletedReport, setDeletedReport] = useState<ReportDto | null>(null)

  return (
    <>
      <PageHeader
        eyebrow="Raportet e mia"
        title="Raportet që i keni dërguar"
        description="Ndiqni statusin e secilit raport. Raportin mund ta ndryshoni ose ta fshini derisa nuk ka hyrë në shqyrtim."
        actions={
          <Link to={REPORT_NEW_PATH} className="btn-primary">
            <Icon name="send" className="size-4" />
            Raporto ndotje
          </Link>
        }
      />

      <section className="container-page py-8 sm:py-10">
        {status === 'loading' && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 3 }, (_, i) => (
              <ReportCardSkeleton key={i} />
            ))}
          </div>
        )}

        {status === 'loggedOut' && (
          <EmptyState
            icon="inbox"
            title="Duhet të kyçeni"
            text="Kyçuni në llogarinë tuaj për t'i parë raportet që i keni dërguar."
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
            title="Raportet nuk mund të ngarkohen"
            text={error}
            action={
              <button type="button" className="btn-secondary" onClick={retry}>
                <Icon name="refresh" className="size-4" />
                Provo përsëri
              </button>
            }
          />
        )}

        {status === 'success' && reports.length === 0 && (
          <EmptyState
            icon="inbox"
            title="Ende nuk keni dërguar asnjë raport"
            text="Raportet tuaja shfaqen këtu sapo t'i dërgoni."
          />
        )}

        {status === 'success' && reports.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reports.map((report) => (
              <ReportCard
                key={report.id}
                report={report}
                onOpen={setOpenedReport}
                actions={
                  report.status === 'Submitted' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditedReport(report)}
                        aria-label={`Ndrysho raportin: ${report.title}`}
                        className="btn-secondary flex-1"
                      >
                        Ndrysho
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletedReport(report)}
                        aria-label={`Fshij raportin: ${report.title}`}
                        className="btn flex-1 border border-red-200 bg-white text-red-700 hover:bg-red-50"
                      >
                        <Icon name="trash" className="size-4" />
                        Fshij
                      </button>
                    </>
                  )
                }
              />
            ))}
          </div>
        )}
      </section>

      <ReportDetailsDialog report={openedReport} onClose={() => setOpenedReport(null)}>
        {openedReport && <StatusHistory key={openedReport.id} reportId={openedReport.id} />}
      </ReportDetailsDialog>

      {editedReport && (
        <EditReportDialog
          report={editedReport}
          onClose={() => setEditedReport(null)}
          onSaved={(updated) => {
            replaceReport(updated)
            setEditedReport(null)
          }}
        />
      )}

      {deletedReport && (
        <DeleteReportDialog
          report={deletedReport}
          onClose={() => setDeletedReport(null)}
          onDeleted={(id) => {
            removeReport(id)
            setDeletedReport(null)
          }}
        />
      )}
    </>
  )
}
