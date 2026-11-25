import { PrismaPg } from '@prisma/adapter-pg'
import { config } from '../config'
import { PrismaClient } from './generated/client'

export function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: config.databaseUrl })
  return new PrismaClient({ adapter })
}

export type Database = ReturnType<typeof createPrismaClient>
