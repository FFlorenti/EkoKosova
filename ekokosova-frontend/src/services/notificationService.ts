import type { Notification } from '../types/notification'
import { request } from './api'

export function getNotifications(signal?: AbortSignal) {
  return request<Notification[]>('/notifications', { signal })
}
