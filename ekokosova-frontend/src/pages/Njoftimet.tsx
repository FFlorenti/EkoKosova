import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { MY_REPORTS_PATH } from '../components/layout/navigation'
import { StatusBadge } from '../components/reports/badges'
import { Alert } from '../components/ui/Alert'
import { EmptyState } from '../components/ui/EmptyState'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { Spinner } from '../components/ui/Spinner'
import { useSession } from '../hooks/useSession'
import { errorMessage } from '../services/api'
import {
  getNotifications,
  NOTIFICATIONS_PAGE_SIZE,
  readLastSeen,
  saveLastSeen,
} from '../services/notificationService'
import type { Notification } from '../types/notification'
import { formatDate } from '../utils/format'

export default function Njoftimet() {
  const user = useSession()

  return (
    <>
      <PageHeader
        eyebrow="Njoftimet"
        title="Të gjitha njoftimet"
        description="Çdo ndryshim statusi në raportet tuaja, nga më i riu te më i vjetri."
      />

      <section className="container-page py-8 sm:py-10">
        {user ? (
          <NotificationList key={user.id} userId={user.id} />
        ) : (
          <EmptyState
            icon="bell"
            title="Duhet të kyçeni"
            text="Kyçuni në llogarinë tuaj për t'i parë njoftimet."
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

function NotificationList({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [error, setError] = useState('')
  const [hasMore, setHasMore] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [seenBefore] = useState(() => readLastSeen(userId))

  useEffect(() => {
    const controller = new AbortController()

    getNotifications(controller.signal, page)
      .then((newNotifications) => {
        setNotifications((current) => {
          if (page === 1) return newNotifications
          const known = new Set(current.map((notification) => notification.id))
          return [...current, ...newNotifications.filter((notification) => !known.has(notification.id))]
        })
        setHasMore(newNotifications.length === NOTIFICATIONS_PAGE_SIZE)
        setStatus('success')
        if (page === 1 && newNotifications[0]) saveLastSeen(userId, newNotifications[0].createdAt)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        setError(errorMessage(err))
        setStatus('error')
      })

    return () => controller.abort()
  }, [userId, page, attempt])

  function loadMore() {
    setStatus('loading')
    setPage(page + 1)
  }

  function retry() {
    setStatus('loading')
    setAttempt(attempt + 1)
  }

  if (status === 'loading' && notifications.length === 0) {
    return (
      <div className="card divide-y divide-line" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-20 animate-pulse bg-surface/60" />
        ))}
      </div>
    )
  }

  if (status === 'error' && notifications.length === 0) {
    return (
      <EmptyState
        isError
        icon="alertCircle"
        title="Njoftimet nuk mund të ngarkohen"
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

  if (notifications.length === 0) {
    return (
      <EmptyState
        icon="bell"
        title="Nuk keni njoftime ende"
        text="Kur administratori ndryshon statusin e një raporti tuajin, njoftimi shfaqet këtu."
      />
    )
  }

  return (
    <>
      <ul className="card divide-y divide-line overflow-hidden">
        {notifications.map((notification) => (
          <li key={notification.id}>
            <Link
              to={MY_REPORTS_PATH}
              className={`flex gap-4 px-5 py-4 transition-colors hover:bg-surface ${
                notification.createdAt > seenBefore ? 'bg-brand-50/60' : ''
              }`}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <Icon name="bell" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-ink">
                  Raporti <span className="font-semibold">{notification.reportTitle}</span> ndryshoi statusin:
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <StatusBadge status={notification.from} />
                  <Icon name="arrowRight" className="size-4 text-muted" />
                  <StatusBadge status={notification.to} />
                  <span className="text-xs text-muted">{formatDate(notification.createdAt)}</span>
                </div>
                {notification.reason && <p className="mt-1.5 text-sm text-muted">{notification.reason}</p>}
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {(hasMore || status === 'error') && (
        <div className="mt-8 flex flex-col items-center gap-4">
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
    </>
  )
}
