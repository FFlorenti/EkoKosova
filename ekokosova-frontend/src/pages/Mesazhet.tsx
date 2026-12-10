import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Alert } from '../components/ui/Alert'
import { EmptyState } from '../components/ui/EmptyState'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { Spinner } from '../components/ui/Spinner'
import { useSession } from '../hooks/useSession'
import { errorMessage } from '../services/api'
import { deleteContactMessage, getContactMessages, MESSAGES_PAGE_SIZE } from '../services/contactService'
import type { ContactMessageDto } from '../types/contact'
import { formatDate } from '../utils/format'

export default function Mesazhet() {
  const user = useSession()

  return (
    <>
      <PageHeader
        eyebrow="Mesazhet"
        title="Mesazhet nga formulari i kontaktit"
        description="Lexoni mesazhet që qytetarët dhe institucionet kanë dërguar përmes faqes Kontakto."
      />

      <section className="container-page py-8 sm:py-10">
        {user?.role === 'Admin' ? (
          <MessageList />
        ) : (
          <EmptyState
            icon="shield"
            title="Vetëm për administratorë"
            text={user ? 'Llogaria juaj nuk ka qasje në këtë faqe.' : 'Kyçuni me llogari administratori për të vazhduar.'}
            action={
              <Link to={user ? '/' : '/kycu'} className="btn-primary">
                {user ? 'Kthehu në ballinë' : 'Kyçu'}
              </Link>
            }
          />
        )}
      </section>
    </>
  )
}

function MessageList() {
  const [messages, setMessages] = useState<ContactMessageDto[]>([])
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [error, setError] = useState('')
  const [hasMore, setHasMore] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [deletingId, setDeletingId] = useState('')
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    getContactMessages(page, controller.signal)
      .then((newMessages) => {
        setMessages((current) => {
          if (page === 1) return newMessages
          const known = new Set(current.map((message) => message.id))
          return [...current, ...newMessages.filter((message) => !known.has(message.id))]
        })
        setHasMore(newMessages.length === MESSAGES_PAGE_SIZE)
        setStatus('success')
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(errorMessage(err))
        setStatus('error')
      })

    return () => controller.abort()
  }, [page, attempt])

  function loadMore() {
    setStatus('loading')
    setPage(page + 1)
  }

  function retry() {
    setStatus('loading')
    setAttempt(attempt + 1)
  }

  async function handleDelete(message: ContactMessageDto) {
    if (!window.confirm(`Ta fshini mesazhin nga ${message.name}?`)) return

    setDeletingId(message.id)
    setDeleteError('')
    try {
      await deleteContactMessage(message.id)
      setMessages((current) => current.filter((item) => item.id !== message.id))
    } catch (err) {
      setDeleteError(errorMessage(err))
    } finally {
      setDeletingId('')
    }
  }

  if (status === 'loading' && messages.length === 0) {
    return (
      <div className="space-y-4" aria-busy="true">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="card h-36 animate-pulse bg-surface" />
        ))}
      </div>
    )
  }

  if (status === 'error' && messages.length === 0) {
    return (
      <EmptyState
        isError
        icon="alertCircle"
        title="Mesazhet nuk mund të ngarkohen"
        text={error}
        action={
          <button type="button" className="btn-secondary" onClick={retry}>
            <Icon name="refresh" className="size-4" />
            Provo përsëri
          </button>
        }
      />
    )
  }

  if (messages.length === 0) {
    return <EmptyState icon="inbox" title="Nuk ka mesazhe" text="Mesazhet nga faqja Kontakto shfaqen këtu." />
  }

  return (
    <div className="space-y-4">
      {deleteError && (
        <Alert type="error" title="Mesazhi nuk u fshi">
          {deleteError}
        </Alert>
      )}

      <ul className="space-y-4">
        {messages.map((message) => (
          <li key={message.id} className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold text-ink">{message.subject}</h2>
                <p className="mt-0.5 text-sm text-muted">
                  {message.name} ·{' '}
                  <a href={`mailto:${message.email}`} className="text-brand-700 hover:text-brand-800">
                    {message.email}
                  </a>{' '}
                  · <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
                </p>
              </div>
              <div className="flex gap-2">
                <a
                  href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                  className="btn-secondary"
                >
                  <Icon name="mail" className="size-4" />
                  Përgjigju
                </a>
                <button
                  type="button"
                  onClick={() => handleDelete(message)}
                  disabled={deletingId === message.id}
                  aria-label={`Fshij mesazhin nga ${message.name}`}
                  className="btn border border-red-200 bg-white text-red-700 hover:bg-red-50"
                >
                  {deletingId === message.id ? <Spinner /> : <Icon name="trash" className="size-4" />}
                  Fshij
                </button>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-ink/90">{message.message}</p>
          </li>
        ))}
      </ul>

      {(hasMore || status === 'error') && (
        <div className="flex flex-col items-center gap-4 pt-4">
          {status === 'error' && <Alert type="error">{error}</Alert>}
          <button
            type="button"
            className="btn-secondary"
            onClick={status === 'error' ? retry : loadMore}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? <Spinner /> : <Icon name="refresh" className="size-4" />}
            {status === 'loading' ? 'Duke ngarkuar…' : 'Shfaq më shumë'}
          </button>
        </div>
      )}
    </div>
  )
}
