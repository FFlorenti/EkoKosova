import type { ReactNode } from 'react'

interface FormFieldProps {
  id: string
  label: string
  error?: string
  required?: boolean
  counter?: string
  children: ReactNode
}

export function FormField({ id, label, error, required, counter, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label} {required && <span className="text-red-600">*</span>}
      </label>

      {children}

      {(error || counter) && (
        <div className="flex items-start justify-between gap-3">
          <p id={`${id}-error`} className="field-error">
            {error}
          </p>
          {counter && <span className="field-hint shrink-0 tabular-nums">{counter}</span>}
        </div>
      )}
    </div>
  )
}
