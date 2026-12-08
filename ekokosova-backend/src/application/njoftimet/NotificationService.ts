import { ValidationError } from '../../domain/common/errors'
import type { INotificationQuery } from './INotificationQuery'
import type { NotificationDto } from './NotificationDto'

export const NOTIFICATION_LIMIT = 20

export class NotificationService {
  private notifications: INotificationQuery

  constructor(notifications: INotificationQuery) {
    this.notifications = notifications
  }

  getForUser(userId: string, page = 1, pageSize = NOTIFICATION_LIMIT): Promise<NotificationDto[]> {
    if (!Number.isInteger(page) || page < 1) {
      throw new ValidationError('page duhet të jetë 1 ose më shumë.')
    }
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      throw new ValidationError('pageSize duhet të jetë mes 1 dhe 100.')
    }
    return this.notifications.getForUser(userId, (page - 1) * pageSize, pageSize)
  }
}
