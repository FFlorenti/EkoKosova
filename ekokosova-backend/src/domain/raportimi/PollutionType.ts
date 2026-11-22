export const POLLUTION_TYPES = ['Air', 'Water', 'Soil', 'Waste', 'Noise'] as const

export type PollutionType = (typeof POLLUTION_TYPES)[number]

export function isPollutionType(value: unknown): value is PollutionType {
  return POLLUTION_TYPES.includes(value as PollutionType)
}
