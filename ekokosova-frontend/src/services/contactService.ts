import type { ContactMessage, ContactMessageDto } from '../types/contact'
import { request } from './api'

export function sendContactMessage(message: ContactMessage) {
  return request<void>('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
  })
}

export const MESSAGES_PAGE_SIZE = 20

export function getContactMessages(page: number, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(MESSAGES_PAGE_SIZE) })
  return request<ContactMessageDto[]>(`/contact?${params}`, { signal })
}

export function deleteContactMessage(id: string) {
  return request<void>(`/contact/${id}`, { method: 'DELETE' })
}
