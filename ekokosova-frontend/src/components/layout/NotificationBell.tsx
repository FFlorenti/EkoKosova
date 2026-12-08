import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useNotifications } from '../../hooks/useNotifications'
import { formatDate } from '../../utils/format'
import { StatusBadge } from '../reports/badges'
import { Icon } from '../ui/Icon'
import { MY_REPORTS_PATH } from './navigation'

export function NotificationBell({ userId }: { userId: string }) {
  const { notifications, unread, lastSeen, markAllSeen } = useNotifications(userId)
  const [open, setOpen] = useState(false)
  const [seenBeforeOpen, setSeenBeforeOpen] = useState('')
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handleClick(event: MouseEvent) {
      if (!panelRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  function toggle() {
    if (!open) {
      setSeenBeforeOpen(lastSeen)
      markAllSeen()
    }
    setOpen(!open)
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="notifications-panel"
        aria-label={unread ? `Njoftimet, ${unread} të palexuara` : 'Njoftimet'}
        className="relative rounded-lg p-2 text-ink hover:bg-brand-50"
      >
        <Icon name="bell" className="size-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] leading-4 font-semibold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          id="notifications-panel"
          className="card fixed inset-x-4 top-16 z-50 mt-2 overflow-hidden sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:w-80"
        >
          <p className="border-b border-line px-4 py-3 text-sm font-semibold">Njoftimet</p>

          {notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted">Nuk keni njoftime ende.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-line overflow-y-auto">
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <Link
                    to={MY_REPORTS_PATH}
                    onClick={() => setOpen(false)}
                    className={`block px-4 py-3 transition-colors hover:bg-surface ${
                      notification.createdAt > seenBeforeOpen ? 'bg-brand-50/60' : ''
                    }`}
                  >
                    <p className="text-sm text-ink">
                      Raporti <span className="font-semibold">{notification.reportTitle}</span> ndryshoi statusin:
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusBadge status={notification.to} />
                      <span className="text-xs text-muted">{formatDate(notification.createdAt)}</span>
                    </div>
                    {notification.reason && <p className="mt-1.5 text-xs text-muted">{notification.reason}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link
            to="/njoftimet"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-1 border-t border-line px-4 py-3 text-sm font-semibold text-brand-700 hover:bg-surface hover:text-brand-800"
          >
            Shiko të gjitha
            <Icon name="arrowRight" className="size-4" />
          </Link>
        </div>
      )}
    </div>
  )
}
