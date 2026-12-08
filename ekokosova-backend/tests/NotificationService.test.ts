import { ValidationError } from '../src/domain/common/errors'
import type { INotificationQuery } from '../src/application/njoftimet/INotificationQuery'
import { NOTIFICATION_LIMIT, NotificationService } from '../src/application/njoftimet/NotificationService'

describe('NotificationService', () => {
  it('kthen njoftimet e përdoruesit me kufirin e caktuar', async () => {
    const calls: [string, number, number][] = []
    const query: INotificationQuery = {
      getForUser: async (userId, skip, take) => {
        calls.push([userId, skip, take])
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

    expect(calls).toEqual([['u1', 0, NOTIFICATION_LIMIT]])
    expect(result).toHaveLength(1)
    expect(result[0].to).toBe('UnderReview')
  })

  it('llogarit faqet e njoftimeve', async () => {
    const calls: number[][] = []
    const query: INotificationQuery = {
      getForUser: async (_userId, skip, take) => {
        calls.push([skip, take])
        return []
      },
    }
    const service = new NotificationService(query)

    await service.getForUser('u1', 3, 10)

    expect(calls).toEqual([[20, 10]])
  })

  it('refuzon faqet jo valide', async () => {
    const service = new NotificationService({ getForUser: async () => [] })

    expect(() => service.getForUser('u1', 0, 20)).toThrow(ValidationError)
    expect(() => service.getForUser('u1', 1, 101)).toThrow(ValidationError)
    expect(() => service.getForUser('u1', Number('abc'), 20)).toThrow(ValidationError)
  })
})
