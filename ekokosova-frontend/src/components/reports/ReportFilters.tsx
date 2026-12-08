import { MUNICIPALITIES } from '../../constants/municipalities'
import { POLLUTION_TYPE_INFO, REPORT_PERIODS } from '../../constants/reporting'
import { POLLUTION_TYPES } from '../../types/report'
import { Icon } from '../ui/Icon'

interface ReportFiltersProps {
  search: string
  municipality: string
  type: string
  period?: string
  onSearchChange: (value: string) => void
  onMunicipalityChange: (value: string) => void
  onTypeChange: (value: string) => void
  onPeriodChange?: (value: string) => void
  onClear: () => void
}

export function ReportFilters(props: ReportFiltersProps) {
  const showPeriod = Boolean(props.onPeriodChange)
  const hasFilters = Boolean(props.search || props.municipality || props.type || props.period)

  return (
    <form
      role="search"
      onSubmit={(event) => event.preventDefault()}
      className={`card grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:items-end ${
        showPeriod ? 'lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]' : 'lg:grid-cols-[1.6fr_1fr_1fr_auto]'
      }`}
    >
      <div className="sm:col-span-2 lg:col-span-1">
        <label htmlFor="filter-search" className="field-label">
          Kërko
        </label>
        <div className="relative">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
          />
          <input
            id="filter-search"
            type="search"
            value={props.search}
            onChange={(event) => props.onSearchChange(event.target.value)}
            placeholder="Titulli ose adresa…"
            className="field-input pl-10"
          />
        </div>
      </div>

      <div>
        <label htmlFor="filter-municipality" className="field-label">
          Komuna
        </label>
        <select
          id="filter-municipality"
          value={props.municipality}
          onChange={(event) => props.onMunicipalityChange(event.target.value)}
          className="field-input"
        >
          <option value="">Të gjitha komunat</option>
          {MUNICIPALITIES.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-type" className="field-label">
          Lloji i ndotjes
        </label>
        <select
          id="filter-type"
          value={props.type}
          onChange={(event) => props.onTypeChange(event.target.value)}
          className="field-input"
        >
          <option value="">Të gjitha llojet</option>
          {POLLUTION_TYPES.map((type) => (
            <option key={type} value={type}>
              {POLLUTION_TYPE_INFO[type].label}
            </option>
          ))}
        </select>
      </div>

      {showPeriod && (
        <div>
          <label htmlFor="filter-period" className="field-label">
            Periudha
          </label>
          <select
            id="filter-period"
            value={props.period ?? ''}
            onChange={(event) => props.onPeriodChange?.(event.target.value)}
            className="field-input"
          >
            <option value="">Çdo kohë</option>
            {REPORT_PERIODS.map((period) => (
              <option key={period.value} value={period.value}>
                {period.label}
              </option>
            ))}
          </select>
        </div>
      )}

      <button
        type="button"
        onClick={props.onClear}
        disabled={!hasFilters}
        className="btn-secondary sm:col-span-2 lg:col-span-1"
      >
        <Icon name="x" className="size-4" />
        Pastro
      </button>
    </form>
  )
}
