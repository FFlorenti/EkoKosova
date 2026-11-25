import { randomBytes } from 'node:crypto'
import { config } from '../src/infrastructure/common/config'
import { JwtTokenService } from '../src/infrastructure/common/JwtTokenService'
import { createPrismaClient } from '../src/infrastructure/common/prisma/prismaClient'

async function main() {
  const db = createPrismaClient()

  const user = await db.user.upsert({
    where: { email: 'test@ekokosova.local' },
    update: {},
    create: {
      name: 'Përdorues Test',
      email: 'test@ekokosova.local',
      passwordHash: randomBytes(32).toString('hex'),
    },
  })

  const token = new JwtTokenService(config.jwtSecret).sign({ id: user.id, role: user.role })

  console.log('Hapni frontend-in, pastaj në Console të shfletuesit shkruani:')
  console.log(`localStorage.setItem('ekokosova_token', '${token}')`)

  await db.$disconnect()
}

main()
