import type { IContactRepository } from '../../application/common/IContactRepository'
import type { ContactMessage } from '../../domain/common/ContactMessage'
import type { Database } from './prisma/prismaClient'

export class PrismaContactRepository implements IContactRepository {
  private db: Database

  constructor(db: Database) {
    this.db = db
  }

  async add(message: ContactMessage): Promise<void> {
    await this.db.contactMessage.create({
      data: {
        id: message.id,
        name: message.name,
        email: message.email,
        subject: message.subject,
        message: message.message,
        createdAt: message.createdAt,
      },
    })
  }
}
