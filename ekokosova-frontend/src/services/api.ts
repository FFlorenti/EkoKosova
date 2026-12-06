const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')
import type { SessionUser } from '../types/auth'

const TOKEN_KEY = 'ekokosova_token'
const USER_KEY = 'ekokosova_user'

const SERVER_DOWN = 'Serveri nuk mund të kontaktohet për momentin. Ju lutemi provoni përsëri më vonë.'

const MESSAGES: Record<number, string> = {
  400: 'Të dhënat e dërguara nuk janë valide.',
  401: 'Duhet të kyçeni në llogarinë tuaj për të vazhduar.',
  403: 'Nuk keni leje për këtë veprim.',
  404: 'Burimi i kërkuar nuk u gjet.',
  413: 'Skedarët janë shumë të mëdhenj.',
  429: 'Keni dërguar shumë kërkesa. Prisni pak dhe provoni përsëri.',
  502: SERVER_DOWN,
  503: SERVER_DOWN,
  504: SERVER_DOWN,
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function isLoggedIn(): boolean {
  return Boolean(localStorage.getItem(TOKEN_KEY))
}

const listeners = new Set<() => void>()
let cachedRaw: string | null = null
let cachedUser: SessionUser | null = null

function notify() {
  listeners.forEach((listener) => listener())
}

export function saveSession(token: string, user: SessionUser) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  notify()
}

export function updateSessionUser(user: SessionUser) {
  if (!isLoggedIn()) return
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  notify()
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  notify()
}

export function getSessionUser(): SessionUser | null {
  const raw = isLoggedIn() ? localStorage.getItem(USER_KEY) : null
  if (raw !== cachedRaw) {
    cachedRaw = raw
    try {
      cachedUser = raw ? (JSON.parse(raw) as SessionUser) : null
    } catch {
      cachedUser = null
    }
  }
  return cachedUser
}

export function subscribeSession(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(API_URL + path, { ...options, headers })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new ApiError(0, SERVER_DOWN)
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearSession()
    }
    const message = data?.message ?? MESSAGES[response.status] ?? 'Ndodhi një gabim në server. Provoni përsëri.'
    throw new ApiError(response.status, message)
  }

  return data as T
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Ndodhi një gabim i papritur. Ju lutemi provoni përsëri.'
}
