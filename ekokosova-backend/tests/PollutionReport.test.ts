import { ConflictError, ValidationError } from '../src/domain/common/errors'
import { Location } from '../src/domain/raportimi/Location'
import { PollutionReport } from '../src/domain/raportimi/PollutionReport'

const location = Location.create({ municipality: 'Prishtinë', address: 'Rruga B', latitude: null, longitude: null })

function newReport(overrides = {}) {
  return PollutionReport.create({
    id: 'r1',
    userId: 'u1',
    title: 'Mbeturina pranë lumit',
    description: 'Grumbull mbeturinash',
    type: 'Waste',
    location,
    ...overrides,
  })
}

describe('PollutionReport', () => {
  it('fillon me statusin Submitted', () => {
    expect(newReport().status).toBe('Submitted')
  })

  it('refuzon titull më të gjatë se 150 karaktere', () => {
    expect(() => newReport({ title: 'a'.repeat(151) })).toThrow(ValidationError)
  })

  it('refuzon lloj të panjohur ndotjeje', () => {
    expect(() => newReport({ type: 'Light' })).toThrow(ValidationError)
  })

  it('nuk lejon më shumë se 5 fotografi', () => {
    const report = newReport()
    const images = Array.from({ length: 6 }, (_, i) => ({ id: `${i}`, url: '', storageKey: '', position: i }))
    expect(() => report.addImages(images)).toThrow(ValidationError)
  })

  it('nuk lejon ndryshim pasi raporti hyn në shqyrtim', () => {
    const report = PollutionReport.restore({
      id: 'r1',
      userId: 'u1',
      title: 'T',
      description: 'D',
      type: 'Air',
      status: 'UnderReview',
      location,
      images: [],
      createdAt: new Date(),
    })
    expect(() => report.updateDetails('T2', 'D2')).toThrow(ConflictError)
  })

  it('ndryshon statusin dhe nuk lejon më editim', () => {
    const report = newReport()
    report.changeStatus('UnderReview')
    expect(report.status).toBe('UnderReview')
    expect(report.isEditable()).toBe(false)
  })

  it('refuzon ndryshimin në të njëjtin status', () => {
    expect(() => newReport().changeStatus('Submitted')).toThrow(ConflictError)
  })
})

describe('Location', () => {
  it('refuzon komunë të panjohur', () => {
    expect(() => Location.create({ municipality: 'Paris', address: 'X', latitude: null, longitude: null })).toThrow(
      ValidationError,
    )
  })

  it('kërkon që koordinatat të jepen të dyja', () => {
    expect(() => Location.create({ municipality: 'Pejë', address: 'X', latitude: 42.6, longitude: null })).toThrow(
      ValidationError,
    )
  })
})
