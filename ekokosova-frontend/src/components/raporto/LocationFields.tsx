import { useState } from 'react'
import { MUNICIPALITIES } from '../../constants/municipalities'
import { errorAttributes, type FormErrors, type ReportFormValues } from '../../utils/validation'
import { FormField } from '../ui/FormField'
import { Icon } from '../ui/Icon'
import { Spinner } from '../ui/Spinner'

interface LocationFieldsProps {
  values: ReportFormValues
  errors: FormErrors<ReportFormValues>
  onChange: (field: keyof ReportFormValues, value: string) => void
}

export function LocationFields({ values, errors, onChange }: LocationFieldsProps) {
  const [locating, setLocating] = useState(false)
  const [message, setMessage] = useState('')

  function findMyLocation() {
    if (!navigator.geolocation) {
      setMessage('Shfletuesi juaj nuk e mbështet vendndodhjen. Shkruani koordinatat manualisht.')
      return
    }

    setLocating(true)
    setMessage('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange('latitude', position.coords.latitude.toFixed(6))
        onChange('longitude', position.coords.longitude.toFixed(6))
        setMessage('Vendndodhja u shtua.')
        setLocating(false)
      },
      () => {
        setMessage('Vendndodhja nuk u gjet. Mund ta shkruani adresën dhe koordinatat manualisht.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return (
    <fieldset className="space-y-5">
      <legend className="text-base font-semibold text-ink">Lokacioni</legend>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="report-municipality" label="Komuna" required error={errors.municipality}>
          <select
            id="report-municipality"
            value={values.municipality}
            onChange={(event) => onChange('municipality', event.target.value)}
            className="field-input"
            {...errorAttributes('report-municipality', errors.municipality)}
          >
            <option value="">Zgjidhni komunën</option>
            {MUNICIPALITIES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="report-address" label="Adresa" required error={errors.address}>
          <input
            id="report-address"
            type="text"
            value={values.address}
            onChange={(event) => onChange('address', event.target.value)}
            placeholder="Rruga, fshati ose një pikë e njohur"
            className="field-input"
            {...errorAttributes('report-address', errors.address)}
          />
        </FormField>
      </div>

      <div className="rounded-xl bg-surface p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-ink">Koordinatat (opsionale)</p>
            <p className="text-xs text-muted">Ndihmojnë institucionet ta gjejnë vendin më shpejt.</p>
          </div>
          <button type="button" onClick={findMyLocation} disabled={locating} className="btn-secondary">
            {locating ? <Spinner /> : <Icon name="crosshair" className="size-4" />}
            {locating ? 'Duke kërkuar…' : 'Përdor vendndodhjen time'}
          </button>
        </div>

        {message && (
          <p className="mt-3 text-sm text-muted" role="status">
            {message}
          </p>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <FormField id="report-latitude" label="Gjerësia (latitude)" error={errors.latitude}>
            <input
              id="report-latitude"
              type="text"
              inputMode="decimal"
              value={values.latitude}
              onChange={(event) => onChange('latitude', event.target.value)}
              placeholder="42.662900"
              className="field-input"
              {...errorAttributes('report-latitude', errors.latitude)}
            />
          </FormField>

          <FormField id="report-longitude" label="Gjatësia (longitude)" error={errors.longitude}>
            <input
              id="report-longitude"
              type="text"
              inputMode="decimal"
              value={values.longitude}
              onChange={(event) => onChange('longitude', event.target.value)}
              placeholder="21.165500"
              className="field-input"
              {...errorAttributes('report-longitude', errors.longitude)}
            />
          </FormField>
        </div>
      </div>
    </fieldset>
  )
}
