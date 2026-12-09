import { useState } from 'react'
import { NEXT_STATUSES, REASON_MAX } from '../../constants/reporting'
import { errorMessage } from '../../services/api'
import { changeReportStatus } from '../../services/reviewService'
import type { ReportDto, ReportStatus } from '../../types/report'
import { errorAttributes } from '../../utils/validation'
import { Alert } from '../ui/Alert'
import { FormField } from '../ui/FormField'
import { Spinner } from '../ui/Spinner'

const ACTION_LABELS: Record<ReportStatus, string> = {
  Submitted: 'Dorëzo',
  UnderReview: 'Fillo shqyrtimin',
  Verified: 'Verifiko',
  Resolved: 'Shëno si të zgjidhur',
  Rejected: 'Refuzo',
}

interface ReviewActionsProps {
  report: ReportDto
  onChanged: (report: ReportDto) => void
}

export function ReviewActions({ report, onChanged }: ReviewActionsProps) {
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [saving, setSaving] = useState<ReportStatus | null>(null)
  const [saveError, setSaveError] = useState('')

  const nextStatuses = NEXT_STATUSES[report.status]
  if (nextStatuses.length === 0) return null

  const canReject = nextStatuses.includes('Rejected')

  async function handleChange(status: ReportStatus) {
    setSaveError('')
    if (status === 'Rejected' && !reason.trim()) {
      setReasonError('Shkruani arsyen e refuzimit.')
      document.getElementById('review-reason')?.focus()
      return
    }

    setSaving(status)
    try {
      onChanged(await changeReportStatus(report.id, status, reason.trim()))
    } catch (error) {
      setSaveError(errorMessage(error))
      setSaving(null)
    }
  }

  return (
    <section className="mt-6 space-y-4 border-t border-line pt-6">
      <h3 className="font-semibold">Vendimi</h3>

      <FormField
        id="review-reason"
        label={canReject ? 'Arsyeja (e detyrueshme për refuzim)' : 'Shënim (opsional)'}
        error={reasonError}
        counter={`${reason.length}/${REASON_MAX}`}
      >
        <textarea
          id="review-reason"
          rows={3}
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
            setReasonError('')
          }}
          maxLength={REASON_MAX}
          className="field-input resize-y"
          {...errorAttributes('review-reason', reasonError)}
        />
        <p className="field-hint">Qytetari e sheh këtë tekst në historikun e raportit.</p>
      </FormField>

      {saveError && (
        <Alert type="error" title="Statusi nuk u ndryshua">
          {saveError}
        </Alert>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        {nextStatuses.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => handleChange(status)}
            disabled={saving !== null}
            className={
              status === 'Rejected' ? 'btn border border-red-200 bg-white text-red-700 hover:bg-red-50' : 'btn-primary'
            }
          >
            {saving === status && <Spinner />}
            {ACTION_LABELS[status]}
          </button>
        ))}
      </div>
    </section>
  )
}
