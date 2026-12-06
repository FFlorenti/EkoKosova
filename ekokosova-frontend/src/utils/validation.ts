import { isMunicipality } from '../constants/municipalities'
import { REPORT_RULES } from '../constants/reporting'
import type { LoginValues, PasswordChangeValues, SignUpValues } from '../types/auth'
import type { ContactMessage } from '../types/contact'
import { isPollutionType } from '../types/report'

export type FormErrors<T> = Partial<Record<keyof T, string>>

export function errorAttributes(id: string, error?: string) {
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  }
}

export interface ReportFormValues {
  type: string
  title: string
  description: string
  municipality: string
  address: string
  latitude: string
  longitude: string
}

export type ReportDetails = Pick<ReportFormValues, 'title' | 'description'>

export function validateReportDetails(values: ReportDetails) {
  const errors: FormErrors<ReportDetails> = {}
  const title = values.title.trim()
  const description = values.description.trim()

  if (!title) {
    errors.title = 'Shkruani titullin e raportit.'
  } else if (title.length > REPORT_RULES.titleMax) {
    errors.title = `Titulli mund të ketë deri në ${REPORT_RULES.titleMax} karaktere.`
  }

  if (!description) {
    errors.description = 'Përshkruani ndotjen.'
  } else if (description.length > REPORT_RULES.descriptionMax) {
    errors.description = `Përshkrimi mund të ketë deri në ${REPORT_RULES.descriptionMax} karaktere.`
  }

  return errors
}

export function validateReport(values: ReportFormValues) {
  const errors: FormErrors<ReportFormValues> = {}

  if (!isPollutionType(values.type)) {
    errors.type = 'Zgjidhni llojin e ndotjes.'
  }

  Object.assign(errors, validateReportDetails(values))

  if (!isMunicipality(values.municipality)) {
    errors.municipality = 'Zgjidhni komunën.'
  }

  if (!values.address.trim()) {
    errors.address = 'Shkruani adresën ose një përshkrim të vendit.'
  }

  if (values.latitude || values.longitude) {
    const latitude = Number(values.latitude)
    const longitude = Number(values.longitude)

    if (!values.latitude || Number.isNaN(latitude) || latitude < -90 || latitude > 90) {
      errors.latitude = 'Gjerësia duhet të jetë numër mes -90 dhe 90.'
    }
    if (!values.longitude || Number.isNaN(longitude) || longitude < -180 || longitude > 180) {
      errors.longitude = 'Gjatësia duhet të jetë numër mes -180 dhe 180.'
    }
  }

  return errors
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateContact(values: ContactMessage) {
  const errors: FormErrors<ContactMessage> = {}
  const name = values.name.trim()
  const message = values.message.trim()

  if (name.length < 2) {
    errors.name = 'Shkruani emrin dhe mbiemrin.'
  }

  if (!values.email.trim()) {
    errors.email = 'Shkruani adresën e email-it.'
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Adresa e email-it nuk është valide.'
  }

  if (!values.subject) {
    errors.subject = 'Zgjidhni temën e mesazhit.'
  }

  if (message.length < 10) {
    errors.message = 'Mesazhi duhet të ketë të paktën 10 karaktere.'
  }

  return errors
}

export function validatePassword(password: string) {
  if (password.length < 8) return 'Fjalëkalimi duhet të ketë të paktën 8 karaktere.'
  if (password.length > 72) return 'Fjalëkalimi mund të ketë deri në 72 karaktere.'
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    return 'Fjalëkalimi duhet të përmbajë shkronja të mëdha dhe të vogla.'
  }
  if (!/\d/.test(password)) return 'Fjalëkalimi duhet të përmbajë të paktën një numër.'
  if (!/[^A-Za-z0-9]/.test(password)) return 'Fjalëkalimi duhet të përmbajë të paktën një simbol.'
  return undefined
}

export function validateSignUp(values: SignUpValues) {
  const errors: FormErrors<SignUpValues> = {}
  const name = values.name.trim()

  if (name.length < 2) {
    errors.name = 'Shkruani emrin dhe mbiemrin.'
  }

  if (!values.email.trim()) {
    errors.email = 'Shkruani adresën e email-it.'
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Adresa e email-it nuk është valide.'
  }

  const passwordError = validatePassword(values.password)
  if (passwordError) {
    errors.password = passwordError
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Konfirmoni fjalëkalimin.'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Fjalëkalimet nuk përputhen.'
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = 'Duhet të pranoni kushtet e përdorimit.'
  }

  return errors
}

export function validateLogin(values: LoginValues) {
  const errors: FormErrors<LoginValues> = {}

  if (!values.email.trim()) {
    errors.email = 'Shkruani adresën e email-it.'
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Adresa e email-it nuk është valide.'
  }

  if (!values.password) {
    errors.password = 'Shkruani fjalëkalimin.'
  }

  return errors
}

export function validateName(name: string) {
  const trimmed = name.trim()
  if (trimmed.length < 2) return 'Shkruani emrin dhe mbiemrin.'
  if (trimmed.length > 100) return 'Emri mund të ketë deri në 100 karaktere.'
  return undefined
}

export function validatePasswordChange(values: PasswordChangeValues) {
  const errors: FormErrors<PasswordChangeValues> = {}

  if (!values.currentPassword) {
    errors.currentPassword = 'Shkruani fjalëkalimin aktual.'
  }

  const passwordError = validatePassword(values.newPassword)
  if (passwordError) {
    errors.newPassword = passwordError
  } else if (values.newPassword === values.currentPassword) {
    errors.newPassword = 'Fjalëkalimi i ri duhet të jetë ndryshe nga ai aktual.'
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Konfirmoni fjalëkalimin e ri.'
  } else if (values.confirmPassword !== values.newPassword) {
    errors.confirmPassword = 'Fjalëkalimet nuk përputhen.'
  }

  return errors
}
