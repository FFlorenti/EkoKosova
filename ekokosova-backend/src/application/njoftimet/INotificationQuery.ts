import type { NotificationDto } from './NotificationDto'

export interface INotificationQuery {
  getForUser(userId: string, skip: number, take: number): Promise<NotificationDto[]>
}
