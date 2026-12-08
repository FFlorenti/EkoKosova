import { ValidationError } from '../src/domain/common/errors'
import { parseReportFilter } from '../src/presentation/common/queryParams'

describe('parseReportFilter', () => {
  it('pranon kërkimin dhe periudhën', () => {
    expect(parseReportFilter({ search: '  Fabrika ', period: '7d' })).toEqual({
      municipality: undefined,
      type: undefined,
      search: 'Fabrika',
      period: '7d',
      page: 1,
      pageSize: 12,
    })
  })

  it('injoron kërkimin bosh', () => {
    expect(parseReportFilter({ search: '   ' }).search).toBeUndefined()
  })

  it('refuzon periudhën e panjohur', () => {
    expect(() => parseReportFilter({ period: '1y' })).toThrow(ValidationError)
  })

  it('refuzon kërkimin shumë të gjatë', () => {
    expect(() => parseReportFilter({ search: 'a'.repeat(101) })).toThrow(ValidationError)
  })
})
