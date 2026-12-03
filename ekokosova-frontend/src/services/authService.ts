import type { AuthResponse, LoginValues } from '../types/auth'
import { clearSession, request, saveSession } from './api'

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

export function logout() {
  clearSession()
}
