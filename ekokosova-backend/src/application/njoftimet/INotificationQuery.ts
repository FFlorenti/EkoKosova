import type { NotificationDto } from './NotificationDto'

export interface INotificationQuery {
  getForUser(userId: string, limit: number): Promise<NotificationDto[]>
}
