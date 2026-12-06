import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Alert } from '../components/ui/Alert'
import { EmptyState } from '../components/ui/EmptyState'
import { FormField } from '../components/ui/FormField'
import { PageHeader } from '../components/ui/PageHeader'
import { Spinner } from '../components/ui/Spinner'
import { useSession } from '../hooks/useSession'
import { errorMessage } from '../services/api'
import { changePassword, updateName } from '../services/authService'
import type { PasswordChangeValues, SessionUser } from '../types/auth'
import { errorAttributes, validateName, validatePasswordChange, type FormErrors } from '../utils/validation'

const EMPTY_PASSWORDS: PasswordChangeValues = { currentPassword: '', newPassword: '', confirmPassword: '' }

const PASSWORD_FIELDS: { field: keyof PasswordChangeValues; label: string; autoComplete: string }[] = [
  { field: 'currentPassword', label: 'Fjalëkalimi aktual', autoComplete: 'current-password' },
  { field: 'newPassword', label: 'Fjalëkalimi i ri', autoComplete: 'new-password' },
  { field: 'confirmPassword', label: 'Konfirmo fjalëkalimin e ri', autoComplete: 'new-password' },
]

export default function Profili() {
  const user = useSession()

  return (
    <>
      <PageHeader
        eyebrow="Profili im"
        title="Të dhënat e llogarisë"
        description="Ndryshoni emrin që shfaqet në llogarinë tuaj ose fjalëkalimin për kyçje."
      />

      <section className="container-page py-8 sm:py-10">
        {user ? (
          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            <NameCard key={user.id} user={user} />
            <PasswordCard />
          </div>
        ) : (
          <EmptyState
            icon="inbox"
            title="Duhet të kyçeni"
            text="Kyçuni në llogarinë tuaj për ta parë profilin."
            action={
              <Link to="/kycu" className="btn-primary">
                Kyçu
              </Link>
            }
          />
        )}
      </section>
    </>
  )
}

function NameCard({ user }: { user: SessionUser }) {
  const [name, setName] = useState(user.name)
  const [error, setError] = useState<string>()
  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [sendError, setSendError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSuccess(false)
    setSendError('')

    const newError = validateName(name)
    setError(newError)
    if (newError) {
      document.getElementById('profile-name')?.focus()
      return
    }

    setSending(true)
    try {
      await updateName(name.trim())
      setSuccess(true)
    } catch (err) {
      setSendError(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-8">
      <div>
        <h2 className="text-xl font-semibold">Të dhënat personale</h2>
        <p className="mt-1 text-sm text-muted">Emri shfaqet në panelin tuaj.</p>
      </div>

      {success && (
        <Alert type="success" title="U ruajt!">
          Emri u ndryshua me sukses.
        </Alert>
      )}
      {sendError && (
        <Alert type="error" title="Emri nuk u ndryshua">
          {sendError}
        </Alert>
      )}

      <FormField id="profile-name" label="Emri dhe mbiemri" required error={error}>
        <input
          id="profile-name"
          type="text"
          autoComplete="name"
          maxLength={100}
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setError(undefined)
            setSuccess(false)
          }}
          className="field-input"
          {...errorAttributes('profile-name', error)}
        />
      </FormField>

      <FormField id="profile-email" label="Email">
        <input id="profile-email" type="email" value={user.email} disabled className="field-input bg-surface text-muted" />
      </FormField>

      <div className="flex justify-end border-t border-line pt-5">
        <button
          type="submit"
          disabled={sending || name.trim() === user.name}
          className="btn-primary w-full sm:w-auto"
        >
          {sending && <Spinner />}
          {sending ? 'Duke ruajtur…' : 'Ruaj emrin'}
        </button>
      </div>
    </form>
  )
}

function PasswordCard() {
  const [values, setValues] = useState(EMPTY_PASSWORDS)
  const [errors, setErrors] = useState<FormErrors<PasswordChangeValues>>({})
  const [showPasswords, setShowPasswords] = useState(false)
  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [sendError, setSendError] = useState('')

  function updateField(field: keyof PasswordChangeValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setSuccess(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSuccess(false)
    setSendError('')

    const newErrors = validatePasswordChange(values)
    setErrors(newErrors)

    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`profile-${firstInvalidField}`)?.focus()
      return
    }

    setSending(true)
    try {
      await changePassword(values.currentPassword, values.newPassword)
      setValues(EMPTY_PASSWORDS)
      setSuccess(true)
    } catch (err) {
      setSendError(errorMessage(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Ndrysho fjalëkalimin</h2>
          <p className="mt-1 text-sm text-muted">
            Të paktën 8 karaktere, me shkronja të mëdha e të vogla, numër dhe simbol.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowPasswords((value) => !value)}
          className="shrink-0 text-sm font-medium text-brand-700 hover:text-brand-800"
        >
          {showPasswords ? 'Fshih' : 'Shfaq'}
        </button>
      </div>

      {success && (
        <Alert type="success" title="U ruajt!">
          Fjalëkalimi u ndryshua me sukses.
        </Alert>
      )}
      {sendError && (
        <Alert type="error" title="Fjalëkalimi nuk u ndryshua">
          {sendError}
        </Alert>
      )}

      {PASSWORD_FIELDS.map(({ field, label, autoComplete }) => (
        <FormField key={field} id={`profile-${field}`} label={label} required error={errors[field]}>
          <input
            id={`profile-${field}`}
            type={showPasswords ? 'text' : 'password'}
            autoComplete={autoComplete}
            value={values[field]}
            onChange={(event) => updateField(field, event.target.value)}
            className="field-input"
            {...errorAttributes(`profile-${field}`, errors[field])}
          />
        </FormField>
      ))}

      <div className="flex justify-end border-t border-line pt-5">
        <button type="submit" disabled={sending} className="btn-primary w-full sm:w-auto">
          {sending && <Spinner />}
          {sending ? 'Duke ruajtur…' : 'Ndrysho fjalëkalimin'}
        </button>
      </div>
    </form>
  )
}
