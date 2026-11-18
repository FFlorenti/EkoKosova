import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { REPORT_NEW_PATH } from '../components/layout/navigation'
import { Alert } from '../components/ui/Alert'
import { FormField } from '../components/ui/FormField'
import { Icon, type IconName } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { Spinner } from '../components/ui/Spinner'
import { errorMessage } from '../services/api'
import { sendContactMessage } from '../services/contactService'
import type { ContactMessage } from '../types/contact'
import { errorAttributes, validateContact, type FormErrors } from '../utils/validation'

const SUBJECTS = [
  'Pyetje e përgjithshme',
  'Pyetje për një raport',
  'Problem teknik me platformën',
  'Bashkëpunim me institucione ose OJQ',
  'Tjetër',
]

const INFO_CARDS: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'send',
    title: 'Për të raportuar një ndotje',
    text: 'Përdorni formularin e raportimit – raporti me foto dhe lokacion shkon drejt te administratorët.',
  },
  {
    icon: 'bell',
    title: 'Për statusin e raportit',
    text: 'Njoftimet për çdo ndryshim statusi vijnë automatikisht në aplikacion dhe me email.',
  },
  {
    icon: 'building',
    title: 'Institucione dhe OJQ',
    text: 'Komunat, ministria dhe organizatat mjedisore mund të na shkruajnë për bashkëpunim.',
  },
]

const EMPTY_FORM: ContactMessage = { name: '', email: '', subject: '', message: '' }

export default function Kontakto() {
  const [values, setValues] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors<ContactMessage>>({})
  const [sending, setSending] = useState(false)
  const [success, setSuccess] = useState(false)
  const [sendError, setSendError] = useState('')

  function updateField(field: keyof ContactMessage, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSuccess(false)
    setSendError('')

    const newErrors = validateContact(values)
    setErrors(newErrors)

    const firstInvalidField = Object.keys(newErrors)[0]
    if (firstInvalidField) {
      document.getElementById(`contact-${firstInvalidField}`)?.focus()
      return
    }

    setSending(true)
    try {
      await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject,
        message: values.message.trim(),
      })
      setValues(EMPTY_FORM)
      setSuccess(true)
    } catch (error) {
      setSendError(errorMessage(error))
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Kontakto"
        title="Na shkruani"
        description="Keni pyetje, sugjerime apo dëshironi të bashkëpunoni me EkoKosova? Plotësoni formularin dhe ekipi ynë do t’ju përgjigjet."
      />

      <section className="container-page grid gap-8 py-8 sm:py-10 lg:grid-cols-[1fr_1.6fr]">
        <aside className="space-y-4">
          {INFO_CARDS.map((card) => (
            <div key={card.title} className="card flex gap-4 p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <Icon name={card.icon} className="size-5" />
              </span>
              <div>
                <h2 className="font-semibold">{card.title}</h2>
                <p className="mt-1 text-sm text-muted">{card.text}</p>
              </div>
            </div>
          ))}

          <div className="rounded-2xl bg-brand-700 p-6 text-white">
            <h2 className="text-lg font-semibold">Keni parë një ndotje?</h2>
            <p className="mt-1 text-sm text-brand-50/90">Mos e dërgoni si mesazh – raportojeni që të trajtohet.</p>
            <Link to={REPORT_NEW_PATH} className="btn-light mt-4">
              Raporto ndotje
              <Icon name="arrowRight" className="size-4" />
            </Link>
          </div>

          <p className="flex items-center gap-2 px-1 text-sm text-muted">
            <Icon name="mapPin" className="size-4 text-brand-600" />
            Prishtinë, Kosovë
          </p>
        </aside>

        <form noValidate onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-8">
          <div>
            <h2 className="text-xl font-semibold">Formulari i kontaktit</h2>
            <p className="mt-1 text-sm text-muted">
              Fushat me <span className="text-red-600">*</span> janë të detyrueshme.
            </p>
          </div>

          {success && (
            <Alert type="success" title="Faleminderit!">
              Mesazhi u dërgua me sukses. Do t’ju përgjigjemi në email-in që keni shënuar.
            </Alert>
          )}
          {sendError && (
            <Alert type="error" title="Mesazhi nuk u dërgua">
              {sendError}
            </Alert>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="contact-name" label="Emri dhe mbiemri" required error={errors.name}>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                maxLength={100}
                value={values.name}
                onChange={(event) => updateField('name', event.target.value)}
                className="field-input"
                {...errorAttributes('contact-name', errors.name)}
              />
            </FormField>

            <FormField id="contact-email" label="Email" required error={errors.email}>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                placeholder="emri@shembull.com"
                value={values.email}
                onChange={(event) => updateField('email', event.target.value)}
                className="field-input"
                {...errorAttributes('contact-email', errors.email)}
              />
            </FormField>
          </div>

          <FormField id="contact-subject" label="Tema" required error={errors.subject}>
            <select
              id="contact-subject"
              value={values.subject}
              onChange={(event) => updateField('subject', event.target.value)}
              className="field-input"
              {...errorAttributes('contact-subject', errors.subject)}
            >
              <option value="">Zgjidhni temën</option>
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            id="contact-message"
            label="Mesazhi"
            required
            error={errors.message}
            counter={`${values.message.length}/2000`}
          >
            <textarea
              id="contact-message"
              rows={6}
              maxLength={2000}
              placeholder="Si mund t’ju ndihmojmë?"
              value={values.message}
              onChange={(event) => updateField('message', event.target.value)}
              className="field-input resize-y"
              {...errorAttributes('contact-message', errors.message)}
            />
          </FormField>

          <div className="flex justify-end border-t border-line pt-5">
            <button type="submit" disabled={sending} className="btn-primary w-full sm:w-auto">
              {sending ? <Spinner /> : <Icon name="mail" className="size-4" />}
              {sending ? 'Duke dërguar…' : 'Dërgo mesazhin'}
            </button>
          </div>
        </form>
      </section>
    </>
  )
}
