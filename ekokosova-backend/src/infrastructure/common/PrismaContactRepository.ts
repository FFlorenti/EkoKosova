import type { ContactMessageDto } from '../../application/common/ContactMessageDto'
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

  async list(skip: number, take: number): Promise<ContactMessageDto[]> {
    const rows = await this.db.contactMessage.findMany({
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip,
      take,
    })
    return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }))
  }

  async delete(id: string): Promise<boolean> {
    const { count } = await this.db.contactMessage.deleteMany({ where: { id } })
    return count > 0
  }
}
