import type { ContactMessage } from '../types/contact'
import { request } from './api'

export function sendContactMessage(message: ContactMessage) {
  return request<void>('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
  })
}
