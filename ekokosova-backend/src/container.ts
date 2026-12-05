import { UserAdminService } from './application/common/UserAdminService'
import { PrismaUserAdminRepository } from './infrastructure/common/PrismaUserAdminRepository'
import { AuthService } from './application/common/AuthService'
import { ContactService } from './application/common/ContactService'
import { NotificationService } from './application/njoftimet/NotificationService'
import type { IImageStorage } from './application/raportimi/IImageStorage'
import { ReportingService } from './application/raportimi/ReportingService'
import { ReviewService } from './application/shqyrtimi/ReviewService'
import { BcryptPasswordHasher } from './infrastructure/common/BcryptPasswordHasher'
import { config } from './infrastructure/common/config'
import { JwtTokenService } from './infrastructure/common/JwtTokenService'
import { createPrismaClient } from './infrastructure/common/prisma/prismaClient'
import { PrismaContactRepository } from './infrastructure/common/PrismaContactRepository'
import { PrismaUserQuery } from './infrastructure/common/PrismaUserQuery'
import { PrismaUserRepository } from './infrastructure/common/PrismaUserRepository'
import { PrismaNotificationQuery } from './infrastructure/njoftimet/PrismaNotificationQuery'
import { CloudinaryImageStorage } from './infrastructure/raportimi/CloudinaryImageStorage'
import { LocalImageStorage } from './infrastructure/raportimi/LocalImageStorage'
import { PrismaReportRepository } from './infrastructure/raportimi/PrismaReportRepository'
import { PrismaReviewRepository } from './infrastructure/shqyrtimi/PrismaReviewRepository'
import { AuthController } from './presentation/common/AuthController'
import { ContactController } from './presentation/common/ContactController'
import { NotificationsController } from './presentation/njoftimet/NotificationsController'
import { ReportsController } from './presentation/raportimi/ReportsController'
import { ReviewController } from './presentation/shqyrtimi/ReviewController'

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

  const reviewService = new ReviewService(reportingService, new PrismaReviewRepository(db), new PrismaUserQuery(db))

  const contactService = new ContactService(new PrismaContactRepository(db))

  const authService = new AuthService(new PrismaUserRepository(db), new BcryptPasswordHasher(), tokenService)

  return {
    userAdmin: new UserAdminService(new PrismaUserAdminRepository(db)),
    userQuery: new PrismaUserQuery(db),
    db,
    tokenService,
    reportingService,
    reportQuery: reportingService,
    reportsController: new ReportsController(reportingService),
    reviewController: new ReviewController(reviewService),
    contactController: new ContactController(contactService),
    authController: new AuthController(authService),
    notificationsController: new NotificationsController(
      new NotificationService(new PrismaNotificationQuery(db)),
    ),
    usesLocalImages: !config.cloudinaryUrl,
  }
}

export type Container = ReturnType<typeof createContainer>
