import { ContactService } from './application/common/ContactService'
import type { IImageStorage } from './application/raportimi/IImageStorage'
import { ReportingService } from './application/raportimi/ReportingService'
import { config } from './infrastructure/common/config'
import { JwtTokenService } from './infrastructure/common/JwtTokenService'
import { createPrismaClient } from './infrastructure/common/prisma/prismaClient'
import { PrismaContactRepository } from './infrastructure/common/PrismaContactRepository'
import { PrismaUserQuery } from './infrastructure/common/PrismaUserQuery'
import { CloudinaryImageStorage } from './infrastructure/raportimi/CloudinaryImageStorage'
import { LocalImageStorage } from './infrastructure/raportimi/LocalImageStorage'
import { PrismaReportRepository } from './infrastructure/raportimi/PrismaReportRepository'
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

  return {
    db,
    tokenService,
    reportingService,
    reportQuery: reportingService,
    reportsController: new ReportsController(reportingService),
    contactController: new ContactController(contactService),
    usesLocalImages: !config.cloudinaryUrl,
  }
}

export type Container = ReturnType<typeof createContainer>
