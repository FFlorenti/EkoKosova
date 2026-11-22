import { ValidationError } from '../common/errors'
import { isMunicipality } from './municipalities'

export interface LocationInput {
  municipality: string
  address: string
  latitude: number | null
  longitude: number | null
}

export class Location {
  readonly municipality: string
  readonly address: string
  readonly latitude: number | null
  readonly longitude: number | null

  private constructor(input: LocationInput) {
    this.municipality = input.municipality
    this.address = input.address
    this.latitude = input.latitude
    this.longitude = input.longitude
  }

  static create(input: LocationInput): Location {
    const address = input.address?.trim() ?? ''

    if (!isMunicipality(input.municipality)) {
      throw new ValidationError('Komuna nuk është valide.')
    }
    if (!address || address.length > 255) {
      throw new ValidationError('Adresa duhet të ketë 1–255 karaktere.')
    }

    const hasLatitude = input.latitude !== null
    const hasLongitude = input.longitude !== null

    if (hasLatitude !== hasLongitude) {
      throw new ValidationError('Koordinatat duhet të jepen të dyja ose asnjëra.')
    }
    if (hasLatitude && !isInRange(input.latitude, -90, 90)) {
      throw new ValidationError('Gjerësia gjeografike duhet të jetë mes -90 dhe 90.')
    }
    if (hasLongitude && !isInRange(input.longitude, -180, 180)) {
      throw new ValidationError('Gjatësia gjeografike duhet të jetë mes -180 dhe 180.')
    }

    return new Location({ ...input, address })
  }

  static restore(input: LocationInput): Location {
    return new Location(input)
  }
}

function isInRange(value: number | null, min: number, max: number) {
  return value !== null && Number.isFinite(value) && value >= min && value <= max
}
