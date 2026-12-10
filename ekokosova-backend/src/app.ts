import { usersRoutes } from './presentation/common/users.routes'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import type { Container } from './container'
import { config } from './infrastructure/common/config'
import { authRoutes } from './presentation/common/auth.routes'
import { contactRoutes } from './presentation/common/contact.routes'
import { errorHandler } from './presentation/common/errorHandler'
import { notificationsRoutes } from './presentation/njoftimet/notifications.routes'
import { reportsRoutes } from './presentation/raportimi/reports.routes'
import { reviewRoutes } from './presentation/shqyrtimi/review.routes'

export function createApp(container: Container) {
  const app = express()

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  app.use(cors({ origin: config.corsOrigin }))
  app.use(express.json({ limit: '100kb' }))

  if (container.usesLocalImages) {
    app.use('/api/uploads', express.static(config.uploadsDir, { maxAge: '7d' }))
  }

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/api/reports', reportsRoutes(container.reportsController, container.tokenService))
  app.use('/api/review', reviewRoutes(container.reviewController, container.tokenService))
  app.use('/api/contact', contactRoutes(container.contactController, container.tokenService))
  app.use('/api/auth', authRoutes(container.authController, container.tokenService))
  app.use('/api/users', usersRoutes(container.userAdmin, container.tokenService))
  app.use('/api/notifications', notificationsRoutes(container.notificationsController, container.tokenService))

  app.use((_req, res) => {
    res.status(404).json({ message: 'Rruga nuk u gjet.' })
  })

  app.use(errorHandler)

  return app
}
