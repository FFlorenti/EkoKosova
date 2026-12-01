import { ValidationError } from './errors'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export interface ContactMessageInput {
  name: string
  email: string
  subject: string
  message: string
}

export class ContactMessage {
  readonly id: string
  readonly name: string
  readonly email: string
  readonly subject: string
  readonly message: string
  readonly createdAt: Date

  private constructor(id: string, input: ContactMessageInput, createdAt: Date) {
    this.id = id
    this.name = input.name
    this.email = input.email
    this.subject = input.subject
    this.message = input.message
    this.createdAt = createdAt
  }

  static create(id: string, input: ContactMessageInput): ContactMessage {
    const name = input.name?.trim() ?? ''
    const email = input.email?.trim() ?? ''
    const subject = input.subject?.trim() ?? ''
    const message = input.message?.trim() ?? ''

    if (name.length < 2 || name.length > 100) {
      throw new ValidationError('Emri duhet të ketë 2–100 karaktere.')
    }
    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      throw new ValidationError('Adresa e email-it nuk është valide.')
    }
    if (!subject || subject.length > 150) {
      throw new ValidationError('Tema duhet të ketë 1–150 karaktere.')
    }
    if (message.length < 10 || message.length > 2000) {
      throw new ValidationError('Mesazhi duhet të ketë 10–2000 karaktere.')
    }

    return new ContactMessage(id, { name, email, subject, message }, new Date())
  }
}
