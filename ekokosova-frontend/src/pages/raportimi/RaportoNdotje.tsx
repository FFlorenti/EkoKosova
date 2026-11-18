import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ImagePicker } from '../../components/raporto/ImagePicker'
import { LocationFields } from '../../components/raporto/LocationFields'
import { SubmitSuccess } from '../../components/raporto/SubmitSuccess'
import { TypePicker } from '../../components/raporto/TypePicker'
import { Alert } from '../../components/ui/Alert'
import { FormField } from '../../components/ui/FormField'
import { Icon } from '../../components/ui/Icon'
import { PageHeader } from '../../components/ui/PageHeader'
import { Spinner } from '../../components/ui/Spinner'
import { REPORT_RULES } from '../../constants/reporting'
import { ApiError, errorMessage, isLoggedIn } from '../../services/api'
import { submitReport } from '../../services/reportService'
import type { PollutionType, ReportDto } from '../../types/report'
import { errorAttributes, validateReport, type FormErrors, type ReportFormValues } from '../../utils/validation'

const EMPTY_FORM: ReportFormValues = {
  type: '',
  title: '',
  description: '',
  municipality: '',
  address: '',
  latitude: '',
  longitude: '',
}

export default function RaportoNdotje() {
  const [values, setValues] = useState(EMPTY_FORM)
  const [images, setImages] = useState<File[]>([])
  const [errors, setErrors] = useState<FormErrors<ReportFormValues>>({})
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [createdReport, setCreatedReport] = useState<ReportDto | null>(null)

  function updateField(field: keyof ReportFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSendError('')

    const newErrors = validateReport(values)
    setErrors(newErrors)

    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`report-${firstInvalidField}`)?.focus()
      return
    }

    setSending(true)
    try {
      const report = await submitReport({
        type: values.type as PollutionType,
        title: values.title.trim(),
        description: values.description.trim(),
        municipality: values.municipality,
        address: values.address.trim(),
        latitude: values.latitude ? Number(values.latitude) : null,
        longitude: values.longitude ? Number(values.longitude) : null,
        images,
      })
      setCreatedReport(report)
      setValues(EMPTY_FORM)
      setImages([])
      window.scrollTo({ top: 0 })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setSendError('Për ta dërguar raportin duhet të jeni të kyçur në llogarinë tuaj.')
      } else {
        setSendError(errorMessage(error))
      }
    } finally {
      setSending(false)
    }
  }

  if (createdReport) {
    return <SubmitSuccess report={createdReport} onNewReport={() => setCreatedReport(null)} />
  }

  return (
    <>
      <PageHeader
        eyebrow="Raporto ndotje"
        title="Raportoni një ndotje ambientale"
        description="Plotësoni formularin më poshtë. Raporti shqyrtohet nga administratorët dhe ju njoftoheni për çdo ndryshim statusi."
      />

      <section className="container-page py-8 sm:py-10">
        <div className="mx-auto max-w-3xl space-y-4">
          {!isLoggedIn() && (
            <Alert type="info" title="Kërkohet llogari">
              Raportet dorëzohen nga qytetarë të regjistruar. Kyçuni në llogarinë tuaj përpara se ta dërgoni
              formularin.
            </Alert>
          )}

          <form noValidate onSubmit={handleSubmit} className="card space-y-8 p-5 sm:p-8">
            <TypePicker value={values.type} error={errors.type} onChange={(value) => updateField('type', value)} />

            <div className="space-y-5">
              <FormField
                id="report-title"
                label="Titulli"
                required
                error={errors.title}
                counter={`${values.title.length}/${REPORT_RULES.titleMax}`}
              >
                <input
                  id="report-title"
                  type="text"
                  value={values.title}
                  onChange={(event) => updateField('title', event.target.value)}
                  maxLength={REPORT_RULES.titleMax}
                  placeholder="p.sh. Mbeturina të hedhura pranë lumit"
                  className="field-input"
                  {...errorAttributes('report-title', errors.title)}
                />
              </FormField>

              <FormField
                id="report-description"
                label="Përshkrimi"
                required
                error={errors.description}
                counter={`${values.description.length}/${REPORT_RULES.descriptionMax}`}
              >
                <textarea
                  id="report-description"
                  rows={5}
                  value={values.description}
                  onChange={(event) => updateField('description', event.target.value)}
                  maxLength={REPORT_RULES.descriptionMax}
                  placeholder="Çka keni vërejtur, sa kohë zgjat problemi, a rrezikon shëndetin…"
                  className="field-input resize-y"
                  {...errorAttributes('report-description', errors.description)}
                />
              </FormField>
            </div>

            <LocationFields values={values} errors={errors} onChange={updateField} />

            <ImagePicker images={images} onChange={setImages} />

            {sendError && (
              <Alert type="error" title="Raporti nuk u dërgua">
                {sendError}
              </Alert>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-end">
              <Link to="/raportimet" className="btn-secondary">
                Anulo
              </Link>
              <button type="submit" disabled={sending} className="btn-primary">
                {sending ? <Spinner /> : <Icon name="send" className="size-4" />}
                {sending ? 'Duke dërguar…' : 'Dërgo raportin'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  )
}
