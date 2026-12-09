import { useEffect, useRef, useState, type FormEvent } from 'react'
import { REPORT_RULES } from '../../constants/reporting'
import { errorMessage } from '../../services/api'
import { updateReport } from '../../services/reportService'
import type { ReportDto } from '../../types/report'
import { errorAttributes, validateReportDetails, type FormErrors, type ReportDetails } from '../../utils/validation'
import { Alert } from '../ui/Alert'
import { FormField } from '../ui/FormField'
import { Spinner } from '../ui/Spinner'

interface EditReportDialogProps {
  report: ReportDto
  onClose: () => void
  onSaved: (report: ReportDto) => void
}

export function EditReportDialog({ report, onClose, onSaved }: EditReportDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [values, setValues] = useState<ReportDetails>({ title: report.title, description: report.description })
  const [errors, setErrors] = useState<FormErrors<ReportDetails>>({})
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function updateField(field: keyof ReportDetails, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaveError('')

    const newErrors = validateReportDetails(values)
    setErrors(newErrors)

    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`edit-${firstInvalidField}`)?.focus()
      return
    }

    setSaving(true)
    try {
      onSaved(await updateReport(report.id, values.title.trim(), values.description.trim()))
    } catch (error) {
      setSaveError(errorMessage(error))
      setSaving(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(event) => {
        if (saving) event.preventDefault()
      }}
      aria-labelledby="edit-dialog-title"
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-white p-0 text-ink shadow-2xl"
    >
      <form noValidate onSubmit={handleSubmit} className="space-y-5 p-6">
        <h2 id="edit-dialog-title" className="text-xl font-bold tracking-tight">
          Ndrysho raportin
        </h2>

        <FormField
          id="edit-title"
          label="Titulli"
          required
          error={errors.title}
          counter={`${values.title.length}/${REPORT_RULES.titleMax}`}
        >
          <input
            id="edit-title"
            type="text"
            value={values.title}
            onChange={(event) => updateField('title', event.target.value)}
            maxLength={REPORT_RULES.titleMax}
            className="field-input"
            {...errorAttributes('edit-title', errors.title)}
          />
        </FormField>

        <FormField
          id="edit-description"
          label="Përshkrimi"
          required
          error={errors.description}
          counter={`${values.description.length}/${REPORT_RULES.descriptionMax}`}
        >
          <textarea
            id="edit-description"
            rows={6}
            value={values.description}
            onChange={(event) => updateField('description', event.target.value)}
            maxLength={REPORT_RULES.descriptionMax}
            className="field-input resize-y"
            {...errorAttributes('edit-description', errors.description)}
          />
        </FormField>

        {saveError && (
          <Alert type="error" title="Ndryshimet nuk u ruajtën">
            {saveError}
          </Alert>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} disabled={saving} className="btn-secondary">
            Anulo
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Spinner />}
            {saving ? 'Duke ruajtur…' : 'Ruaj ndryshimet'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
