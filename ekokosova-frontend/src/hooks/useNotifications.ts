import { useEffect, useState } from 'react'
import { getNotifications } from '../services/notificationService'
import type { Notification } from '../types/notification'

const REFRESH_MS = 60_000

function seenKey(userId: string) {
  return `ekokosova_notifications_seen_${userId}`
}

export function useNotifications(userId: string) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [lastSeen, setLastSeen] = useState(() => localStorage.getItem(seenKey(userId)) ?? '')

  useEffect(() => {
    const controller = new AbortController()
    const load = () => {
      getNotifications(controller.signal)
        .then(setNotifications)
        .catch(() => {})
    }

    load()
    const timer = window.setInterval(load, REFRESH_MS)

    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [userId])

  const unread = notifications.filter((notification) => notification.createdAt > lastSeen).length

  function markAllSeen() {
    if (notifications.length === 0) return
    const newest = notifications[0].createdAt
    localStorage.setItem(seenKey(userId), newest)
    setLastSeen(newest)
  }

  return { notifications, unread, lastSeen, markAllSeen }
}
