import type { INotificationQuery } from '../src/application/njoftimet/INotificationQuery'
import { NOTIFICATION_LIMIT, NotificationService } from '../src/application/njoftimet/NotificationService'

describe('NotificationService', () => {
  it('kthen njoftimet e përdoruesit me kufirin e caktuar', async () => {
    const calls: [string, number][] = []
    const query: INotificationQuery = {
      getForUser: async (userId, limit) => {
        calls.push([userId, limit])
        return [
          {
            id: 'n1',
            reportId: 'r1',
            reportTitle: 'Tym nga fabrika',
            from: 'Submitted',
            to: 'UnderReview',
            reason: null,
            createdAt: '2026-12-01T10:00:00.000Z',
          },
        ]
      },
    }

    const result = await new NotificationService(query).getForUser('u1')

    expect(calls).toEqual([['u1', NOTIFICATION_LIMIT]])
    expect(result).toHaveLength(1)
    expect(result[0].to).toBe('UnderReview')
  })
})
