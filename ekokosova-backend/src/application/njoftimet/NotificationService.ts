import type { INotificationQuery } from './INotificationQuery'
import type { NotificationDto } from './NotificationDto'

export const NOTIFICATION_LIMIT = 20

export class NotificationService {
  private notifications: INotificationQuery

  constructor(notifications: INotificationQuery) {
    this.notifications = notifications
  }

  getForUser(userId: string): Promise<NotificationDto[]> {
    return this.notifications.getForUser(userId, NOTIFICATION_LIMIT)
  }
}
