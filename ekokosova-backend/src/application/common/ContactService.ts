import { randomUUID } from 'node:crypto'
import { ContactMessage, type ContactMessageInput } from '../../domain/common/ContactMessage'
import type { IContactRepository } from './IContactRepository'

export class ContactService {
  private messages: IContactRepository

  constructor(messages: IContactRepository) {
    this.messages = messages
  }

  async send(input: ContactMessageInput): Promise<void> {
    const message = ContactMessage.create(randomUUID(), input)
    await this.messages.add(message)
  }
}
