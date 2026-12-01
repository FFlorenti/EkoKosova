const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')
const TOKEN_KEY = 'ekokosova_token'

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

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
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
    const message = data?.message ?? MESSAGES[response.status] ?? 'Ndodhi një gabim në server. Provoni përsëri.'
    throw new ApiError(response.status, message)
  }

  return data as T
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Ndodhi një gabim i papritur. Ju lutemi provoni përsëri.'
}
