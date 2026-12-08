import { useEffect, useState } from 'react'
import { getNotifications, onLastSeenChange, readLastSeen, saveLastSeen } from '../services/notificationService'
import type { Notification } from '../types/notification'

const REFRESH_MS = 60_000

export function useNotifications(userId: string) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [lastSeen, setLastSeen] = useState(() => readLastSeen(userId))

  useEffect(() => {
    const controller = new AbortController()
    const load = () => {
      getNotifications(controller.signal)
        .then(setNotifications)
        .catch(() => {})
    }

    load()
    const timer = window.setInterval(load, REFRESH_MS)
    const stopListening = onLastSeenChange(() => setLastSeen(readLastSeen(userId)))

    return () => {
      controller.abort()
      window.clearInterval(timer)
      stopListening()
    }
  }, [userId])

  const unread = notifications.filter((notification) => notification.createdAt > lastSeen).length

  function markAllSeen() {
    if (notifications.length === 0) return
    saveLastSeen(userId, notifications[0].createdAt)
  }

  return { notifications, unread, lastSeen, markAllSeen }
}
