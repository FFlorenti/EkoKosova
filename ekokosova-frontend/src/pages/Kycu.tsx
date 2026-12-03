import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { Alert } from '../components/ui/Alert'
import { FormField } from '../components/ui/FormField'
import { Icon } from '../components/ui/Icon'
import { useSession } from '../hooks/useSession'
import { Spinner } from '../components/ui/Spinner'
import { errorMessage } from '../services/api'
import { login } from '../services/authService'
import type { LoginValues } from '../types/auth'
import { errorAttributes, validateLogin, type FormErrors } from '../utils/validation'

const EMPTY_FORM: LoginValues = { email: '', password: '' }

export default function Kycu() {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors<LoginValues>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const navigate = useNavigate()
  const user = useSession()

  function updateField(field: keyof LoginValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSendError('')

    const newErrors = validateLogin(values)
    setErrors(newErrors)

    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`login-${firstInvalidField}`)?.focus()
      return
    }

    setSending(true)
    try {
      await login({ email: values.email.trim(), password: values.password })
      navigate('/', { replace: true })
    } catch (error) {
      setSendError(errorMessage(error))
      setValues((current) => ({ ...current, password: '' }))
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
            <h1 className="mt-4 text-2xl font-bold tracking-tight">Kyçuni</h1>
            <p className="mt-1 text-sm text-muted">Hyni në llogarinë tuaj në EkoKosova.</p>
          </div>

          {sendError && (
            <Alert type="error" title="Kyçja nuk u krye">
              {sendError}
            </Alert>
          )}

          <FormField id="login-email" label="Email" required error={errors.email}>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="emri@shembull.com"
              value={values.email}
              onChange={(event) => updateField('email', event.target.value)}
              className="field-input"
              {...errorAttributes('login-email', errors.email)}
            />
          </FormField>

          <FormField id="login-password" label="Fjalëkalimi" required error={errors.password}>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={values.password}
                onChange={(event) => updateField('password', event.target.value)}
                className="field-input pr-20"
                {...errorAttributes('login-password', errors.password)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute inset-y-0 right-0 px-3.5 text-sm font-medium text-brand-700 hover:text-brand-800"
                aria-controls="login-password"
              >
                {showPassword ? 'Fshih' : 'Shfaq'}
              </button>
            </div>
          </FormField>

          <button type="submit" disabled={sending} className="btn-primary w-full">
            {sending ? <Spinner /> : null}
            {sending ? 'Duke u kyçur…' : 'Kyçu'}
            {!sending && <Icon name="arrowRight" className="size-4" />}
          </button>

          <p className="text-center text-sm text-muted">
            Nuk keni llogari?{' '}
            <Link to="/regjistrohu" className="font-semibold text-brand-700 hover:text-brand-800">
              Regjistrohuni
            </Link>
          </p>
        </form>
      </div>
    </section>
  )
}
