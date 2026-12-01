import { AuthService } from './application/common/AuthService'
import { ContactService } from './application/common/ContactService'
import type { IImageStorage } from './application/raportimi/IImageStorage'
import { ReportingService } from './application/raportimi/ReportingService'
import { BcryptPasswordHasher } from './infrastructure/common/BcryptPasswordHasher'
import { config } from './infrastructure/common/config'
import { JwtTokenService } from './infrastructure/common/JwtTokenService'
import { createPrismaClient } from './infrastructure/common/prisma/prismaClient'
import { PrismaContactRepository } from './infrastructure/common/PrismaContactRepository'
import { PrismaUserQuery } from './infrastructure/common/PrismaUserQuery'
import { PrismaUserRepository } from './infrastructure/common/PrismaUserRepository'
import { CloudinaryImageStorage } from './infrastructure/raportimi/CloudinaryImageStorage'
import { LocalImageStorage } from './infrastructure/raportimi/LocalImageStorage'
import { PrismaReportRepository } from './infrastructure/raportimi/PrismaReportRepository'
import { AuthController } from './presentation/common/AuthController'
import { ContactController } from './presentation/common/ContactController'
import { ReportsController } from './presentation/raportimi/ReportsController'

export function createContainer() {
  const db = createPrismaClient()

  const tokenService = new JwtTokenService(config.jwtSecret)

  const imageStorage: IImageStorage = config.cloudinaryUrl
    ? new CloudinaryImageStorage()
    : new LocalImageStorage(config.uploadsDir, config.uploadsUrl)

  const reportingService = new ReportingService(
    new PrismaReportRepository(db),
    imageStorage,
    new PrismaUserQuery(db),
  )

  const contactService = new ContactService(new PrismaContactRepository(db))

  const authService = new AuthService(new PrismaUserRepository(db), new BcryptPasswordHasher(), tokenService)

  return {
    db,
    tokenService,
    reportingService,
    reportQuery: reportingService,
    reportsController: new ReportsController(reportingService),
    contactController: new ContactController(contactService),
    authController: new AuthController(authService),
    usesLocalImages: !config.cloudinaryUrl,
  }
}

export type Container = ReturnType<typeof createContainer>
