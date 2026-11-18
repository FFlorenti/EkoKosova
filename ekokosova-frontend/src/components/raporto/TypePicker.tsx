import { POLLUTION_TYPE_INFO } from '../../constants/reporting'
import { POLLUTION_TYPES } from '../../types/report'
import { Icon } from '../ui/Icon'

interface TypePickerProps {
  value: string
  error?: string
  onChange: (value: string) => void
}

export function TypePicker({ value, error, onChange }: TypePickerProps) {
  return (
    <fieldset aria-describedby={error ? 'report-type-error' : undefined}>
      <legend className="field-label">
        Lloji i ndotjes <span className="text-red-600">*</span>
      </legend>

      <div id="report-type" tabIndex={-1} className="mt-1 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {POLLUTION_TYPES.map((type) => {
          const selected = value === type

          return (
            <label
              key={type}
              className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-3 text-sm font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-600 ${
                selected ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-line text-ink hover:border-brand-300'
              }`}
            >
              <input
                type="radio"
                name="type"
                value={type}
                checked={selected}
                onChange={() => onChange(type)}
                className="sr-only"
              />
              <Icon name={POLLUTION_TYPE_INFO[type].icon} className="size-6" />
              {POLLUTION_TYPE_INFO[type].label}
            </label>
          )
        })}
      </div>

      {error && (
        <p id="report-type-error" className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  )
}
