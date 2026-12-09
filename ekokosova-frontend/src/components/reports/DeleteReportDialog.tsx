import { useEffect, useRef, useState } from 'react'
import { errorMessage } from '../../services/api'
import { deleteReport } from '../../services/reportService'
import type { ReportDto } from '../../types/report'
import { Alert } from '../ui/Alert'
import { Spinner } from '../ui/Spinner'

interface DeleteReportDialogProps {
  report: ReportDto
  onClose: () => void
  onDeleted: (id: string) => void
}

export function DeleteReportDialog({ report, onClose, onDeleted }: DeleteReportDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  async function handleDelete() {
    setDeleteError('')
    setDeleting(true)
    try {
      await deleteReport(report.id)
      onDeleted(report.id)
    } catch (error) {
      setDeleteError(errorMessage(error))
      setDeleting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        if (deleting) event.preventDefault()
      }}
      aria-labelledby="delete-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-ink shadow-2xl"
    >
      <div className="space-y-5 p-6">
        <div>
          <h2 id="delete-dialog-title" className="text-xl font-bold tracking-tight">
            Ta fshijmë raportin?
          </h2>
          <p className="mt-2 text-sm break-words text-muted">
            „{report.title}” dhe fotografitë e tij fshihen përgjithmonë.
          </p>
        </div>

        {deleteError && (
          <Alert type="error" title="Raporti nuk u fshi">
            {deleteError}
          </Alert>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={deleting} className="btn-secondary">
            Anulo
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="btn bg-red-600 text-white hover:bg-red-700"
          >
            {deleting && <Spinner />}
            {deleting ? 'Duke fshirë…' : 'Fshij raportin'}
          </button>
        </div>
      </div>
    </dialog>
  )
}
