export interface SignUpValues {
  name: string
  email: string
  password: string
  confirmPassword: string
  acceptTerms: boolean
}

export interface LoginValues {
  email: string
  password: string
}

export interface PasswordChangeValues {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface SessionUser {
  id: string
  name: string
  email: string
  role: 'User' | 'Admin'
}

export interface AuthResponse {
  token: string
  user: SessionUser
}
