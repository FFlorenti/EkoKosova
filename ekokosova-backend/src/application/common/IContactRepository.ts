import type { ContactMessage } from '../../domain/common/ContactMessage'
import type { ContactMessageDto } from './ContactMessageDto'

export interface IContactRepository {
  add(message: ContactMessage): Promise<void>
  list(skip: number, take: number): Promise<ContactMessageDto[]>
  delete(id: string): Promise<boolean>
}
