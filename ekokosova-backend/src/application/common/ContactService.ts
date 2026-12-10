import { randomUUID } from 'node:crypto'
import { ContactMessage, type ContactMessageInput } from '../../domain/common/ContactMessage'
import { NotFoundError, ValidationError } from '../../domain/common/errors'
import type { ContactMessageDto } from './ContactMessageDto'
import type { IContactRepository } from './IContactRepository'

export const MESSAGES_PAGE_SIZE = 20

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export class ContactService {
  private messages: IContactRepository

  constructor(messages: IContactRepository) {
    this.messages = messages
  }

  async send(input: ContactMessageInput): Promise<void> {
    const message = ContactMessage.create(randomUUID(), input)
    await this.messages.add(message)
  }

  list(page = 1, pageSize = MESSAGES_PAGE_SIZE): Promise<ContactMessageDto[]> {
    if (!Number.isInteger(page) || page < 1) {
      throw new ValidationError('page duhet të jetë 1 ose më shumë.')
    }
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      throw new ValidationError('pageSize duhet të jetë mes 1 dhe 100.')
    }
    return this.messages.list((page - 1) * pageSize, pageSize)
  }

  async remove(id: string): Promise<void> {
    if (!UUID_PATTERN.test(id) || !(await this.messages.delete(id))) {
      throw new NotFoundError('Mesazhi nuk u gjet.')
    }
  }
}
