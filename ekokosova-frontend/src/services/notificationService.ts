import type { Notification } from '../types/notification'
import { request } from './api'

export const NOTIFICATIONS_PAGE_SIZE = 20

export function getNotifications(signal?: AbortSignal, page = 1, pageSize = NOTIFICATIONS_PAGE_SIZE) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  return request<Notification[]>(`/notifications?${params}`, { signal })
}

const SEEN_EVENT = 'ekokosova-notifications-seen'

function seenKey(userId: string) {
  return `ekokosova_notifications_seen_${userId}`
}

export function readLastSeen(userId: string) {
  return localStorage.getItem(seenKey(userId)) ?? ''
}

export function saveLastSeen(userId: string, createdAt: string) {
  if (createdAt <= readLastSeen(userId)) return
  localStorage.setItem(seenKey(userId), createdAt)
  window.dispatchEvent(new Event(SEEN_EVENT))
}

export function onLastSeenChange(listener: () => void) {
  window.addEventListener(SEEN_EVENT, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(SEEN_EVENT, listener)
    window.removeEventListener('storage', listener)
  }
}
