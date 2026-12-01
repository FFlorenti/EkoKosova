import { Router } from 'express'
import type { AuthController } from './AuthController'

export function authRoutes(controller: AuthController) {
  const router = Router()

  router.post('/register', controller.register)
  router.post('/login', controller.login)

  return router
}
