import { Router } from 'express'
import type { ContactController } from './ContactController'

export function contactRoutes(controller: ContactController) {
  const router = Router()

  router.post('/', controller.send)

  return router
}
