import type { Request, Response } from 'express'
import type { NotificationService } from '../../application/njoftimet/NotificationService'
import { currentUser } from '../common/authMiddleware'

export class NotificationsController {
  private notifications: NotificationService

  constructor(notifications: NotificationService) {
    this.notifications = notifications
  }

  getMine = async (req: Request, res: Response) => {
    const { page, pageSize } = req.query
    res.json(
      await this.notifications.getForUser(
        currentUser(res).id,
        page === undefined ? undefined : Number(page),
        pageSize === undefined ? undefined : Number(pageSize),
      ),
    )
  }
}
