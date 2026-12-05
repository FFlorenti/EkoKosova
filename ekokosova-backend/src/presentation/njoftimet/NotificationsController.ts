import type { Request, Response } from 'express'
import type { NotificationService } from '../../application/njoftimet/NotificationService'
import { currentUser } from '../common/authMiddleware'

export class NotificationsController {
  private notifications: NotificationService

  constructor(notifications: NotificationService) {
    this.notifications = notifications
  }

  getMine = async (_req: Request, res: Response) => {
    res.json(await this.notifications.getForUser(currentUser(res).id))
  }
}
