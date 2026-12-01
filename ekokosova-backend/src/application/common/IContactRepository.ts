import type { ContactMessage } from '../../domain/common/ContactMessage'

export interface IContactRepository {
  add(message: ContactMessage): Promise<void>
}
