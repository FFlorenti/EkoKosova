import type { AuthResponse, LoginValues, SessionUser } from '../types/auth'
import { clearSession, request, saveSession, updateSessionUser } from './api'

async function authenticate(path: string, body: object) {
  const result = await request<AuthResponse>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  saveSession(result.token, result.user)
  return result
}

export function register(values: { name: string; email: string; password: string }) {
  return authenticate('/auth/register', values)
}

export function login(values: LoginValues) {
  return authenticate('/auth/login', values)
}

export async function updateName(name: string) {
  const result = await request<{ user: SessionUser }>('/auth/me', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  updateSessionUser(result.user)
  return result.user
}

export function changePassword(currentPassword: string, newPassword: string) {
  return request<{ message: string }>('/auth/password', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export function logout() {
  clearSession()
}
