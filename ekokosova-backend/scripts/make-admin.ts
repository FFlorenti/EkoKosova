import { normalizeEmail } from '../src/domain/common/User'
import { createPrismaClient } from '../src/infrastructure/common/prisma/prismaClient'

async function main() {
  const email = normalizeEmail(process.argv[2] ?? '')
  if (!email) {
    console.error('Përdorimi: npm run make:admin -- email@shembull.com')
    process.exitCode = 1
    return
  }

  const db = createPrismaClient()
  const { count } = await db.user.updateMany({ where: { email }, data: { role: 'Admin' } })
  await db.$disconnect()

  if (count === 0) {
    console.error('Nuk u gjet asnjë llogari me këtë email.')
    process.exitCode = 1
    return
  }
  console.log('Llogaria u bë administrator. Çkyçuni dhe kyçuni përsëri që të hyjë në fuqi.')
}

main()
