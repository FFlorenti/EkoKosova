import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Alert } from '../components/ui/Alert'
import { FormField } from '../components/ui/FormField'
import { Icon } from '../components/ui/Icon'
import { useSession } from '../hooks/useSession'
import { Spinner } from '../components/ui/Spinner'
import { errorMessage } from '../services/api'
import { register } from '../services/authService'
import type { SignUpValues } from '../types/auth'
import { errorAttributes, validateSignUp, type FormErrors } from '../utils/validation'

const EMPTY_FORM: SignUpValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
}

export default function Regjistrohu() {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors<SignUpValues>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const navigate = useNavigate()
  const user = useSession()

  function updateField<K extends keyof SignUpValues>(field: K, value: SignUpValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSendError('')

    const newErrors = validateSignUp(values)
    setErrors(newErrors)

    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`signup-${firstInvalidField}`)?.focus()
      return
    }

    setSending(true)
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      })
      navigate('/', { replace: true })
    } catch (error) {
      setSendError(errorMessage(error))
      setSending(false)
    }
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return (
    <section className="bg-surface py-10 sm:py-16">
      <div className="container-page flex justify-center">
        <form noValidate onSubmit={handleSubmit} className="card w-full max-w-md space-y-5 p-6 sm:p-8">
          <div className="text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
              <Icon name="leaf" className="size-6" />
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight">Krijo llogarinë</h1>
            <p className="mt-1 text-sm text-muted">Regjistrohuni në EkoKosova dhe ndiqni raportimet tuaja.</p>
          </div>

          {sendError && (
            <Alert type="error" title="Regjistrimi nuk u krye">
              {sendError}
            </Alert>
          )}

          <FormField id="signup-name" label="Emri dhe mbiemri" required error={errors.name}>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              maxLength={100}
              value={values.name}
              onChange={(event) => updateField('name', event.target.value)}
              className="field-input"
              {...errorAttributes('signup-name', errors.name)}
            />
          </FormField>

          <FormField id="signup-email" label="Email" required error={errors.email}>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="emri@shembull.com"
              value={values.email}
              onChange={(event) => updateField('email', event.target.value)}
              className="field-input"
              {...errorAttributes('signup-email', errors.email)}
            />
          </FormField>

          <FormField id="signup-password" label="Fjalëkalimi" required error={errors.password}>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={values.password}
                onChange={(event) => updateField('password', event.target.value)}
                className="field-input pr-20"
                {...errorAttributes('signup-password', errors.password)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute inset-y-0 right-0 px-3.5 text-sm font-medium text-brand-700 hover:text-brand-800"
                aria-controls="signup-password"
              >
                {showPassword ? 'Fshih' : 'Shfaq'}
              </button>
            </div>
            {!errors.password && (
              <p className="field-hint">Të paktën 8 karaktere, me shkronja të mëdha e të vogla, numër dhe simbol.</p>
            )}
          </FormField>

          <FormField
            id="signup-confirmPassword"
            label="Konfirmo fjalëkalimin"
            required
            error={errors.confirmPassword}
          >
            <input
              id="signup-confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={(event) => updateField('confirmPassword', event.target.value)}
              className="field-input"
              {...errorAttributes('signup-confirmPassword', errors.confirmPassword)}
            />
          </FormField>

          <div>
            <label htmlFor="signup-acceptTerms" className="flex items-start gap-3 text-sm text-ink">
              <input
                id="signup-acceptTerms"
                type="checkbox"
                checked={values.acceptTerms}
                onChange={(event) => updateField('acceptTerms', event.target.checked)}
                className="mt-0.5 size-4 shrink-0 accent-brand-600"
                {...errorAttributes('signup-acceptTerms', errors.acceptTerms)}
              />
              <span>
                Pranoj kushtet e përdorimit dhe politikën e privatësisë. <span className="text-red-600">*</span>
              </span>
            </label>
            {errors.acceptTerms && (
              <p id="signup-acceptTerms-error" className="field-error">
                {errors.acceptTerms}
              </p>
            )}
          </div>

          <button type="submit" disabled={sending} className="btn-primary w-full">
            {sending ? <Spinner /> : null}
            {sending ? 'Duke u regjistruar…' : 'Regjistrohu'}
            {!sending && <Icon name="arrowRight" className="size-4" />}
          </button>

          <p className="text-center text-sm text-muted">
            Keni llogari?{' '}
            <Link to="/kycu" className="font-semibold text-brand-700 hover:text-brand-800">
              Kyçuni
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}
