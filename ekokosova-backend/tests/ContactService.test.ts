import type { ContactMessageDto } from '../src/application/common/ContactMessageDto'
import { ContactService, MESSAGES_PAGE_SIZE } from '../src/application/common/ContactService'
import type { IContactRepository } from '../src/application/common/IContactRepository'
import type { ContactMessage } from '../src/domain/common/ContactMessage'
import { NotFoundError, ValidationError } from '../src/domain/common/errors'

class FakeMessages implements IContactRepository {
  saved: ContactMessage[] = []
  calls: number[][] = []
  async add(message: ContactMessage) {
    this.saved.push(message)
  }
  async list(skip: number, take: number): Promise<ContactMessageDto[]> {
    this.calls.push([skip, take])
    return this.saved
      .slice(skip, skip + take)
      .map((message) => ({ ...message, createdAt: message.createdAt.toISOString() }))
  }
  async delete(id: string) {
    const before = this.saved.length
    this.saved = this.saved.filter((message) => message.id !== id)
    return this.saved.length < before
  }
}

const VALID = { name: 'Arta', email: 'arta@shembull.com', subject: 'Tjetër', message: 'Përshëndetje, ky është test.' }

describe('ContactService (admin)', () => {
  it('liston mesazhet me faqe', async () => {
    const messages = new FakeMessages()
    const service = new ContactService(messages)
    await service.send(VALID)

    const result = await service.list()

    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({ name: 'Arta', subject: 'Tjetër' })
    expect(messages.calls).toEqual([[0, MESSAGES_PAGE_SIZE]])

    await service.list(3, 10)
    expect(messages.calls[1]).toEqual([20, 10])
  })

  it('refuzon faqet jo valide', () => {
    const service = new ContactService(new FakeMessages())
    expect(() => service.list(0)).toThrow(ValidationError)
    expect(() => service.list(1, 101)).toThrow(ValidationError)
  })

  it('fshin mesazhin', async () => {
    const messages = new FakeMessages()
    const service = new ContactService(messages)
    await service.send(VALID)

    await service.remove(messages.saved[0].id)

    expect(messages.saved).toHaveLength(0)
  })

  it('kthen NotFound për mesazh që nuk ekziston ose id jo valide', async () => {
    const service = new ContactService(new FakeMessages())
    await expect(service.remove('3f1e8f1c-0000-4000-8000-000000000000')).rejects.toThrow(NotFoundError)
    await expect(service.remove('abc')).rejects.toThrow(NotFoundError)
  })
})
